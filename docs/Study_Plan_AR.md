# الأسبوع الثالث عشر — دراسة وتطبيق (خطة 40 ساعة)
المحور: جودة تطبيقات React Native والاختبارات والأمان وتجهيز الإصدارات.
يعتمد توزيع الخطة على GRIDS APPS Roadmap: 20% دراسة، 20% تمارين، 50% مشروع، 10% توثيق ومراجعة.
هذه خطة تعلم وتسجيل وقت فعلي، وليست إثباتاً لحضور الدروس أو العمل 40 ساعة حتى يتم الإنجاز.

## 1. الدراسة النظرية (8 ساعات مقترحة)
- ساعتان: Unit tests, regression tests, assertions، الفرق بين test runner و mock.
- ساعتان: Component testing، Jest و React Native Testing Library، واختبار التفاعل مع النماذج.
- ساعتان: الأمان، validation، أخطاء التخزين، الفرق بين AsyncStorage و SecureStore، عدم تخزين البيانات الحساسة.
- ساعتان: EAS Build، preview/production، APK/AAB، CI و GitHub Actions.
الوقت يشمل المشاهدة والقراءة وتدوين الملاحظات ومراجعة الأمثلة، وليس مدة الفيديو وحدها.
مصادر الفيديو:
1. MissCoding — Automation Testing for Expo React Native Apps with Jest and React Native Testing Library: https://www.youtube.com/watch?v=PlppJvJ67GA
2. Native Notify — Jest with React Native Expo (unit testing): https://www.youtube.com/watch?v=9AijmJtNs60
3. Expo — How to manage Multiple App Environments with Expo: https://www.youtube.com/watch?v=uKGx3gRrhx0
4. Expo — How to configure a development build: https://www.youtube.com/watch?v=uQCE9zl3dXU
المراجع الرسمية (تعتمد عند اختلاف خطوات الفيديو القديمة):
https://docs.expo.dev/develop/unit-testing/
https://docs.expo.dev/build/eas-json/

## 2. التمارين البرمجية (8 ساعات مقترحة)
- ساعتان: أضف حالات اختبار لعنوان بطول 4 و80 حرفاً وحدود الوصف.
- ساعتان: أضف حالة تمنع تغيير الحالة عندما تكون غير معروفة، واختبر إعادة الفتح.
- ساعتان: نفّذ تمرين محاكاة تخزين تالف، واختبر رفض النسخة غير المدعومة.
- ساعتان: اكتب اختبار واجهة جديداً للبحث، واجعل الاختبار يفشل أولاً ثم أصلح السلوك.
كل تمرين: حل مستقل، شغّل الاختبار، سجل النتيجة، راجع diff.

## 3. المشروع (20 ساعة مقترحة)
- 4 ساعات: تحليل المتطلبات وتقسيم الواجهات وكتابة نموذج Issue/Check.
- 5 ساعات: نموذج تسجيل الأخطاء مع validation، البحث وتصفية القائمة وتحديث الحالة.
- 4 ساعات: Repository والتخزين المحلي وإعادة التحميل ومعالجة الأخطاء.
- 4 ساعات: readiness business rules و unit/component tests، اختبارات حالات الفشل.
- 3 ساعات: ضبط TypeScript وإعداد EAS/CI وبناء Web، تنفيذ smoke test على الجهاز المتاح.

## 4. المراجعة والتوثيق (4 ساعات مقترحة)
- ساعتان: مراجعة تغييرات Git وتوثيق نتائج التشغيل والاختبارات وتصوير demo.
- ساعتان: إعداد PR أو رفع مستودع المشروع ومراجعة تقرير الشركة.
إجمالي الخطة 40 ساعة. سجّل الساعات الفعلية؛ لا تعتمد الخطة كحضور منفذ قبل إنهائه.

## سجل الإنجاز (يُملأ بعد تنفيذ كل بند)
| المهمة | الوقت الفعلي | دليل الإنجاز |
|---|---|---|
| دراسة ومصادر الفيديو | | ملاحظات شخصية |
| تمارين | | commits ونتائج الاختبار |
| المشروع | | تشغيل ونتائج |
| مراجعة وتوثيق | | رابط repo و demo |
