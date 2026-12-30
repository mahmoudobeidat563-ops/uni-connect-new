# UniConnect - دليل التشغيل

## 1. التشغيل العادي

ثبت Node.js 26 وافتح مجلد المشروع الداخلي في VS Code. تأكد أن ملف `Start.cmd` موجود، ثم نفذ:

```powershell
.\Start.cmd
```

افتح http://127.0.0.1:8080. كلمة مرور حسابات العرض تظهر في التيرمنل عند التشغيل. لا تشاركها مع أحد. لإيقاف التطبيق اضغط Ctrl+C.

## 2. التشغيل باستخدام Docker

افتح Docker Desktop وانتظر حتى يعمل الـ Engine. من مجلد المشروع نفذ:

```powershell
.\Start-Docker.cmd
```

أو استخدم الأوامر التالية:

```powershell
docker compose up --build -d demo
docker compose logs demo
```

افتح نفس الرابط: http://127.0.0.1:8080. خذ كلمة المرور المؤقتة من آخر سجل تشغيل.

لإيقاف الحاويات:

```powershell
docker compose down
```

لا تشغل التطبيق بالطريقتين على نفس البورت في الوقت نفسه.

## 3. تجربة النظام

- سجل الدخول كطالب (1001)، ثم افتح New request واختر القسم ونوع المشكلة وأرسل الطلب.
- سجل الدخول كرئيس قسم الحاسوب (2001)، وافتح الطلب واختر Ask for info.
- ارجع إلى حساب الطالب ورد على الاستفسار.
- ارجع إلى رئيس القسم ووافق على الطلب أو ارفضه مع سبب.
- راجع حالة الطلب وسجل الأحداث من حساب الطالب. حساب المدير (9001) للعرض فقط.

كل الحسابات والبيانات تجريبية. لا تدخل بيانات طلاب حقيقية.

## 4. الاختبارات

```powershell
npm.cmd run build
npm.cmd test
npm.cmd run scan
```

أو شغل `Test.cmd`. تفاصيل أكثر في [دليل الاختبارات](docs/Verification.md).

## 5. GitHub

- [Repository](https://github.com/mahmoudobeidat563-ops/uni-connect-new)
- [Actions](https://github.com/mahmoudobeidat563-ops/uni-connect-new/actions)
- [Projects Board](https://github.com/users/mahmoudobeidat563-ops/projects/1)

تأكد من نجاح الـ Workflow ونشر صورة Docker Hub قبل التسليم.
