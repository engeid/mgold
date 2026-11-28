# ميزان الذهب

صفحة تساعد على معرفة سعر الذهب التقريبي في المحلات من الوزن والعيار، وتفحص سعر المحل، وتوضح اتجاه سعر الذهب، وتحسب زكاة الذهب.

## الملفات

| الملف | وش هو |
|---|---|
| `index.html` | التطبيق كامل (صفحة وحدة) |
| `bg/` | صور الخلفية |
| `prices.json` | سعر الذهب اليوم + المتوسطات الشهرية. يتحدث تلقائياً كل يوم |
| `scripts/update-prices.mjs` | السكربت اللي يجيب السعر ويحدّث `prices.json` |
| `.github/workflows/update-prices.yml` | يشغّل السكربت كل يوم الساعة 9:15 الصبح بتوقيت الرياض |
| `mizan.html` | نسخة Claude من الصفحة (ما تحتاجينها في GitHub، تقدرين تحذفينها) |

## خطوات النشر

1. **سوّي مستودع جديد** في GitHub (Public عشان GitHub Pages المجانية) وارفعي كل الملفات، ومعها مجلد `.github` (مخفي في الويندوز، تأكدي إنه انرفع).
2. **فعّلي GitHub Pages:** Settings ← Pages ← Source: *Deploy from a branch* ← Branch: `main` والمجلد `/ (root)` ← Save.
   بعد دقيقة يطلع لك الرابط، مثل `https://اسمك.github.io/اسم-المستودع/`.
3. **مفتاح سعر الذهب:** سوّي حساب مجاني في [goldapi.io](https://www.goldapi.io) وانسخي المفتاح (API key).
4. **احفظي المفتاح كسر:** Settings ← Secrets and variables ← Actions ← New repository secret
   - Name: `GOLDAPI_KEY`
   - Secret: المفتاح
   (أو استخدمي [metals.dev](https://metals.dev) وسمّي السر `METALS_DEV_KEY`.)
5. **جربي التحديث:** تبويب Actions ← *Update gold price* ← Run workflow. إذا نجح بيتغير `prices.json` تلقائياً.
   إذا فشل بخطأ صلاحيات: Settings ← Actions ← General ← Workflow permissions ← *Read and write permissions*.

بعدها السعر يتحدث كل يوم لحاله، حتى لو جهازك مقفول.

## ملاحظات

- لا تحطين المفتاح داخل أي ملف، خليه في Secrets بس.
- GitHub يوقف المهام المجدولة إذا ما صار أي نشاط في المستودع 60 يوم. التحديث اليومي نفسه يعتبر نشاط، فالغالب ما يوقف. لو وقف، فعّليه من تبويب Actions.
- إذا فتحتي `index.html` من جهازك مباشرة (بدون GitHub Pages) تشتغل الصفحة بالسعر المحفوظ داخلها، لأن المتصفح يمنع قراءة `prices.json` من الملفات المحلية.
- الأسعار تقريبية ومو نصيحة استثمارية.
