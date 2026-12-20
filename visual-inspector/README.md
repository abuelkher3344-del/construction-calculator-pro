# وحدة المعاينة البصرية والتقييم الذكي (`visual-inspector`)

مجلد مستقل تماماً داخل `03_الكود_المصدري_والموقع` يسهل فصله ونقله لاحقاً إلى تطبيق أندرويد (**WebView / TWA / Capacitor**) دون تعديل بقية الحاسبات.

## الملفات
- `visual-inspector.css` — تنسيقات النافذة، الوضع الليلي والنهاري، وطباعة PDF نظيفة (`#viPrintSheet`).
- `visual-inspector.js` — منطق الكاميرا المباشرة (`getUserMedia`)، رفع الصور والفيديو، المعايرة بنقطتين، زر `[تأكيد الأبعاد يدوياً]`، 4 أنماط تقييم ذكية، والتصدير إلى سلة المقايسة وPDF وواتساب.

## واجهة الاستخدام البرمجية (API)
```js
window.CCP_VISUAL_INSPECTOR.open({
  mode: 'land' | 'facade' | 'apartment' | 'electrical',
  action: 'camera' | 'upload' | 'manual' | 'open',
  calcId: 'land-area-converter'
});
```

## ملاحظات النقل إلى أندرويد لاحقاً
- **الصلاحيات المطلوبة في `AndroidManifest.xml`:**
  - `android.permission.CAMERA`
  - `android.permission.READ_MEDIA_IMAGES` / `android.permission.READ_MEDIA_VIDEO` (أندرويد 13+)
- **معالجة الأخطاء:** تعرض الوحدة رسائل عربية واضحة عند غياب الكاميرا أو رفض الصلاحية أو فتح الصفحة بدون HTTPS، مع تحويل فوري لخيار رفع صورة/فيديو أو زر تأكيد الأبعاد يدوياً.
- **الخصوصية:** المعالجة محلية 100% داخل الجهاز ولا يُرفع أي ملف إلى أي خادم.
