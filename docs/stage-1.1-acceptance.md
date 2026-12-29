# گزارش پذیرش مرحله ۱.۱ Purevia

مبنا: commit `a7a6ea9` و ادامه‌های قابل ردیابی پس از آن. سورس از نو ساخته نشد.

## تغییرات تکمیلی

- نقص مسیر production API (`dist/server.js`) به `dist/src/server.js` اصلاح شد.
- migration و seed با JavaScript کامپایل‌شده و قابل تکرار اجرا می‌شوند.
- تست همسانی migration با schema، قیود `NOT NULL`، کلیدهای یکتا، کلید خارجی و integer بودن قیمت اضافه شد.
- صفحه `/demo` برای حفظ آزمون زنجیره واقعی Next.js → Fastify → SQLite حفظ شد.
- پوشش خطای دیتابیس، قطع/بازیابی API، خطای اعتبارسنجی، رکورد ناموجود و خطای رابط اضافه شد.

## جدول آزمون‌ها

| معیار | فرمان/شاهد | نتیجه |
|---|---|---|
| نصب تمیز | `pnpm install --frozen-lockfile` با lockfile | PASS |
| Migration تازه | `pnpm db:migrate` روی `apps/api/data` حذف‌شده | PASS |
| Seed تکراری | `pnpm db:seed` دوبار؛ بار دوم بدون insert تکراری | PASS |
| TypeScript | `pnpm typecheck` | PASS |
| ESLint | `pnpm lint` با صفر warning | PASS |
| تست خودکار | `pnpm test`، ۹ تست | PASS |
| Build | `pnpm build` برای API و web | PASS |
| اجرای API | health، catalog، product detail، admin و media با curl | PASS |
| سه لایه | `/demo` و API واقعی با SQLite | PASS در API و کد رابط؛ آزمون live مرورگر BLOCKED است |
| ماندگاری | تغییر demo و خواندن بعد از refresh؛ ایجاد محصول و خواندن بعد از restart API | PASS |
| اعتبارسنجی | `INVALID_REQUEST` و `INVALID_MEDIA` | PASS |
| رکورد ناموجود | HTTP 404 با `DEMO_NOT_FOUND`/`PRODUCT_NOT_FOUND` | PASS |
| قطع API | curl پس از توقف process شکست خورد؛ پس از start مجدد health موفق شد | PASS |
| بازیابی API | تست retry رابط با abort شبکه و reload، در صورت اجرای browser | BLOCKED به دلیل browser |
| خطای دیتابیس | بستن connection در تست؛ HTTP 500 با envelope کنترل‌شده | PASS |
| موبایل | بررسی source breakpoint و کنترل overflow؛ اجرای browser واقعی | BLOCKED |
| دسکتاپ | build و source review؛ اجرای browser واقعی | BLOCKED |
| دسترس‌پذیری | native inputs/buttons، `focus-visible` در CSS؛ آزمون browser واقعی | BLOCKED |

## علت ریشه‌ای مانع مرورگر

دو مسیر بررسی شد:

1. Next.js در cloud sandbox بدون shim با `uv_interface_addresses returned Unknown system error 1` قبل از listen متوقف می‌شود. با shim موقت Node، سرویس HTTP محلی با curl پاسخ داد.
2. Cloud browser ایزوله به `localhost` محیط توسعه وصل نشد (`ERR_CONNECTION_REFUSED`/`ERR_HTTP2_PROTOCOL_ERROR`). تلاش Playwright معادل نیز به wrapper `/usr/bin/chromium` رسید، اما باینری `/usr/lib/chromium/chromium` در محیط موجود نبود.

این مانع محیطی است و به‌عنوان PASS تصویری گزارش نشده است. راهکار اجرای قابل تکرار: روی محیط توسعه‌ای که Chromium واقعی دارد، `pnpm setup:local`، `pnpm dev:api` و `pnpm dev:web` را اجرا کرده و `/`, `/demo`, `/admin` را در viewportهای 1366×900 و 390×844 بررسی کنید.

## نتیجه پذیرش

پذیرش فنی و API مرحله ۱.۱ تکمیل شد. پذیرش تصویری موبایل/دسکتاپ به‌صورت صادقانه **BLOCKED** باقی می‌ماند؛ بنابراین مرحله ۱.۱ در این محیط «تکمیل کامل» اعلام نمی‌شود. بخش‌های مستقل مرحله ۱.۲ با ثبت این محدودیت توسعه یافته‌اند.
