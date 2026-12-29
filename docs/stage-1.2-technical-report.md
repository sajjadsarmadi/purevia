# گزارش فنی مرحله ۱.۲ Purevia

## محدوده تحویل‌شده

این مرحله هسته قابل استفاده فروشگاه را روی همان pnpm workspace و همان دو اپ توسعه می‌دهد:

- کاتالوگ عمومی با جست‌وجو، فیلتر برند/دسته، کارت محصول و صفحه محصول.
- صفحه برند، صفحه دسته‌بندی و صفحه مقایسه بر مبنای ویژگی‌های ساختاریافته.
- پنل محلی `/admin` برای ایجاد محصول، برند، دسته‌بندی، سری انبار و بارگذاری رسانه.
- مدل دسترسی چندنقشی در backend با نقش‌های `super_admin`، `product_inventory_manager` و `support_qa` و مجوزهای مستقل.
- مدیریت سری انبار با Batch/Lot، تعداد، قیمت خرید integer، قیمت فروش، تاریخ ورود/انقضا، وضعیت و تاریخچه گردش.
- جلوگیری تراکنشی از موجودی منفی با `BEGIN IMMEDIATE` و rollback.
- media module با ذخیره‌سازی قابل تنظیم در `MEDIA_ROOT`، محدودیت MIME/حجم، Alt Text و جلوگیری از حذف رسانه متصل.
- metadata پایه، Open Graph، robots، sitemap و `noindex` برای پنل/مقایسه.

## مدل داده

جدول‌های اصلی در `apps/api/src/db/migrations.sql`:

`users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `api_tokens`, `media`, `brands`, `categories`, `products`, `product_media`, `inventory_batches`, `inventory_movements`.

قیمت‌ها با `INTEGER` در واحد کوچک پولی و ستون `currency` ذخیره می‌شوند؛ هیچ محاسبه مالی با Float انجام نمی‌شود. `products.attributes_json` برای ویژگی‌های قابل توسعه است و API آن را به object ساختاریافته تبدیل می‌کند.

## مرز Drizzle و node:sqlite

Drizzle schema قرارداد typed و مستند مدل است. runtime با prepared statementهای Node 24 `node:sqlite` کار می‌کند تا وابستگی native غیرضروری وارد نصب محلی نشود. migration SQL artifact اجرایی است. تست‌ها نام ستون‌ها، nullability، integer قیمت، کلیدهای یکتا، foreign keyها و constraint منفی‌نبودن قیمت/موجودی را بررسی می‌کنند.

## مجوزها

توکن از header `x-purevia-token` خوانده می‌شود و فقط hash آن در `api_tokens` ذخیره می‌شود. endpointهای admin پیش از عملیات مجوز را در backend بررسی می‌کنند. نبودن توکن 401 و نبود permission، 403 است. پنهان‌کردن دکمه در frontend کنترل امنیتی محسوب نمی‌شود.

## APIهای جدید

- `GET /api/v1/products?search=&brand=&category=`
- `GET /api/v1/products/:slug`
- `GET /api/v1/brands`, `GET /api/v1/brands/:slug`
- `GET /api/v1/categories`, `GET /api/v1/categories/:slug`
- `GET/POST /api/v1/admin/products`, `PATCH /api/v1/admin/products/:id`
- `GET/POST /api/v1/admin/brands`
- `GET/POST /api/v1/admin/categories`
- `GET/POST /api/v1/admin/inventory/batches`
- `POST /api/v1/admin/inventory/movements`
- `GET /api/v1/media/:id`, `POST/DELETE /api/v1/admin/media`
- `POST /api/v1/admin/products/:id/media`

## داده و تصویر

داده seed برند Forever و محصول آزمایشی عمداً synthetic است و هیچ ادعای واقعی محصول، قیمت یا سلامت ندارد. تصویرهای local از JSON base64 با MIMEهای تصویری مجاز و سقف `MAX_MEDIA_BYTES` دریافت می‌شوند؛ مسیر storage از `MEDIA_ROOT` می‌آید و به مسیر ثابت کامپیوتر وابسته نیست.

## فایل‌های اصلی تغییرکرده

- API: `config.ts`, `auth.ts`, `app.ts`, `server.ts`, `db/client.ts`, `db/schema.ts`, `db/migrations.sql`, `db/seed.ts`, routes/catalog/admin/media و تست‌ها.
- Web: `api.ts`, `product-card.tsx`, `catalog-view.tsx`, `product-detail.tsx`, `compare-view.tsx`, `admin-panel.tsx`, صفحات catalog/product/brand/category/compare/admin/demo، metadata، sitemap/robots و CSS.
- مستندات: `README.md`, `docs/stage-1.1-acceptance.md`, `docs/stage-1.2-test-report.md`, `docs/stage-1.2-technical-report.md`, `docs/final-acceptance.md`.
