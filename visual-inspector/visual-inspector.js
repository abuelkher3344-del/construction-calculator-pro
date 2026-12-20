/* وحدة المعاينة البصرية والتقييم الذكي المستقلة (كاميرا / صور / فيديو / قياس ومعايرة / تأكيد يدوي)
 * مجلد مستقل تماماً لتسهيل نقله لاحقاً إلى تطبيق أندرويد (WebView / TWA / Capacitor).
 */
(function () {
  const MODE_META = {
    land: {
      title: 'تقييم الأرض والمساحة',
      calcSlug: 'land-area-converter.html',
      calcLabel: 'حاسبة مساحة الأرض',
      defaultL: 20,
      defaultW: 15
    },
    facade: {
      title: 'تقييم العمارة / الواجهة',
      calcSlug: 'exterior-facades.html',
      calcLabel: 'حاسبة الواجهات الخارجية',
      defaultL: 14,
      defaultW: 12
    },
    apartment: {
      title: 'تقييم الشقة وترتيب العفش',
      calcSlug: 'apartment-room-hall.html',
      calcLabel: 'حاسبة مساحة الشقة والغرفة',
      defaultL: 5.5,
      defaultW: 4.2
    },
    electrical: {
      title: 'توزيع الكهرباء والأزرار',
      calcSlug: 'electrical-foundation-consumption.html',
      calcLabel: 'حاسبة تأسيس الكهرباء',
      defaultL: 5.0,
      defaultW: 4.0
    }
  };

  const FEDDAN_M2 = 4200.833;
  const QIRAT_M2 = FEDDAN_M2 / 24;
  const SAHM_M2 = QIRAT_M2 / 24;

  const state = {
    mode: 'land',
    sourceCalcId: '',
    stream: null,
    facingMode: 'environment',
    hasMediaImage: false,
    mediaKind: 'none', // none | camera | image | video
    snapDataUrl: '',
    baseImg: null,
    calStep: 'idle', // idle | ref | length | width
    points: [],
    pxPerMeter: 0,
    refMeters: 0.9,
    refLabel: 'عرض باب قياسي',
    lengthM: 20,
    widthM: 15,
    extra: {
      buildRatio: 60,
      terrain: 'level',
      facadeSides: 2,
      openingsPct: 22,
      facadeCond: 'bare',
      roomType: 'living',
      furnitureLevel: 'balanced',
      spotsWatt: 9,
      acCount: 1
    },
    lastReport: null
  };

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmt(v, d = 2) {
    const n = Number.isFinite(v) ? v : 0;
    return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
  }
  function getPrefix() {
    return window.location.pathname.includes('/calculators/') ? '../' : '';
  }

  function injectMarkup() {
    if (document.getElementById('visualInspectorModal')) return;
    const html = `
<div class="vi-backdrop no-print" id="visualInspectorModal" role="dialog" aria-modal="true" aria-labelledby="viTitle">
  <div class="vi-modal">
    <div class="vi-head">
      <div>
        <h2 id="viTitle">📷 المعاينة البصرية والتقييم الذكي</h2>
        <small>كاميرا مباشرة • رفع صور وفيديو • معايرة قياس • تأكيد يدوي للأبعاد • خصوصية 100% داخل جهازك</small>
      </div>
      <button type="button" class="vi-close" id="viCloseBtn" aria-label="إغلاق النافذة">✕</button>
    </div>

    <div class="vi-body">
      <div class="vi-disclaimer" role="note">
        ⚠️ <strong>تنبيه مهم:</strong> هذا التقييم البصري <strong>استرشادي وأولي فقط</strong> ولا يُعد معاينة هندسية معتمدة أو تقريراً مساحياً رسمياً. تتم معالجة الكاميرا والصور والفيديو محلياً داخل متصفحك فقط ولا يُرفع أي ملف إلى أي خادم.
      </div>

      <div class="vi-tabs" role="tablist" aria-label="نوع التقييم">
        <button type="button" class="vi-tab active" data-vi-tab="land">🗺️ تقييم الأرض</button>
        <button type="button" class="vi-tab" data-vi-tab="facade">🏢 تقييم العمارة / الواجهة</button>
        <button type="button" class="vi-tab" data-vi-tab="apartment">🛋️ الشقة وترتيب العفش</button>
        <button type="button" class="vi-tab" data-vi-tab="electrical">⚡ توزيع الكهرباء والأزرار</button>
      </div>

      <div class="vi-source-bar">
        <button type="button" class="btn btn-primary btn-sm" id="viStartCamBtn">📷 فتح الكاميرا للتصوير المباشر</button>
        <label class="btn btn-teal btn-sm vi-file-label" for="viMediaInput">
          🖼️ رفع صورة / فيديو
          <input type="file" id="viMediaInput" class="vi-file-input" accept="image/*,video/*">
        </label>
        <button type="button" class="btn btn-secondary btn-sm" id="viManualConfirmBtn">✍️ تأكيد الأبعاد يدوياً</button>
        <button type="button" class="btn btn-ghost btn-sm" id="viStopCamBtn" style="display:none;">⏹ إيقاف الكاميرا</button>
      </div>

      <div class="vi-alert" id="viAlertBox" role="alert"></div>

      <div class="vi-grid">
        <div class="vi-stage-card">
          <div class="vi-camera-stage" id="viStage">
            <div class="vi-placeholder" id="viPlaceholder">
              <strong>اختر مصدر المعاينة البصرية أو أكّد الأبعاد يدوياً</strong>
              اضغط «فتح الكاميرا للتصوير المباشر» أو «رفع صورة / فيديو» أو استخدم زر «تأكيد الأبعاد يدوياً» لإدخال الطول والعرض والمرجع فوراً.
            </div>
            <video id="viVideo" autoplay playsinline muted></video>
            <canvas id="viCanvas"></canvas>
          </div>

          <div class="vi-stage-controls">
            <button type="button" class="btn btn-primary btn-sm" id="viCaptureBtn" style="display:none;">📸 التقاط صورة للقياس</button>
            <button type="button" class="btn btn-secondary btn-sm" id="viSwitchCamBtn" style="display:none;">🔄 تبديل الكاميرا</button>
            <button type="button" class="btn btn-primary btn-sm" id="viGrabFrameBtn" style="display:none;">🎞️ التقاط إطار من الفيديو للقياس</button>
          </div>

          <div class="vi-cal-box">
            <strong>📏 معايرة القياس البصري على الصورة (اختياري):</strong>
            <div class="vi-cal-row">
              <select id="viRefPreset" aria-label="المرجع المعروف">
                <option value="0.9|عرض باب قياسي">عرض باب قياسي (0.9 م)</option>
                <option value="0.6|بلاطة سيراميك/بورسلان">بلاطة 60×60 سم (0.6 م)</option>
                <option value="4.5|طول سيارة قياسية">سيارة قياسية (4.5 م)</option>
                <option value="1.0|مسطرة / شريط 1 متر">مرجع 1 متر (1.0 م)</option>
                <option value="custom|مرجع مخصص">مرجع مخصص</option>
              </select>
              <input type="number" id="viRefMetersInput" value="0.9" min="0.1" step="0.1" style="width:76px;" title="طول المرجع بالمتر">
              <span style="font-size:0.75rem;">متر</span>
            </div>
            <div class="vi-cal-row" style="margin-top:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="viCalRefBtn">1️⃣ حدد نقطتي المرجع</button>
              <button type="button" class="btn btn-secondary btn-sm" id="viMeasureLenBtn">2️⃣ قِس الطول</button>
              <button type="button" class="btn btn-secondary btn-sm" id="viMeasureWidBtn">3️⃣ قِس العرض</button>
            </div>
            <div id="viCalStatus" style="margin-top:6px; font-size:0.77rem; color:var(--teal-dark); font-weight:700;">
              المعايرة غير مطبقة بعد — يمكنك القياس على الصورة أو تأكيد الأبعاد يدوياً.
            </div>
          </div>

          <div class="vi-manual-box" id="viManualBox">
            <h4>✍️ تأكيد الأبعاد والمرجع يدوياً</h4>
            <div class="vi-form-grid">
              <div class="vi-field">
                <label for="viManualLength">الطول / العرض الأول (م)</label>
                <input type="number" id="viManualLength" min="0" step="0.1" value="20">
              </div>
              <div class="vi-field">
                <label for="viManualWidth">العرض / الارتفاع الثاني (م)</label>
                <input type="number" id="viManualWidth" min="0" step="0.1" value="15">
              </div>
              <div class="vi-field">
                <label for="viManualRefLabel">اسم المرجع المستخدم</label>
                <input type="text" id="viManualRefLabel" value="متر قياس يدوي / شريط">
              </div>
              <div class="vi-field">
                <label for="viManualRefMeters">طول المرجع (م)</label>
                <input type="number" id="viManualRefMeters" min="0.1" step="0.1" value="1">
              </div>
              <div class="vi-field full">
                <button type="button" class="btn btn-teal btn-sm" id="viApplyManualBtn" style="width:100%;">✓ تأكيد الأبعاد وتحديث التقييم الآن</button>
              </div>
            </div>
          </div>
        </div>

        <div class="vi-panel-card">
          <div id="viModeOptions"></div>
          <div class="vi-report-card" id="viReportCard">
            <h3 id="viReportTitle">تقرير التقييم الأولي</h3>
            <div class="vi-metrics" id="viMetricsGrid"></div>
            <ul class="vi-notes" id="viNotesList"></ul>
          </div>
        </div>
      </div>
    </div>

    <div class="vi-foot">
      <div style="font-size:0.78rem; color:var(--text-light); font-weight:700;">
        تقييم استرشادي محلي — يمكنك التصدير مباشرة أو نقل الأبعاد للحاسبة
      </div>
      <div class="vi-foot-actions">
        <button type="button" class="btn btn-teal btn-sm" id="viTransferCalcBtn">↗️ نقل الأبعاد للحاسبة</button>
        <button type="button" class="btn btn-primary btn-sm" id="viAddCartBtn">➕ إضافة للمقايسة</button>
        <button type="button" class="btn btn-navy btn-sm" id="viPrintBtn">🖨️ حفظ PDF</button>
        <button type="button" class="btn btn-whatsapp btn-sm" id="viWaBtn">💬 واتساب</button>
      </div>
    </div>
  </div>
</div>
<section id="viPrintSheet" aria-hidden="true"></section>`;
    document.body.insertAdjacentHTML('beforeend', html);
    bindEvents();
  }

  function showAlert(msg, isInfo = false) {
    const box = document.getElementById('viAlertBox');
    if (!box) return;
    if (!msg) {
      box.classList.remove('visible', 'info');
      box.textContent = '';
      return;
    }
    box.textContent = msg;
    box.classList.add('visible');
    box.classList.toggle('info', isInfo);
  }

  function stopCamera() {
    if (state.stream) {
      state.stream.getTracks().forEach(t => t.stop());
      state.stream = null;
    }
    const video = document.getElementById('viVideo');
    if (video) {
      video.srcObject = null;
      video.classList.remove('active');
    }
    const captureBtn = document.getElementById('viCaptureBtn');
    const switchBtn = document.getElementById('viSwitchCamBtn');
    const stopBtn = document.getElementById('viStopCamBtn');
    if (captureBtn) captureBtn.style.display = 'none';
    if (switchBtn) switchBtn.style.display = 'none';
    if (stopBtn) stopBtn.style.display = 'none';
  }

  async function startCamera() {
    showAlert('');
    const video = document.getElementById('viVideo');
    const canvas = document.getElementById('viCanvas');
    const placeholder = document.getElementById('viPlaceholder');
    const grabBtn = document.getElementById('viGrabFrameBtn');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showAlert('⚠️ الكاميرا المباشرة غير مدعومة في هذا المتصفح أو تم فتح الصفحة بدون HTTPS. يمكنك الضغط على «رفع صورة / فيديو» أو «تأكيد الأبعاد يدوياً» للمتابعة فوراً.');
      openManualBox();
      return;
    }

    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: state.facingMode } },
        audio: false
      });
      state.stream = stream;
      state.mediaKind = 'camera';
      video.srcObject = stream;
      video.muted = true;
      video.controls = false;
      await video.play();
      video.classList.add('active');
      canvas.classList.remove('active');
      if (placeholder) placeholder.style.display = 'none';
      if (grabBtn) grabBtn.style.display = 'none';
      document.getElementById('viCaptureBtn').style.display = '';
      document.getElementById('viSwitchCamBtn').style.display = '';
      document.getElementById('viStopCamBtn').style.display = '';
      showAlert('✅ تم تشغيل الكاميرا بنجاح. وجّه العدسة ثم اضغط «التقاط صورة للقياس».', true);
    } catch (err) {
      const name = (err && err.name) || '';
      let msg = '⚠️ تعذّر تشغيل الكاميرا في جهازك. استخدم «رفع صورة / فيديو» أو زر «تأكيد الأبعاد يدوياً».';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        msg = '⚠️ تم رفض صلاحية الكاميرا. اسمح بالوصول من إعدادات المتصفح، أو استخدم «رفع صورة / فيديو» أو «تأكيد الأبعاد يدوياً».';
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        msg = '⚠️ لم يتم العثور على كاميرا متصلة بهذا الجهاز. يمكنك «رفع صورة / فيديو» أو «تأكيد الأبعاد يدوياً» فوراً.';
      } else if (name === 'NotReadableError') {
        msg = '⚠️ الكاميرا مستخدمة حالياً بواسطة تطبيق آخر. أغلق التطبيق الآخر أو استخدم «رفع صورة / فيديو».';
      }
      showAlert(msg);
      openManualBox();
    }
  }

  function loadImageToCanvas(imgElOrVideo) {
    const canvas = document.getElementById('viCanvas');
    const video = document.getElementById('viVideo');
    const placeholder = document.getElementById('viPlaceholder');
    const w = imgElOrVideo.videoWidth || imgElOrVideo.naturalWidth || imgElOrVideo.width || 800;
    const h = imgElOrVideo.videoHeight || imgElOrVideo.naturalHeight || imgElOrVideo.height || 600;
    const maxW = 900;
    const scale = w > maxW ? (maxW / w) : 1;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imgElOrVideo, 0, 0, canvas.width, canvas.height);

    const img = new Image();
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    img.onload = () => {
      state.baseImg = img;
      state.snapDataUrl = dataUrl;
      state.hasMediaImage = true;
      state.points = [];
      state.calStep = 'idle';
      redrawCanvas();
    };
    img.src = dataUrl;

    video.classList.remove('active');
    canvas.classList.add('active');
    if (placeholder) placeholder.style.display = 'none';
  }

  function handleFileUpload(file) {
    if (!file) return;
    stopCamera();
    showAlert('');
    const video = document.getElementById('viVideo');
    const canvas = document.getElementById('viCanvas');
    const placeholder = document.getElementById('viPlaceholder');
    const grabBtn = document.getElementById('viGrabFrameBtn');

    const url = URL.createObjectURL(file);
    if (file.type.startsWith('video/')) {
      state.mediaKind = 'video';
      video.srcObject = null;
      video.src = url;
      video.controls = true;
      video.muted = false;
      video.classList.add('active');
      canvas.classList.remove('active');
      if (placeholder) placeholder.style.display = 'none';
      if (grabBtn) grabBtn.style.display = '';
      showAlert('🎞️ تم تحميل الفيديو. أوقف الفيديو عند اللقطة المناسبة ثم اضغط «التقاط إطار من الفيديو للقياس».', true);
    } else if (file.type.startsWith('image/')) {
      state.mediaKind = 'image';
      if (grabBtn) grabBtn.style.display = 'none';
      const img = new Image();
      img.onload = () => {
        loadImageToCanvas(img);
        URL.revokeObjectURL(url);
        showAlert('🖼️ تم تحميل الصورة. اختر المرجع واضغط «1️⃣ حدد نقطتي المرجع» للقياس أو «تأكيد الأبعاد يدوياً».', true);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showAlert('⚠️ تعذّر قراءة ملف الصورة. جرّب صيغة JPG أو PNG أو أدخل الأبعاد يدوياً.');
      };
      img.src = url;
    } else {
      URL.revokeObjectURL(url);
      showAlert('⚠️ يرجى اختيار صورة أو فيديو مدعوم.');
    }
  }

  function redrawCanvas() {
    const canvas = document.getElementById('viCanvas');
    if (!canvas || !state.baseImg) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(state.baseImg, 0, 0, canvas.width, canvas.height);

    if (state.points.length > 0) {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 3;
      if (state.points.length === 2) {
        ctx.beginPath();
        ctx.moveTo(state.points[0].x, state.points[0].y);
        ctx.lineTo(state.points[1].x, state.points[1].y);
        ctx.stroke();
      }
      state.points.forEach(pt => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function handleCanvasClick(ev) {
    if (!state.hasMediaImage || state.calStep === 'idle') return;
    const canvas = document.getElementById('viCanvas');
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    state.points.push({ x, y });
    redrawCanvas();

    if (state.points.length === 2) {
      const dx = state.points[1].x - state.points[0].x;
      const dy = state.points[1].y - state.points[0].y;
      const distPx = Math.hypot(dx, dy);
      const status = document.getElementById('viCalStatus');
      if (distPx < 5) {
        state.points = [];
        return;
      }

      if (state.calStep === 'ref') {
        const refM = Math.max(0.05, Number(document.getElementById('viRefMetersInput').value) || 0.9);
        state.refMeters = refM;
        state.pxPerMeter = distPx / refM;
        status.textContent = `✅ تمت المعايرة: ${fmt(state.pxPerMeter, 1)} بكسل = 1 متر (المرجع ${refM} م). اضغط «2️⃣ قِس الطول».`;
      } else if (state.calStep === 'length') {
        if (state.pxPerMeter <= 0) {
          status.textContent = '⚠️ اضغط «1️⃣ حدد نقطتي المرجع» أولاً قبل قياس الطول.';
        } else {
          state.lengthM = Math.max(0.1, Number((distPx / state.pxPerMeter).toFixed(2)));
          document.getElementById('viManualLength').value = state.lengthM;
          status.textContent = `📏 الطول المقاس: ${state.lengthM} م. اضغط «3️⃣ قِس العرض».`;
          renderReport();
        }
      } else if (state.calStep === 'width') {
        if (state.pxPerMeter <= 0) {
          status.textContent = '⚠️ اضغط «1️⃣ حدد نقطتي المرجع» أولاً قبل قياس العرض.';
        } else {
          state.widthM = Math.max(0.1, Number((distPx / state.pxPerMeter).toFixed(2)));
          document.getElementById('viManualWidth').value = state.widthM;
          status.textContent = `📏 العرض المقاس: ${state.widthM} م (الطول ${state.lengthM} × العرض ${state.widthM} م). تم تحديث التقييم!`;
          renderReport();
        }
      }
      state.calStep = 'idle';
    }
  }

  function openManualBox() {
    const box = document.getElementById('viManualBox');
    if (!box) return;
    box.classList.add('open');
    document.getElementById('viManualLength').value = state.lengthM;
    document.getElementById('viManualWidth').value = state.widthM;
    document.getElementById('viManualRefMeters').value = state.refMeters;
    document.getElementById('viManualLength').focus();
  }

  function renderModeOptions() {
    const wrap = document.getElementById('viModeOptions');
    if (!wrap) return;
    if (state.mode === 'land') {
      wrap.innerHTML = `
        <div class="vi-form-grid">
          <div class="vi-field"><label>نسبة البناء المسموحة (%)</label><input type="number" id="viOptBuildRatio" min="10" max="100" value="${state.extra.buildRatio}"></div>
          <div class="vi-field"><label>حالة الأرض / التضاريس</label>
            <select id="viOptTerrain">
              <option value="level" ${state.extra.terrain === 'level' ? 'selected' : ''}>مستوية وجاهزة</option>
              <option value="sloped" ${state.extra.terrain === 'sloped' ? 'selected' : ''}>مائلة / تحتاج تسوية وردم</option>
              <option value="rocky" ${state.extra.terrain === 'rocky' ? 'selected' : ''}>صخرية / حفر خاص</option>
            </select>
          </div>
        </div>`;
    } else if (state.mode === 'facade') {
      wrap.innerHTML = `
        <div class="vi-form-grid">
          <div class="vi-field"><label>عدد الواجهات المكشوفة</label>
            <select id="viOptFacadeSides">
              <option value="1" ${state.extra.facadeSides === 1 ? 'selected' : ''}>واجهة واحدة</option>
              <option value="2" ${state.extra.facadeSides === 2 ? 'selected' : ''}>واجهتان (ناصية)</option>
              <option value="3" ${state.extra.facadeSides === 3 ? 'selected' : ''}>3 واجهات</option>
              <option value="4" ${state.extra.facadeSides === 4 ? 'selected' : ''}>4 واجهات (فيلا)</option>
            </select>
          </div>
          <div class="vi-field"><label>نسبة الفتحات والشبابيك (%)</label><input type="number" id="viOptOpenings" min="0" max="65" value="${state.extra.openingsPct}"></div>
          <div class="vi-field full"><label>حالة الواجهة الحالية</label>
            <select id="viOptFacadeCond">
              <option value="bare" ${state.extra.facadeCond === 'bare' ? 'selected' : ''}>طوب / خرسانة (على العظم)</option>
              <option value="plastered" ${state.extra.facadeCond === 'plastered' ? 'selected' : ''}>ممحّرة / مليّسة وجاهزة للتشطيب</option>
              <option value="renew" ${state.extra.facadeCond === 'renew' ? 'selected' : ''}>تجديد واجهة قديمة</option>
            </select>
          </div>
        </div>`;
    } else if (state.mode === 'apartment') {
      wrap.innerHTML = `
        <div class="vi-form-grid">
          <div class="vi-field"><label>نوع الفراغ / الغرفة</label>
            <select id="viOptRoomType">
              <option value="living" ${state.extra.roomType === 'living' ? 'selected' : ''}>صالة / ريسبشن</option>
              <option value="bedroom" ${state.extra.roomType === 'bedroom' ? 'selected' : ''}>غرفة نوم</option>
              <option value="dining" ${state.extra.roomType === 'dining' ? 'selected' : ''}>غرفة سفرة</option>
              <option value="office" ${state.extra.roomType === 'office' ? 'selected' : ''}>مكتب منزلي</option>
            </select>
          </div>
          <div class="vi-field"><label>كثافة العفش المطلوبة</label>
            <select id="viOptFurnLevel">
              <option value="minimal" ${state.extra.furnitureLevel === 'minimal' ? 'selected' : ''}>مودرن خفيف ومفتوح</option>
              <option value="balanced" ${state.extra.furnitureLevel === 'balanced' ? 'selected' : ''}>متوازن وعملي (موصى به)</option>
              <option value="full" ${state.extra.furnitureLevel === 'full' ? 'selected' : ''}>ممتلئ / كلاسيك</option>
            </select>
          </div>
        </div>`;
    } else {
      wrap.innerHTML = `
        <div class="vi-form-grid">
          <div class="vi-field"><label>قدرة السبوت لايت (واط)</label>
            <select id="viOptSpotW">
              <option value="7" ${state.extra.spotsWatt === 7 ? 'selected' : ''}>7 واط</option>
              <option value="9" ${state.extra.spotsWatt === 9 ? 'selected' : ''}>9 واط</option>
              <option value="12" ${state.extra.spotsWatt === 12 ? 'selected' : ''}>12 واط</option>
            </select>
          </div>
          <div class="vi-field"><label>عدد أجهزة التكييف في الفراغ</label><input type="number" id="viOptAcCount" min="0" max="6" value="${state.extra.acCount}"></div>
        </div>`;
    }

    wrap.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input', syncExtraFromDom);
      el.addEventListener('change', syncExtraFromDom);
    });
  }

  function syncExtraFromDom() {
    const g = (id) => document.getElementById(id);
    if (g('viOptBuildRatio')) state.extra.buildRatio = Number(g('viOptBuildRatio').value || 60);
    if (g('viOptTerrain')) state.extra.terrain = g('viOptTerrain').value;
    if (g('viOptFacadeSides')) state.extra.facadeSides = Number(g('viOptFacadeSides').value || 1);
    if (g('viOptOpenings')) state.extra.openingsPct = Number(g('viOptOpenings').value || 22);
    if (g('viOptFacadeCond')) state.extra.facadeCond = g('viOptFacadeCond').value;
    if (g('viOptRoomType')) state.extra.roomType = g('viOptRoomType').value;
    if (g('viOptFurnLevel')) state.extra.furnitureLevel = g('viOptFurnLevel').value;
    if (g('viOptSpotW')) state.extra.spotsWatt = Number(g('viOptSpotW').value || 9);
    if (g('viOptAcCount')) state.extra.acCount = Number(g('viOptAcCount').value || 0);
    renderReport();
  }

  function computeReport() {
    const L = Math.max(0, Number(state.lengthM) || 0);
    const W = Math.max(0, Number(state.widthM) || 0);
    const area = L * W;
    const prof = (window.CCP_CART && window.CCP_CART.getActiveProfile()) || { currency: 'ج.م', label: 'مصر — محافظات', defaults: {} };
    const p = prof.defaults || {};

    let metrics = [];
    let notes = [];
    let estCost = 0;
    let qtyNote = `${fmt(L, 1)} × ${fmt(W, 1)} م = ${fmt(area, 1)} م²`;

    if (state.mode === 'land') {
      const f = Math.floor(area / FEDDAN_M2);
      const q = Math.floor((area - f * FEDDAN_M2) / QIRAT_M2);
      const s = ((area - f * FEDDAN_M2 - q * QIRAT_M2) / SAHM_M2).toFixed(2);
      const buildA = area * (Math.min(100, Math.max(0, state.extra.buildRatio)) / 100);
      estCost = area * (p.landSqm || 2000);
      metrics = [
        { label: 'المساحة التقديرية', value: `${fmt(area, 2)} م²` },
        { label: 'فدان / قيراط / سهم', value: `${f} ف • ${q} ق • ${s} س` },
        { label: `صافي البناء (${state.extra.buildRatio}%)`, value: `${fmt(buildA, 1)} م²` },
        { label: 'المحيط التقريبي', value: `${fmt(2 * (L + W), 1)} م.ط` }
      ];
      notes = [
        `الأبعاد المعتمدة: ${fmt(L, 2)} م × ${fmt(W, 2)} م (المرجع: ${state.refLabel} — ${state.refMeters} م).`,
        state.extra.terrain === 'level' ? 'التقييم الأولي للتضاريس: أرض مستوية مناسبة للتأسيس القياسي.' : state.extra.terrain === 'sloped' ? 'تنبيه: الأرض المائلة تحتاج رفع مساحي وحسابات ردم وتسوية.' : 'تنبيه: الأرض الصخرية قد ترفع تكلفة الحفر وتحتاج تقرير تربة.',
        'انقر «نقل الأبعاد للحاسبة» لإكمال الحساب والتحويل بدقة داخل حاسبة مساحة الأرض.'
      ];
      qtyNote = `أرض ${fmt(area, 1)} م² (${fmt(area / QIRAT_M2, 2)} قيراط)`;
    } else if (state.mode === 'facade') {
      const sides = state.extra.facadeSides || 1;
      const openPct = Math.min(65, Math.max(0, state.extra.openingsPct || 22)) / 100;
      const gross = area * sides;
      const net = gross * (1 - openPct);
      const stoneCost = net * (p.facadeStonePerM2 || 460) + gross * (p.scaffoldingPerM2 || 58);
      estCost = stoneCost;
      metrics = [
        { label: 'المساحة الإجمالية للواجهات', value: `${fmt(gross, 1)} م² (${sides} جوانب)` },
        { label: 'صافي المساحة بعد الفتحات', value: `${fmt(net, 1)} م²` },
        { label: 'مساحة السقالات التقديرية', value: `${fmt(gross, 1)} م²` },
        { label: 'تقدير أولي (حجر + سقالات)', value: `${fmt(stoneCost, 0)} ${prof.currency}` }
      ];
      notes = [
        `مقاس الواجهة الواحدة: عرض ${fmt(L, 1)} م × ارتفاع ${fmt(W, 1)} م (نسبة فتحات ${Math.round(openPct * 100)}%).`,
        state.extra.facadeCond === 'bare' ? 'الحالة: على العظم — يوصى بتجهيز الطرطشة والشبك قبل الدهان أو التثبيت الميكانيكي للحجر.' : state.extra.facadeCond === 'plastered' ? 'الحالة: ممحّرة/مليّسة — جاهزة للدهانات الخارجية أو التكسية بالحجر والكلادينج.' : 'الحالة: تجديد واجهة — افحص الفواصل والرطوبة والتشققات قبل إعادة التشطيب.',
        'التقدير استرشادي أولي؛ راجع حاسبة الواجهات الخارجية لمقارنة الحجر والكلادينج والدهان.'
      ];
      qtyNote = `واجهة صافي ${fmt(net, 1)} م² (${sides} جوانب)`;
    } else if (state.mode === 'apartment') {
      const occRatio = state.extra.furnitureLevel === 'minimal' ? 0.35 : state.extra.furnitureLevel === 'full' ? 0.58 : 0.46;
      const furnArea = area * occRatio;
      const clearPath = Math.max(0.8, Math.min(L, W) * 0.22);
      const tvDist = Math.min(L, W) > 0 ? Math.max(2.0, Math.min(L, W) * 0.68) : 0;
      const suggestedTvIn = Math.round(tvDist * 18);
      estCost = area * (p.ceramicPerM2 || 240);
      metrics = [
        { label: 'مساحة الفراغ الصافية', value: `${fmt(area, 2)} م²` },
        { label: 'مساحة العفش المثالية', value: `${fmt(furnArea, 1)} م² (${Math.round(occRatio * 100)}%)` },
        { label: 'ممر الحركة الموصى به', value: `لا يقل عن ${fmt(Math.max(0.8, clearPath), 2)} م` },
        { label: 'مقاس الشاشة المقترح', value: suggestedTvIn > 0 ? `${Math.min(85, Math.max(43, suggestedTvIn))} بوصة` : '—' }
      ];
      notes = [
        `الأبعاد المقاسة: ${fmt(L, 1)} × ${fmt(W, 1)} م | مسافة المشاهدة التقديرية ≈ ${fmt(tvDist, 1)} م.`,
        'حافظ على ممرات حركة بعرض 80–90 سم حول السرير أو طقم الجلوس لتسهيل التنظيف والنقل.',
        'عند التخطيط لنقل وتركيب العفش يمكنك زيارة موقعنا الشقيق «فاست سيف لنقل العفش».'
      ];
      qtyNote = `تقييم فراغ ${fmt(area, 1)} م² (ترتيب عفش)`;
    } else {
      const spotW = state.extra.spotsWatt || 9;
      const spots = area > 0 ? Math.max(2, Math.ceil((area * 200 / 0.7) / (spotW * 90))) : 0;
      const cols = spots > 0 ? Math.max(1, Math.round(Math.sqrt(spots * (L / Math.max(0.5, W))))) : 0;
      const rows = cols > 0 ? Math.max(1, Math.ceil(spots / cols)) : 0;
      const outlets = Math.max(4, Math.ceil((2 * (L + W)) / 3.5));
      estCost = spots * (p.spotFixture || 135) + outlets * (p.socketOutletSet || 145);
      metrics = [
        { label: 'السبوتات الموصى بها', value: `${spots} سبوت (${rows}×${cols})` },
        { label: 'برايز ونقاط مقترحة', value: `${outlets} نقطة` },
        { label: 'ارتفاع المفاتيح والبرايز', value: 'مفتاح 115–120 سم | بريزة 35–40 سم' },
        { label: 'التكييف والسلك المقترح', value: `${state.extra.acCount} خط × 4 مم | إنارة 1.5 مم` }
      ];
      notes = [
        'ارتفاعات قياسية: مفاتيح الإنارة 115–120 سم، البرايز العادية 35–40 سم، برايز المطبخ 115 سم، قاطع التكييف 210–220 سم.',
        'اجعل خطوط التكييف والسخان منفصلة مباشرة من لوحة القواطع بقاطع مناسب (20–32 أمبير).',
        'استخدم أسلاكاً نحاسية معتمدة ولا تستغني عن مخطط كهرباء معتمد عند التنفيذ الفعلي.'
      ];
      qtyNote = `${spots} سبوت + ${outlets} نقطة كهرباء`;
    }

    return { title: MODE_META[state.mode].title, area, L, W, estCost, currency: prof.currency, metrics, notes, qtyNote };
  }

  function renderReport() {
    const rep = computeReport();
    state.lastReport = rep;
    const tEl = document.getElementById('viReportTitle');
    const mEl = document.getElementById('viMetricsGrid');
    const nEl = document.getElementById('viNotesList');
    if (tEl) tEl.textContent = `${rep.title} (استرشادي أولي)`;
    if (mEl) {
      mEl.innerHTML = rep.metrics.map(m => `<div class="vi-metric"><span>${esc(m.label)}</span><strong>${esc(m.value)}</strong></div>`).join('');
    }
    if (nEl) {
      nEl.innerHTML = rep.notes.map(n => `<li>${esc(n)}</li>`).join('');
    }
  }

  function buildReportText() {
    const r = state.lastReport || computeReport();
    const lines = [
      `📷 تقرير المعاينة البصرية — ${r.title}`,
      `الأبعاد: ${fmt(r.L, 2)} م × ${fmt(r.W, 2)} م (المساحة: ${fmt(r.area, 2)} م²)`,
      ...r.metrics.map(m => `• ${m.label}: ${m.value}`),
      '--- ملاحظات استرشادية ---',
      ...r.notes.map(n => `- ${n}`),
      '',
      'تنبيه: هذا التقييم استرشادي أولي فقط ولا يغني عن المعاينة الهندسية الرسمية.',
      'https://abuelkher3344-del.github.io/construction-calculator-pro/'
    ];
    return lines.join('\n');
  }

  function printReport() {
    const r = state.lastReport || computeReport();
    const sheet = document.getElementById('viPrintSheet');
    if (!sheet) return;
    const imgHtml = state.snapDataUrl ? `<img class="vi-print-snap" src="${state.snapDataUrl}" alt="لقطة المعاينة البصرية">` : '';
    sheet.innerHTML = `
      <h2 style="margin:0 0 6px; border-bottom:2px solid #0f1f33; padding-bottom:6px;">تقرير المعاينة البصرية والتقييم الذكي — ${esc(r.title)}</h2>
      <div style="font-size:9.5pt; margin-bottom:8px;">التاريخ: ${new Date().toLocaleDateString('ar-EG')} | الأبعاد: ${fmt(r.L, 2)} × ${fmt(r.W, 2)} م | المساحة: ${fmt(r.area, 2)} م²</div>
      ${imgHtml}
      <table>
        <thead><tr><th>المؤشر / العنصر</th><th>التقدير الأولي</th></tr></thead>
        <tbody>${r.metrics.map(m => `<tr><td>${esc(m.label)}</td><td><strong>${esc(m.value)}</strong></td></tr>`).join('')}</tbody>
      </table>
      <h3>ملاحظات وإرشادات أولية</h3>
      <ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
      <div style="margin-top:16px; border-top:1px solid #94a3b8; padding-top:8px; font-size:9pt; text-align:center;">
        تنبيه: هذا التقييم استرشادي أولي فقط ولا يغني عن المخططات الهندسية المعتمدة أو المعاينة الميدانية الرسمية.<br>
        محمود أبو الخير — مطوّر التطبيقات والأنظمة الرقمية | https://abuelkher3344-del.github.io/construction-calculator-pro/
      </div>`;
    document.body.classList.add('printing-visual');
    setTimeout(() => {
      window.print();
      setTimeout(() => document.body.classList.remove('printing-visual'), 600);
    }, 100);
  }

  function transferToCalculator() {
    const r = state.lastReport || computeReport();
    const meta = MODE_META[state.mode];
    const inCalcPage = Boolean(document.getElementById('calcApp'));
    const curCalcId = inCalcPage ? document.getElementById('calcApp').getAttribute('data-calc-id') : '';

    if (inCalcPage && curCalcId) {
      document.dispatchEvent(new CustomEvent('ccp:visual-apply-dims', {
        detail: { length: r.L, width: r.W, area: r.area, mode: state.mode }
      }));
      closeModal();
      if (window.CCP_CART) window.CCP_CART.showToast('تم نقل الأبعاد مباشرة إلى الحاسبة ✅');
    } else {
      const target = `${getPrefix()}calculators/${meta.calcSlug}?viL=${encodeURIComponent(r.L)}&viW=${encodeURIComponent(r.W)}&viArea=${encodeURIComponent(fmt(r.area, 2).replace(/,/g, ''))}`;
      window.location.href = target;
    }
  }

  function setMode(mode) {
    if (!MODE_META[mode]) mode = 'land';
    state.mode = mode;
    document.querySelectorAll('[data-vi-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-vi-tab') === mode);
    });
    renderModeOptions();
    renderReport();
  }

  function openModal(opts = {}) {
    injectMarkup();
    const modal = document.getElementById('visualInspectorModal');
    if (!modal) return;
    if (opts.calcId) state.sourceCalcId = opts.calcId;
    if (opts.mode && MODE_META[opts.mode]) {
      state.mode = opts.mode;
    }
    setMode(state.mode);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    if (opts.action === 'camera') {
      startCamera();
    } else if (opts.action === 'manual') {
      openManualBox();
    } else if (opts.action === 'upload') {
      const inp = document.getElementById('viMediaInput');
      if (inp) setTimeout(() => inp.click(), 120);
    }
  }

  function closeModal() {
    stopCamera();
    const modal = document.getElementById('visualInspectorModal');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function bindEvents() {
    document.getElementById('viCloseBtn').addEventListener('click', closeModal);
    document.getElementById('visualInspectorModal').addEventListener('click', (e) => {
      if (e.target.id === 'visualInspectorModal') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('visualInspectorModal');
        if (modal && modal.classList.contains('open')) closeModal();
      }
    });

    document.querySelectorAll('[data-vi-tab]').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.getAttribute('data-vi-tab')));
    });

    document.getElementById('viStartCamBtn').addEventListener('click', startCamera);
    document.getElementById('viStopCamBtn').addEventListener('click', stopCamera);
    document.getElementById('viSwitchCamBtn').addEventListener('click', () => {
      state.facingMode = state.facingMode === 'environment' ? 'user' : 'environment';
      startCamera();
    });
    document.getElementById('viCaptureBtn').addEventListener('click', () => {
      const video = document.getElementById('viVideo');
      if (video && video.videoWidth > 0) {
        loadImageToCanvas(video);
        stopCamera();
        showAlert('📸 تم التقاط الصورة! اختر المرجع واضغط «1️⃣ حدد نقطتي المرجع» للقياس أو «تأكيد الأبعاد يدوياً».', true);
      }
    });
    document.getElementById('viGrabFrameBtn').addEventListener('click', () => {
      const video = document.getElementById('viVideo');
      if (video && video.videoWidth > 0) {
        video.pause();
        loadImageToCanvas(video);
        document.getElementById('viGrabFrameBtn').style.display = 'none';
        showAlert('🎞️ تم التقاط إطار الفيديو للقياس بنجاح!', true);
      }
    });
    document.getElementById('viMediaInput').addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleFileUpload(e.target.files[0]);
      e.target.value = '';
    });

    document.getElementById('viRefPreset').addEventListener('change', (e) => {
      const val = e.target.value;
      if (val !== 'custom') {
        const [m, lbl] = val.split('|');
        document.getElementById('viRefMetersInput').value = m;
        state.refMeters = Number(m);
        state.refLabel = lbl;
      }
    });

    document.getElementById('viCalRefBtn').addEventListener('click', () => {
      if (!state.hasMediaImage) return showAlert('⚠️ التقط صورة أو ارفع صورة أولاً قبل المعايرة، أو استخدم زر «تأكيد الأبعاد يدوياً».');
      state.calStep = 'ref';
      state.points = [];
      redrawCanvas();
      document.getElementById('viCalStatus').textContent = 'انقر نقطتين على بداية ونهاية المرجع المعروف داخل الصورة.';
    });
    document.getElementById('viMeasureLenBtn').addEventListener('click', () => {
      if (!state.hasMediaImage) return showAlert('⚠️ التقط صورة أو ارفع صورة أولاً، أو استخدم زر «تأكيد الأبعاد يدوياً».');
      state.calStep = 'length';
      state.points = [];
      redrawCanvas();
      document.getElementById('viCalStatus').textContent = 'انقر نقطتين لقياس الطول المطلوب.';
    });
    document.getElementById('viMeasureWidBtn').addEventListener('click', () => {
      if (!state.hasMediaImage) return showAlert('⚠️ التقط صورة أو ارفع صورة أولاً، أو استخدم زر «تأكيد الأبعاد يدوياً».');
      state.calStep = 'width';
      state.points = [];
      redrawCanvas();
      document.getElementById('viCalStatus').textContent = 'انقر نقطتين لقياس العرض المطلوب.';
    });
    document.getElementById('viCanvas').addEventListener('click', handleCanvasClick);

    document.getElementById('viManualConfirmBtn').addEventListener('click', openManualBox);
    document.getElementById('viApplyManualBtn').addEventListener('click', () => {
      const l = Number(document.getElementById('viManualLength').value);
      const w = Number(document.getElementById('viManualWidth').value);
      const rM = Number(document.getElementById('viManualRefMeters').value) || 1;
      const rL = (document.getElementById('viManualRefLabel').value || 'مرجع يدوي').trim();
      if (!Number.isFinite(l) || !Number.isFinite(w) || l < 0 || w < 0) {
        return showAlert('⚠️ أدخل أرقاماً صحيحة للطول والعرض.');
      }
      state.lengthM = l;
      state.widthM = w;
      state.refMeters = rM;
      state.refLabel = rL;
      document.getElementById('viCalStatus').textContent = `✅ تم تأكيد الأبعاد يدوياً: ${fmt(l, 2)} م × ${fmt(w, 2)} م (المرجع: ${rL}).`;
      showAlert('✅ تم تحديث التقييم بالأبعاد المؤكدة يدوياً.', true);
      renderReport();
    });

    document.getElementById('viTransferCalcBtn').addEventListener('click', transferToCalculator);
    document.getElementById('viAddCartBtn').addEventListener('click', () => {
      const r = state.lastReport || computeReport();
      if (window.CCP_CART) {
        const prof = window.CCP_CART.getActiveProfile();
        window.CCP_CART.addItem({
          calcId: 'visual-inspector-' + state.mode,
          title: `معاينة بصرية: ${r.title}`,
          scenarioName: 'تقييم أولي',
          quantityNote: r.qtyNote,
          total: Math.round(r.estCost || 0),
          currency: prof.currency,
          profileLabel: prof.label
        });
      }
    });
    document.getElementById('viPrintBtn').addEventListener('click', printReport);
    document.getElementById('viWaBtn').addEventListener('click', () => {
      window.open('https://wa.me/?text=' + encodeURIComponent(buildReportText()), '_blank', 'noopener');
    });
  }

  function autoBindTriggers() {
    injectMarkup();
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-visual]');
      if (!btn) return;
      e.preventDefault();
      const action = btn.getAttribute('data-open-visual') || 'open';
      const mode = btn.getAttribute('data-visual-mode') || '';
      const calcRoot = document.getElementById('calcApp');
      const calcId = calcRoot ? calcRoot.getAttribute('data-calc-id') : '';
      openModal({ action, mode: mode || undefined, calcId });
    });
  }

  window.CCP_VISUAL_INSPECTOR = { open: openModal, close: closeModal, setMode };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoBindTriggers);
  else autoBindTriggers();
})();
