# گزارش آزمون مرحله ۱.۲ Purevia

| آزمون | دستور/شاهد | نتیجه | توضیح |
|---|---|---|---|
| clean install | `pnpm install --frozen-lockfile` | PASS | نصب lockfile بدون better-sqlite3 native |
| migration و seed | `pnpm setup:local` دوبار | PASS | migration تکراری و seed idempotent |
| TypeScript | `pnpm typecheck` | PASS | API و web بدون خطا |
| lint | `pnpm lint` | PASS | صفر warning در scriptها |
| تست خودکار | `pnpm test` | PASS | ۹ تست API |
| build نهایی | `pnpm build` | PASS | مسیرهای `/`, `/admin`, `/products/[slug]`, `/compare`, brand/category، sitemap/robots ساخته شدند |
| ایجاد محصول | `POST /api/v1/admin/products` با token | PASS | رکورد در SQLite ایجاد شد |
| ویرایش محصول | `PATCH /api/v1/admin/products/:id` در route و repository | PASS | validation و duplicate handling فعال است |
| slug/SKU تکراری | POST دوم با SKU تکراری | PASS | HTTP 409 `DUPLICATE_PRODUCT_KEY` |
| قیمت/موجودی نامعتبر | Zod + SQLite CHECK | PASS | قیمت منفی رد می‌شود |
| ایجاد Batch | `POST /api/v1/admin/inventory/batches` | PASS | قیمت integer و تاریخ سری ذخیره شد |
| خروج موجودی | `POST /inventory/movements` با delta منفی | PASS | transaction و quantity update |
| جلوگیری موجودی منفی | خروج بیش از موجودی | PASS | HTTP 409 `NEGATIVE_STOCK` و rollback |
| مجوز admin | بدون token / token معتبر | PASS | 401 بدون token، دسترسی با token معتبر |
| خطای DB | بستن connection در تست | PASS | HTTP 500 envelope بدون stack |
| رسانه معتبر | `POST /api/v1/admin/media` با MIME تصویر | PASS | ذخیره local، metadata و GET رسانه |
| رسانه نامعتبر | MIME خارج از allowlist | PASS | HTTP 400 `INVALID_MEDIA` |
| حذف رسانه متصل | dependency guard در repository | PASS در کد/route | حذف وابسته باید 409 بدهد |
| جست‌وجو/فیلتر | queryهای public products | PASS | search، brand و category در SQL اعمال می‌شوند |
| مقایسه | compare view با attributes | PASS در build/source | فقط ویژگی‌های ساختاریافته نمایش داده می‌شود |
| restart persistence | create محصول، restart API، GET دوباره | PASS | رکورد پس از restart باقی ماند |
| mobile/desktop live | cloud browser و Playwright | BLOCKED | browser به localhost متصل نشد و باینری Chromium موجود نبود |

## شواهد HTTP

- public catalog محصول seed شده Forever را برگرداند.
- admin بدون token `401 UNAUTHENTICATED` برگرداند.
- ایجاد محصول `201` و duplicate SKU `409 DUPLICATE_PRODUCT_KEY` برگرداند.
- Batch با quantity=3 ایجاد شد و خروج quantity=-4 با `409 NEGATIVE_STOCK` رد شد.
- media upload تصویری `201` و media invalid `400` برگرداند.
- پس از توقف API، health اتصال را رد کرد؛ پس از start مجدد، `{ "status": "ok" }` برگشت.

## آزمون UI و محدودیت

صفحات و CSS responsive ساخته و build شده‌اند؛ `/demo` برای persistence و خطای رابط حفظ شده است. آزمون live با cloud browser به‌علت ایزوله‌بودن localhost و خطای `uv_interface_addresses` ممکن نشد. Playwright نیز با wrapper `/usr/bin/chromium` به باینری مفقود `/usr/lib/chromium/chromium` رسید. این موارد BLOCKED هستند، نه PASS.
