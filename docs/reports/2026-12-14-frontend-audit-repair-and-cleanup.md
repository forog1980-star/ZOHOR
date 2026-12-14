# گزارش فنی جامع اقدامات توسعه، ممیزی و تثبیت Frontend — پروژه ZOHOR

- **تاریخ:** 2026-12-14
- **دامنه:** تثبیت نسخه نمایشی Frontend (پنل مدیریت و وب‌سایت عمومی) — بدون تغییر در Backend، پایگاه داده، احراز هویت، API یا Supabase
- **وضعیت کلی:** آماده تأیید نهایی فاز نمایشی Frontend و ورود به فاز طراحی Backend

---

## ۱. خلاصه اجرایی اقدامات امروز

در جریان کاری امروز، پنج چرخه کنترل‌شده و مستند روی لایه Frontend پروژه ZOHOR انجام شد:

1. **ممیزی فقط‌خواندنی Frontend و اسناد پروژه:**
   - بررسی ساختار پروژه، صحت `README.md` و شناسایی شکاف‌های قطعی میان پنل مدیریت و سایت عمومی (موارد P0) و نشت محتوای منتشرنشده/منابع تأییدنشده در صفحات عمومی (موارد P1).
2. **اصلاح محدود و کنترل‌شده P0 + P1:**
   - ایجاد لایه مشترک قوانین نمایش عمومی در `src/shared/publicVisibility.ts`.
   - یکپارچه‌سازی ماژول‌های `Banners`، `Content`، `Topics`، `Sources` و `Interactions` با `ZohorDemoStoreProvider` به‌نحوی که تمام تغییرات مدیریتی بلافاصله و بدون تداخل در سایت عمومی منعکس شوند و حالت مستقل ماژول‌ها نیز حفظ شود.
   - مسدودسازی کامل نشت محتوای `draft`/`archived`/منتشرنشده، منابع غیرمجاز (`initial_entry`, `pending_review`, `reviewed`, `restricted_or_uncertain`, `rejected`, `archived`) و موضوعات غیرفعال/بایگانی در تمام ۱۳ صفحه عمومی، جست‌وجو و آدرس‌های مستقیم جزئیات.
   - جمع تغییرات این مرحله: **۱۸ فایل ویرایش‌شده** + **۱ فایل جدید** (`src/shared/publicVisibility.ts`).
3. **بازبینی کد و آزمون جامع پس از اصلاح (فقط‌خواندنی):**
   - بررسی Diff کامل در برابر `.recovery/p0-p1-pre-backup.tar.gz`.
   - ریشه‌یابی شفاف خطای `1 error running the code` (خطای موقت هیدراسیون کانتینر `directory / does not exist` در `list_dir("/")` بدون هیچ اثر بر Build، TypeScript یا اجرای برنامه و غیرقابل تکرار در اجرای مجدد).
   - اجرای آزمون‌های واقعی Chromium/Playwright روی تمام جریان‌های P0، تمام ۱۳ صفحه عمومی، ۱۴ مسیر مستقیم غیرمجاز، پایداری پس از `reload` و بهداشت شبکه/کنسول.
   - کشف دو نکته شفاف: (الف) تفاوت tie-breaker در مرتب‌سازی بنرها هنگام `displayOrder` تکراری، و (ب) تغییر ۱ خطی در `bun.lock` (`vite@8.4.2 -> 8.4.3`) ناشی از بازیابی وابستگی‌ها پس از ری‌استارت سرد کانتینر.
4. **رفع خطای محیطی `bun install failed: exit status 1`:**
   - علت: مالکیت `root` روی `node_modules`، `dist` و `bun.lock` در برابر اجرای `bun install` توسط کاربر `appuser` (`error: failed to link esbuild: EEXIST`).
   - اقدام: اصلاح مالکیت به `appuser:appuser` و تأیید اجرای موفق `bun install` تحت `appuser` (`exit 0` بدون هیچ تغییر در `bun.lock` یا `package.json`).
5. **پاک‌سازی نهایی Frontend (اصلاح مرتب‌سازی بنرها و ممیزی مستقل `bun.lock`):**
   - اعمال تابع مقایسه‌گر قطعی و مستقل از locale به نام `compareBannersByDisplayOrder` به‌صورت یکسان در هر دو فایل `src/public-site/components/HomeBannerCarousel.tsx` و `src/admin/banners/pages/BannerManagementPage.tsx`.
   - ممیزی مستقل `bun.lock` (نگه‌داری بدون تغییر تا اخذ تصمیم نهایی کاربر).
   - اجرای کامل آزمون Chromium/Playwright برای بنرهای با `displayOrder` متفاوت، `displayOrder` یکسان، انتقال به بالا/پایین (دقیقاً یک جایگاه)، انطباق ۱۰۰٪ پنل و کاروسل صفحه اصلی، و تکرار کامل پس از `reload`.

---

## ۲. فهرست نقاط بازیابی (Recovery Points)

هیچ Recovery Point قبلی حذف یا جایگزین نشده است:

| فایل پشتیبان | حجم (بایت) | SHA-256 | وضعیت سلامت |
| :--- | :---: | :--- | :---: |
| `.recovery/p0-p1-pre-backup.tar.gz` | `2131852` | `5b87721cb1a476f9e76c83cf6a70a365191abf4bc0ae3cb346e52845710df37a` | سالم (`tar -tzf` تأیید شد) |
| `.recovery/banner-ordering-pre-backup.tar.gz` | `6950` | `410112b99b3450f045ec10a7798380850278b7c49f63d00f76669819352438c1` | سالم (`tar -tzf` تأیید شد) |

---

## ۳. وضعیت فایل‌های کلیدی و اثبات عدم تغییر فایل‌های حساس

| فایل | حجم (بایت) | SHA-256 فعلی | وضعیت |
| :--- | :---: | :--- | :--- |
| `README.md` | `16412` | `c868cf971597fa4f50fa99bfaae865d7caef611e43e2666750444a5a948fb8de` | بدون تغییر نسبت به پیش از P0/P1 |
| `package.json` | `887` | `1dde28eccd794865b44b8aa7918594f5eff1371e33238c9a3f94c713a1e4fe6e` | بدون تغییر نسبت به پیش از P0/P1 |
| `bun.lock` | `68541` | `601c46ea84b74f4a0567abd8333a8d006784e309ebcc5b31df6205fb37a35b38` | دست‌نخورده در مرحله آخر (تغییر ۱ خطی `vite@8.4.2 -> 8.4.3` در انتظار تصمیم) |
| `src/shared/publicVisibility.ts` | — | `19ac5d8dd19ee6aa3917d0b788b0ac7dcbca035225315245a46a9bf804298073` | ایجادشده در P0/P1 |
| `src/public-site/components/HomeBannerCarousel.tsx` | `6675` | `92d45148d3651811a0fb501513627eeb9a81b999d7426a35cdb844d0353920bf` | اصلاح نهایی مرتب‌سازی بنرها |
| `src/admin/banners/pages/BannerManagementPage.tsx` | `23213` | `0099d16b8d7745320916692dd4d51eac3995cd22be0e06df61bd029d86b48f55` | اصلاح نهایی مرتب‌سازی بنرها |

### سایر فایل‌های تغییریافته در فاز P0 + P1
- `src/App.tsx`
- `src/shared/zohorDemoStore.tsx`
- `src/admin/AdminApp.tsx`
- `src/admin/routes/adminRouteRegistry.tsx`
- `src/admin/content/pages/ContentManagementPage.tsx`
- `src/admin/topics/pages/TopicManagementPage.tsx`
- `src/admin/sources/pages/SourceManagementPage.tsx`
- `src/admin/interactions/pages/InteractionManagementPage.tsx`
- `src/public-site/pages/PublicHomePage.tsx`
- `src/public-site/pages/PublicTopicsPages.tsx`
- `src/public-site/pages/PublicNarrationsPages.tsx`
- `src/public-site/pages/PublicArticlesPages.tsx`
- `src/public-site/pages/PublicLecturesAndLibraryPages.tsx`
- `src/public-site/pages/PublicLearningAndGlossaryPages.tsx`
- `src/public-site/pages/PublicCommunityPages.tsx`
- `src/public-site/pages/PublicSearchAndMiscPages.tsx`

---

## ۴. خلاصه نتایج آزمون‌های واقعی (Build، TypeScript، Playwright)

| حوزه آزمون | وضعیت | شواهد کلیدی |
| :--- | :---: | :--- |
| Build تولیدی (`vite build`) | **Passed** | `compile_applet` بدون خطا موفق شد |
| بررسی نوع TypeScript (`tsc --noEmit`) | **Passed** | کد خروج `0`، صفر خطای نوع |
| تعاملات کاربران (پرسش + نظرات C1/C2 — ۸ گام) | **Passed** | مخفی پیش از تأیید، انتشار فقط پس از تأیید/انتشار رسمی، مخفی ماندن نظر ردشده |
| محتوا (پیش‌نویس، انتشار، بایگانی، آدرس مستقیم) | **Passed** | مسدودسازی کامل `draft` و `archived` در فهرست، جست‌وجو و آدرس مستقیم (`یافت نشد`) |
| موضوعات و منابع (ایجاد، ویرایش، کنترل وضعیت) | **Passed** | نمایش صرفاً منابع `approved_for_use` (۵ منبع پایه) و موضوعات فعال |
| ممیزی P1 (۱۳ صفحه عمومی + ۱۴ مسیر مستقیم غیرمجاز) | **Passed** | صفر نشت در ۱۳/۱۳ صفحه و مسدودسازی ۱۴/۱۴ مسیر مستقیم |
| بنرها (متفاوت، هم‌رتبه، بالا/پایین، پس از `reload`) | **Passed** | انطباق ۱۰۰٪ ترتیب پنل و کاروسل صفحه اصلی؛ جابه‌جایی دقیقاً ۱ جایگاه در هر کلیک |
| بهداشت اجرا (Console، Page، Network، Storage) | **Passed** | `0` خطای کنسول، `0` خطای صفحه، `0` درخواست ناموفق، `0` تماس Backend/Supabase، `0` کلید در Storage |
| پاسخ‌های تودرتو (`CommentReplyItem`) و ماژول‌های خارج از P0/P1 | **Not Tested** | خارج از دامنه P0/P1؛ قابل پوشش در فاز بعدی |

---

## ۵. موارد باز و تصمیم‌های نیازمند تأیید

1. **تصمیم درباره `bun.lock`:** حفظ ارتقای پچ `vite@8.4.3` (در چارچوب `^8.3.0`) یا بازگردانی به `vite@8.4.2` از `.recovery/p0-p1-pre-backup.tar.gz`.
2. **موارد غیربحرانی برای فازهای بعد:** اتصال شمارنده‌های `DashboardPage`، `MediaManagementPage` و `ResearchWorkflowPage` به Store مشترک (یا لایه Backend)، تبدیل ۳ فراخوانی `setTopics(nextTopics)` در `TopicManagementPage` به functional updater و آزمون E2E پاسخ‌های تودرتو.

---

## ۶. متن آماده برای ثبت در GitHub (Commit / PR Summary)

> **توجه فنی:** محیط اجرای فعلی AI Studio فاقد مخزن `.git` محلی و دسترسی مستقیم به GitHub CLI (`gh`) است؛ بنابراین ثبت این گزارش و تغییرات در GitHub باید از طریق گزینه **Sync / Push to GitHub** در رابط AI Studio (یا Git محلی) انجام شود.

```text
chore(frontend): complete P0/P1 integration repairs, banner ordering fix, and technical report

- Connect Admin modules (Banners, Content, Topics, Sources, Interactions) to shared ZohorDemoStoreProvider while preserving standalone fallback
- Enforce strict public visibility rules via src/shared/publicVisibility.ts across all 13 public pages, search, and direct detail routes
- Unify deterministic banner ordering (displayOrder + id) between BannerManagementPage and HomeBannerCarousel
- Add verified Recovery Points (.recovery/p0-p1-pre-backup.tar.gz, .recovery/banner-ordering-pre-backup.tar.gz)
- Keep README.md and package.json untouched (SHA-256 verified); document bun.lock vite 8.4.2 -> 8.4.3 patch diff separately
- Record full audit and Playwright E2E verification report in docs/reports/2026-12-14-frontend-audit-repair-and-cleanup.md
```
