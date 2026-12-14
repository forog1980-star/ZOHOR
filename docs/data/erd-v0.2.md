# ZOHOR — سند مدل داده و ERD
## نسخه ۰.۲ — پیش‌نویس تکمیل‌شده برای بررسی و تصویب

**وضعیت:** پیش‌نویس؛ نیازمند تصویب نهایی  
**مبنای معماری:** `docs/architecture/backend-architecture-v0.1.md`  
**مبنای محصول:** README مخزن و تصمیم‌های مصوب طراحی محصول

> این سند طراحی مفهومی و منطقی است؛ مجوز ایجاد پروژه Supabase، Schema، جدول، Migration، API، Auth، Storage یا تغییر داده‌ها نیست.

## ۱. تصمیم‌های مبنای نسخه ۰.۲

| موضوع | تصمیم | اثر در مدل |
|---|---|---|
| روایات | Full | جداسازی روایت، نسخه‌های متن، طرق نقل، زنجیره‌های سند، راویان و ارزیابی رجالی |
| مقالات و سخنرانی‌ها | Shared | هسته محتوایی مشترک با نوع محتوا و ویژگی‌های اختصاصی |
| انتشار عمومی | Snapshot | نسخه تثبیت‌شده و مستقل از تغییرات بعدی پرونده پژوهشی |

## ۲. اصول طراحی

1. هویت پرونده پژوهشی از نسخه‌های محتوایی آن جداست.
2. نوع رکورد، ماهیت محتوا، موضوع و سطح عمق چهار بُعد مستقل‌اند.
3. متن منبع، ارزیابی علمی، تفسیر پژوهشگر و ادعای عمومی از هم تفکیک می‌شوند.
4. ارزیابی علمی از وضعیت انتشار مستقل است.
5. هر ارزیابی به نسخه مشخصی از رکورد متصل می‌شود.
6. ارزیابی‌های مستقل و اختلاف‌نظرها حذف یا در یک نتیجه واحد ادغام نمی‌شوند.
7. ترجمه جایگزین متن اصلی نیست.
8. داده داخلی پژوهش از داده عمومی منتشرشده جداست.
9. هر تغییر مهم و تصمیم انتشار قابل ردیابی است.
10. انتشار عمومی فقط از Snapshot تأییدشده انجام می‌شود.

## ۳. محدوده‌های منطقی داده

### ۳.۱. محدوده خصوصی — `app_private`

برای پرونده‌های پژوهشی، نسخه‌ها، منابع، اسناد، ارزیابی‌ها، بازبینی‌ها، اختلاف‌ها، گردش کار، کاربران مدیریتی و ممیزی.

### ۳.۲. محدوده عمومی — `api_public`

برای داده‌های مجاز و منتشرشده، از جمله Snapshotها، موضوعات عمومی، ترجمه‌های منتشرشده، مسیرهای یادگیری، واژه‌نامه و بنرهای فعال.

این نام‌ها پیشنهاد معماری‌اند؛ ایجاد Schema یا View عملیاتی در این مرحله انجام نمی‌شود. کلاینت عمومی نباید به جداول خصوصی دسترسی مستقیم داشته باشد.

## ۴. هسته پژوهش

### ۴.۱. `research_records` — هویت پرونده

| فیلد | نوع پیشنهادی | توضیح |
|---|---|---|
| id | UUID PK | شناسه |
| record_code | VARCHAR(60) UNIQUE | کد قابل نمایش |
| record_type | reference/ENUM | hadith, article, lecture, question, claim, source_note, research_note |
| content_nature | reference/ENUM | religious_belief, source_text, scientific_evaluation, researcher_interpretation, public_claim |
| depth_level | reference/ENUM | سطح عمق |
| primary_language | VARCHAR(10) | زبان اصلی |
| scientific_status | reference/ENUM | وضعیت علمی |
| confidentiality | reference/ENUM | سطح محرمانگی |
| created_by | UUID FK | ایجادکننده |
| created_at, updated_at | TIMESTAMPTZ | زمان‌ها |
| archived_at | TIMESTAMPTZ nullable | بایگانی |

«پرسش» نوع رکورد است، نه ماهیت محتوا. مقادیر وضعیت و طبقه‌بندی در فرهنگ داده نهایی تثبیت می‌شوند.

### ۴.۲. `record_versions` — نسخه‌های پرونده

`id UUID PK`, `record_id UUID FK`, `version_number INTEGER`, `title TEXT`, `summary TEXT`, `body TEXT/JSONB`, `abstract TEXT`, `change_note TEXT`, `created_by UUID FK`, `created_at TIMESTAMPTZ`, `is_current BOOLEAN`.

قیدها: `UNIQUE(record_id, version_number)` و حداکثر یک نسخه جاری برای هر پرونده. نسخه‌های قبلی با ویرایش عادی بازنویسی نمی‌شوند.

### ۴.۳. `record_translations`

`id UUID PK`, `record_version_id UUID FK`, `language_code VARCHAR(10)`, `translated_title TEXT`, `translated_summary TEXT`, `translated_body TEXT/JSONB`, `translator_id UUID FK nullable`, `review_status reference/ENUM`, `created_at TIMESTAMPTZ`.

قید: `UNIQUE(record_version_id, language_code)`. ترجمه به نسخه مشخصی از متن اصلی متصل است.

## ۵. موضوعات

### `topics`
`id UUID PK`, `parent_id UUID FK nullable`, `slug VARCHAR(150) UNIQUE`, `title VARCHAR(200)`, `description TEXT`, `language_code VARCHAR(10)`, `sort_order INTEGER`, `status reference/ENUM`.

### `record_topics`
`record_id UUID FK`, `topic_id UUID FK`, `is_primary BOOLEAN`; قید `UNIQUE(record_id, topic_id)`. ارتباط چندبه‌چند پرونده و موضوع.

## ۶. مدل کامل روایات

مدل روایت باید خود روایت را از نقل آن در هر منبع و از هر زنجیره سند جدا کند. یک روایت ممکن است چند نسخه متنی، چند منبع و چند طریق نقل داشته باشد.

### ۶.۱. `hadiths`
`id UUID PK`, `record_id UUID FK UNIQUE`, `original_text TEXT`, `original_language VARCHAR(10)`, `matn_notes TEXT`, `text_status reference/ENUM`, `created_at TIMESTAMPTZ`.

این موجودیت اطلاعات تخصصی روایت را به پرونده پژوهشی متصل می‌کند. نسخه‌های محتوایی و اصلاحات پژوهشی همچنان باید در نظام نسخه‌بندی پرونده ردیابی شوند.

### ۶.۲. `hadith_variants`
`id UUID PK`, `hadith_id UUID FK`, `source_edition_id UUID FK nullable`, `variant_text TEXT`, `variation_type reference/ENUM`, `notes TEXT`, `created_at TIMESTAMPTZ`.

برای اختلاف نسخه‌ها، تفاوت واژگان، افتادگی یا افزوده و دیگر اختلافات متنی.

### ۶.۳. `hadith_transmissions`
`id UUID PK`, `hadith_id UUID FK`, `source_id UUID FK`, `source_edition_id UUID FK nullable`, `source_locator JSONB`, `transmission_label VARCHAR(200)`, `quoted_text TEXT`, `transmission_notes TEXT`, `created_at TIMESTAMPTZ`.

هر طریق نقل به روایت و منبع/نسخه مشخص متصل می‌شود. محل دقیق نقل باید با قرارداد ساختاریافته ثبت شود.

### ۶.۴. `narrators`
`id UUID PK`, `canonical_name VARCHAR(250)`, `normalized_name VARCHAR(250)`, `kunya VARCHAR(200) nullable`, `title VARCHAR(200) nullable`, `nisba VARCHAR(200) nullable`, `birth_year VARCHAR(40) nullable`, `death_year VARCHAR(40) nullable`, `biography TEXT`, `identity_status reference/ENUM`, `created_at TIMESTAMPTZ`.

نام مشابه به‌تنهایی مجوز ادغام هویت‌ها نیست. هویت‌های مورد اختلاف باید قابل ثبت باقی بمانند.

### ۶.۵. `narrator_name_variants`
`id UUID PK`, `narrator_id UUID FK`, `name_variant VARCHAR(250)`, `language_code VARCHAR(10)`, `variant_type reference/ENUM`, `source_id UUID FK nullable`, `notes TEXT`.

صورت‌های مختلف نام، کنیه، لقب، نسبت و ضبط‌های منبع را نگهداری می‌کند.

### ۶.۶. `transmission_chain_nodes`
`id UUID PK`, `transmission_id UUID FK`, `narrator_id UUID FK nullable`, `node_order INTEGER`, `narrator_name_as_written VARCHAR(250)`, `narrator_role reference/ENUM`, `link_notes TEXT`, `identification_status reference/ENUM`.

قید: `UNIQUE(transmission_id, node_order)`. راوی ناشناخته یا شناسایی‌نشده با `narrator_id` خالی قابل ثبت است؛ نام مندرج در منبع حفظ می‌شود.

### ۶.۷. `transmission_links`
`id UUID PK`, `transmission_id UUID FK`, `from_node_id UUID FK`, `to_node_id UUID FK`, `link_type reference/ENUM`, `evidence_note TEXT`.

برای ثبت ارتباط میان گره‌های متوالی، نوع اتصال، انقطاع یا عدم قطعیت. قواعد اعتبارسنجی باید مانع اتصال‌های متناقض یا خارج از همان طریق شوند.

### ۶.۸. `narrator_evaluations`
`id UUID PK`, `narrator_id UUID FK`, `evaluator_id UUID FK`, `source_id UUID FK nullable`, `evaluation_method VARCHAR(100)`, `evaluation_result reference/ENUM`, `evaluation_text TEXT`, `evidence JSONB`, `evaluated_at TIMESTAMPTZ`.

هر ارزیابی راوی باید ارزیاب، مبنا و شواهد داشته باشد. ارزیابی راوی با ارزیابی کل سند یکسان نیست.

### ۶.۹. `record_narrators`
`record_id UUID FK`, `narrator_id UUID FK`, `relationship_type reference/ENUM`, `notes TEXT`.

برای ارتباط پژوهشی عمومی پرونده و راوی؛ این جدول جایگزین زنجیره سند نیست.

## ۷. منابع و ارجاعات

### `sources`
`id UUID PK`, `title TEXT`, `author TEXT`, `source_type reference/ENUM`, `original_language VARCHAR(10)`, `publisher TEXT nullable`, `publication_place TEXT nullable`, `publication_year VARCHAR(40) nullable`, `source_reliability_note TEXT`, `source_url TEXT nullable`, `created_at TIMESTAMPTZ`.

### `source_editions`
`id UUID PK`, `source_id UUID FK`, `edition_title TEXT`, `editor TEXT nullable`, `publisher TEXT nullable`, `publication_year VARCHAR(40) nullable`, `edition_number VARCHAR(40) nullable`, `isbn VARCHAR(40) nullable`, `digital_identifier TEXT nullable`, `notes TEXT`.

### `citations`
`id UUID PK`, `record_version_id UUID FK`, `source_id UUID FK`, `source_edition_id UUID FK nullable`, `citation_type reference/ENUM`, `locator JSONB`, `quoted_text TEXT nullable`, `context_note TEXT`, `verification_status reference/ENUM`.

ارجاع باید تا حد امکان به چاپ و محل دقیق منبع متصل باشد. ساختار JSONB برای `locator` باید اعتبارسنجی شود و داده بی‌ساختار پذیرفته نشود.

## ۸. ارزیابی علمی و اختلاف‌نظر

### `evaluations`
`id UUID PK`, `record_id UUID FK`, `record_version_id UUID FK`, `evaluator_id UUID FK`, `evaluation_type reference/ENUM`, `result reference/ENUM`, `methodology TEXT`, `reasoning TEXT`, `evidence_summary TEXT`, `created_at TIMESTAMPTZ`.

انواع اولیه: source, sanad, matn, historical, textual, comparative, translation, overall.

### `review_assignments`
`id UUID PK`, `record_id UUID FK`, `record_version_id UUID FK`, `reviewer_id UUID FK`, `assigned_by UUID FK`, `assignment_status reference/ENUM`, `assigned_at TIMESTAMPTZ`, `completed_at TIMESTAMPTZ nullable`.

### `disagreements`
`id UUID PK`, `record_id UUID FK`, `record_version_id UUID FK`, `topic TEXT`, `position_a TEXT`, `position_b TEXT`, `evidence_a JSONB`, `evidence_b JSONB`, `status reference/ENUM`, `created_at TIMESTAMPTZ`.

### `final_decisions`
`id UUID PK`, `record_id UUID FK`, `record_version_id UUID FK`, `decision_type reference/ENUM`, `decision_result reference/ENUM`, `decision_note TEXT`, `decided_by UUID FK`, `decided_at TIMESTAMPTZ`.

تصمیم نهایی، ارزیابی‌ها و دیدگاه‌های قبلی را حذف نمی‌کند. ارزیابی و تصمیم باید به نسخه مورد بررسی متصل باشند.

## ۹. گردش کار پژوهش

### `workflow_cases`
`id UUID PK`, `record_id UUID FK`, `current_stage reference/ENUM`, `case_status reference/ENUM`, `assigned_to UUID FK nullable`, `opened_by UUID FK`, `opened_at TIMESTAMPTZ`, `closed_at TIMESTAMPTZ nullable`.

### `workflow_events`
`id UUID PK`, `workflow_case_id UUID FK`, `from_stage reference/ENUM`, `to_stage reference/ENUM`, `event_type reference/ENUM`, `performed_by UUID FK`, `event_note TEXT`, `created_at TIMESTAMPTZ`.

تغییر مرحله باید از انتقال‌های مجاز عبور کند و بدون ثبت رویداد انجام نشود.

## ۱۰. مدل مشترک مقالات و سخنرانی‌ها

### ۱۰.۱. `content_items`
`id UUID PK`, `record_id UUID FK UNIQUE`, `content_type ENUM(article, lecture)`, `author_name TEXT`, `contributor_id UUID FK nullable`, `original_language VARCHAR(10)`, `content_origin reference/ENUM`, `external_url TEXT nullable`, `duration_seconds INTEGER nullable`, `event_name TEXT nullable`, `event_date TIMESTAMPTZ nullable`, `content_status reference/ENUM`, `created_at TIMESTAMPTZ`.

هسته مشترک است؛ ویژگی‌های اختصاصی سخنرانی برای مقاله نباید به‌صورت نامعتبر مقداردهی شوند.

### ۱۰.۲. `content_versions`
`id UUID PK`, `content_item_id UUID FK`, `version_number INTEGER`, `title TEXT`, `subtitle TEXT nullable`, `summary TEXT`, `body TEXT/JSONB`, `transcript TEXT nullable`, `author_note TEXT nullable`, `created_by UUID FK`, `created_at TIMESTAMPTZ`.

قید: `UNIQUE(content_item_id, version_number)`.

### ۱۰.۳. `content_translations`
`id UUID PK`, `content_version_id UUID FK`, `language_code VARCHAR(10)`, `translated_title TEXT`, `translated_summary TEXT`, `translated_body TEXT/JSONB`, `translated_transcript TEXT nullable`, `translator_id UUID FK nullable`, `review_status reference/ENUM`, `created_at TIMESTAMPTZ`.

قید: `UNIQUE(content_version_id, language_code)`.

## ۱۱. رسانه و حقوق نشر

### `media_assets`
`id UUID PK`, `media_type reference/ENUM`, `storage_mode ENUM(external_reference, hosted_file)`, `external_url TEXT nullable`, `storage_path TEXT nullable`, `mime_type TEXT`, `file_size BIGINT nullable`, `duration_seconds INTEGER nullable`, `checksum VARCHAR(128) nullable`, `created_at TIMESTAMPTZ`.

### `media_rights`
`id UUID PK`, `media_asset_id UUID FK`, `rights_holder TEXT`, `license_type reference/ENUM`, `permission_reference TEXT nullable`, `allowed_uses JSONB`, `territory TEXT nullable`, `valid_from DATE nullable`, `valid_until DATE nullable`, `rights_status reference/ENUM`, `reviewed_by UUID FK nullable`, `reviewed_at TIMESTAMPTZ nullable`.

### `content_media`
`content_item_id UUID FK`, `media_asset_id UUID FK`, `usage_type reference/ENUM`, `sort_order INTEGER`.

اولویت با ارجاع به منبع اصلی است؛ میزبانی فقط با مجوز و توجیه فنی.

## ۱۲. انتشار مبتنی بر Snapshot

### ۱۲.۱. `publications`
`id UUID PK`, `record_id UUID FK`, `publication_code VARCHAR(80) UNIQUE`, `publication_status reference/ENUM`, `current_snapshot_id UUID FK nullable`, `created_by UUID FK`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.

### ۱۲.۲. `publication_snapshots`
`id UUID PK`, `publication_id UUID FK`, `snapshot_number INTEGER`, `source_record_version_id UUID FK`, `snapshot_payload JSONB`, `content_hash VARCHAR(128)`, `language_code VARCHAR(10)`, `created_by UUID FK`, `approved_by UUID FK nullable`, `created_at TIMESTAMPTZ`, `approved_at TIMESTAMPTZ nullable`.

قید: `UNIQUE(publication_id, snapshot_number)`.

Payload باید تمام داده لازم برای نمایش عمومی همان نسخه را در خود داشته باشد: عنوان، متن، خلاصه، ترجمه منتخب، ارجاعات مجاز، مشخصات پدیدآورنده و رسانه‌های مجاز. Schema این Payload باید نسخه‌بندی و اعتبارسنجی شود.

### ۱۲.۳. `publication_events`
`id UUID PK`, `publication_id UUID FK`, `snapshot_id UUID FK nullable`, `event_type reference/ENUM`, `performed_by UUID FK`, `event_note TEXT`, `created_at TIMESTAMPTZ`.

### قواعد Snapshot
1. Snapshot تأییدشده با ویرایش عادی تغییر نمی‌کند.
2. اصلاح محتوا Snapshot جدید می‌سازد.
3. Snapshotهای قبلی حفظ می‌شوند.
4. انتشار عمومی فقط از Snapshot تأییدشده و مجاز انجام می‌شود.
5. وضعیت علمی و انتشار مستقل‌اند.
6. ابطال، عدم انتشار یا جایگزینی Snapshot رویداد ثبت‌شده دارد.
7. Snapshot عمومی به داده زنده پرونده پژوهشی وابسته نیست.

## ۱۳. جامعه و نظرات

### `community_posts`
`id UUID PK`, `post_type reference/ENUM`, `parent_id UUID FK nullable`, `root_id UUID FK nullable`, `record_id UUID FK nullable`, `publication_snapshot_id UUID FK nullable`, `user_id UUID FK nullable`, `guest_name VARCHAR(150) nullable`, `guest_contact_hash VARCHAR(255) nullable`, `body TEXT`, `moderation_status reference/ENUM`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.

پاسخ‌های تودرتو با `parent_id` و `root_id` پشتیبانی می‌شوند. کاربر مهمان مجاز است؛ اطلاعات تماس عمومی نمی‌شود و سیاست نگهداری/حذف آن باید جداگانه تصویب شود.

### `moderation_actions`
`id UUID PK`, `post_id UUID FK`, `moderator_id UUID FK`, `action_type reference/ENUM`, `reason TEXT`, `created_at TIMESTAMPTZ`.

هیچ نظر یا پاسخی بدون تأیید انسانی منتشر نمی‌شود.

## ۱۴. یادگیری و واژه‌نامه

### `learning_paths`
`id UUID PK`, `slug VARCHAR(150)`, `title TEXT`, `description TEXT`, `language_code VARCHAR(10)`, `status reference/ENUM`, `created_at TIMESTAMPTZ`.

### `learning_path_items`
`id UUID PK`, `learning_path_id UUID FK`, `record_id UUID FK nullable`, `publication_snapshot_id UUID FK nullable`, `item_type reference/ENUM`, `sort_order INTEGER`, `is_required BOOLEAN`.

محتوای عمومی مسیر یادگیری باید به Snapshot منتشرشده متصل شود.

### `glossary_terms`
`id UUID PK`, `canonical_term_id UUID nullable`, `term TEXT`, `language_code VARCHAR(10)`, `definition TEXT`, `notes TEXT`, `status reference/ENUM`.

### `glossary_relations`
`id UUID PK`, `from_term_id UUID FK`, `to_term_id UUID FK`, `relation_type reference/ENUM`.

## ۱۵. گردآوری محتوای بیرونی

### `acquisition_candidates`
`id UUID PK`, `source_url TEXT`, `title TEXT`, `author TEXT nullable`, `publisher TEXT nullable`, `content_type reference/ENUM`, `language_code VARCHAR(10)`, `discovered_at TIMESTAMPTZ`, `acquisition_method reference/ENUM`, `candidate_status reference/ENUM`.

### `acquisition_reviews`
`id UUID PK`, `candidate_id UUID FK`, `reviewer_id UUID FK`, `rights_status reference/ENUM`, `source_verification_status reference/ENUM`, `scientific_relevance TEXT`, `review_note TEXT`, `decision reference/ENUM`, `created_at TIMESTAMPTZ`.

محتوای بیرونی تا تأیید انسانی وارد چرخه انتشار نمی‌شود.

## ۱۶. تنظیمات و ممیزی

### `banners`
`id UUID PK`, `title TEXT`, `media_asset_id UUID FK nullable`, `target_url TEXT nullable`, `placement VARCHAR(80)`, `sort_order INTEGER`, `starts_at TIMESTAMPTZ nullable`, `ends_at TIMESTAMPTZ nullable`, `status reference/ENUM`, `created_by UUID FK`.

### `site_settings`
`id UUID PK`, `setting_key VARCHAR(150) UNIQUE`, `setting_value JSONB`, `description TEXT`, `updated_by UUID FK`, `updated_at TIMESTAMPTZ`.

### `audit_logs`
`id UUID PK`, `actor_id UUID FK nullable`, `action VARCHAR(120)`, `entity_type VARCHAR(100)`, `entity_id UUID`, `before_state JSONB nullable`, `after_state JSONB nullable`, `ip_hash TEXT nullable`, `created_at TIMESTAMPTZ`.

سوابق ممیزی نباید توسط نقش‌های عادی قابل ویرایش یا حذف باشند.

## ۱۷. کاربران، نقش‌ها و مجوزها

### `profiles`
`id UUID PK` (شناسه متناظر با حساب احراز هویت)، `display_name VARCHAR(150)`, `preferred_language VARCHAR(10)`, `account_status reference/ENUM`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.

اطلاعات تماس باید حداقلی و مطابق سیاست حریم خصوصی نگهداری شود.

### `roles`
`id UUID PK`, `code VARCHAR(80) UNIQUE`, `title VARCHAR(150)`, `description TEXT`, `is_system BOOLEAN`.

### `permissions`
`id UUID PK`, `code VARCHAR(120) UNIQUE`, `title VARCHAR(150)`, `module VARCHAR(80)`, `description TEXT`.

### `role_permissions`
`role_id UUID FK`, `permission_id UUID FK`, `created_at TIMESTAMPTZ`; قید `UNIQUE(role_id, permission_id)`.

### `user_roles`
`id UUID PK`, `user_id UUID FK`, `role_id UUID FK`, `assigned_by UUID FK`, `assigned_at TIMESTAMPTZ`, `expires_at TIMESTAMPTZ nullable`, `status reference/ENUM`.

یک کاربر می‌تواند چند نقش داشته باشد. جزئیات ماتریس نقش‌ها و RLS در سند امنیت تکمیل می‌شود.

## ۱۸. روابط اصلی

- `research_records` یک‌به‌چند `record_versions` و هر نسخه یک‌به‌چند `record_translations`.
- `research_records` چندبه‌چند `topics` از طریق `record_topics`.
- `research_records` یک‌به‌یک `hadiths`؛ هر `hadiths` یک‌به‌چند `hadith_transmissions` و `hadith_variants`.
- هر `hadith_transmissions` یک‌به‌چند `transmission_chain_nodes`؛ گره‌ها به `narrators` متصل می‌شوند و با `transmission_links` ارتباط می‌گیرند.
- `narrators` یک‌به‌چند `narrator_name_variants` و `narrator_evaluations`.
- `sources` یک‌به‌چند `source_editions` و `hadith_transmissions`.
- `research_records` یک‌به‌یک `content_items` برای رکوردهای مقاله/سخنرانی؛ هر محتوا چند `content_versions` و ترجمه دارد.
- `content_items` چندبه‌چند `media_assets` از طریق `content_media`.
- `research_records` یک‌به‌چند `publications`؛ هر انتشار چند `publication_snapshots` و `publication_events` دارد.
- `community_posts` خودارجاع از طریق `parent_id` و یک‌به‌چند `moderation_actions`.

## ۱۹. کلیدها و محدودیت‌های یکپارچگی

1. شناسه اصلی موجودیت‌ها UUID باشد.
2. کلیدهای یکتا و کدها دارای Unique Constraint باشند.
3. روابط با Foreign Key کنترل شوند.
4. حذف آبشاری برای داده‌های پژوهشی، منابع، ارزیابی‌ها و Snapshotها پیش‌فرض نباشد.
5. آرشیو یا حذف منطقی برای موجودیت‌های حساس ترجیح داده شود.
6. زمان‌ها با TIMESTAMPTZ ذخیره شوند.
7. زبان‌ها با کد استاندارد مانند fa, ar, en, fr ثبت شوند.
8. داده JSONB دارای قرارداد و اعتبارسنجی مشخص باشد.
9. وضعیت‌ها فقط از مسیرهای کنترل‌شده تغییر کنند.
10. تغییرات حساس عامل، زمان و سابقه داشته باشند.
11. محدودیت‌های چندجدولی و قواعدی که با CHECK ساده قابل بیان نیستند، در مرحله طراحی فنی با قیود، Trigger یا عملیات کنترل‌شده بررسی شوند؛ انتخاب نهایی هنوز باز است.

## ۲۰. نمای عمومی و دسترسی

نام‌های مفهومی نماهای عمومی:
- `public_publications`
- `public_topics`
- `public_sources`
- `public_content`
- `public_learning_paths`
- `public_glossary`
- `public_banners`

این‌ها طرح مفهومی‌اند، نه View عملیاتی. اطلاعات ارزیابان، یادداشت‌های داخلی، داده مهمان و محتوای منتشرنشده در خروجی عمومی قرار نمی‌گیرند. دسترسی عمومی باید از Snapshot مجاز عبور کند.

## ۲۱. ایندکس‌های پیشنهادی

پس از بررسی حجم و الگوی پرس‌وجو، ایندکس‌ها نهایی می‌شوند. نامزدهای اولیه:

- `research_records(record_type, scientific_status)`
- `record_versions(record_id, version_number)`
- `record_topics(topic_id, record_id)`
- `hadith_transmissions(hadith_id, source_id)`
- `transmission_chain_nodes(transmission_id, node_order)`
- `narrator_name_variants(normalized_name)`
- `citations(source_id, source_edition_id)`
- `evaluations(record_id, record_version_id)`
- `content_items(content_type, content_status)`
- `publication_snapshots(publication_id, snapshot_number)`
- `community_posts(root_id, created_at)`
- `community_posts(moderation_status, created_at)`
- `audit_logs(entity_type, entity_id, created_at)`

برای فارسی و عربی، طراحی جست‌وجوی تمام‌متن، نرمال‌سازی حروف و صورت‌های مختلف نوشتاری در سند/مرحله تخصصی جست‌وجو تکمیل می‌شود.

## ۲۲. تصمیم‌های باز برای مراحل بعد

1. میزان پوشش کتاب‌های رجالی و مدیریت اختلاف در هویت راویان.
2. انتخاب ساختار نهایی متن غنی: متن ساده، بلوک ساختاریافته یا ترکیبی.
3. تعیین اتصال ترجمه به یک نسخه یا امکان اتصال به چند نسخه.
4. حداقل داده تماس مهمان، مدت نگهداری و روش حذف.
5. تعیین Snapshot مستقل برای هر زبان یا Snapshot چندزبانه.
6. قرارداد نقل‌قول، حقوق نشر و اطلاعات عمومی منبع.
7. مدل ارتباط میان رکوردها: نقل، شرح، نقد، تکمیل، تعارض و ارجاع.
8. نیازهای جست‌وجوی تخصصی متن عربی/فارسی، راویان و ارجاعات.

## ۲۳. موارد خارج از محدوده و مجوز

این سند به‌تنهایی مجوز موارد زیر نیست:
- ایجاد پروژه یا تغییر Supabase؛
- ایجاد Schema، جدول، SQL یا Migration؛
- تغییر داده‌ها، Auth یا Storage؛
- پیاده‌سازی API یا تغییر Frontend؛
- نصب یا ارتقای وابستگی‌ها؛
- شروع پیاده‌سازی Backend.

هر اقدام اجرایی نیازمند بررسی و مجوز مستقل است. اولویت اجرایی فعلی همچنان تثبیت و ممیزی Frontend است؛ طراحی Backend در این مقطع فقط مستندسازی است.

## ۲۴. ارتباط با اسناد بعدی

این سند مبنای تهیه اسناد زیر است:
1. گردش کار علمی و انتشار: وضعیت‌ها، انتقال‌های مجاز، استقلال ارزیابی و بازبینی و چرخه Snapshot.
2. ماتریس نقش‌ها و امنیت: نقش‌ها، مجوزها، RLS و محدوده دسترسی عمومی/خصوصی.
3. قرارداد API و برنامه انتقال: عملیات، ورودی‌ها، خروجی‌ها، خطاها و آزمون‌های پذیرش.
4. فرهنگ داده نهایی: تعریف دقیق فیلدها، دامنه مقادیر، اجباری/اختیاری بودن و قواعد اعتبارسنجی.

## ۲۵. وضعیت نسخه

نسخه ۰.۲ تصمیم‌های سه‌گانه Full / Shared / Snapshot را در مدل داده اعمال کرده است. این سند پیش‌نویس تکمیل‌شده برای بررسی و تصویب است و مدل اجرایی پایگاه داده محسوب نمی‌شود.

**اصل نهایی:** مدل داده باید منشأ هر داده، مسیر شکل‌گیری نتیجه علمی، اختلاف دیدگاه‌ها و نسخه دقیق محتوای منتشرشده را حفظ و قابل پیگیری کند.

**ZOHOR | دانش با منشأ روشن؛ پژوهش با اعتبارسنجی؛ انتشار با امانت‌داری.**
