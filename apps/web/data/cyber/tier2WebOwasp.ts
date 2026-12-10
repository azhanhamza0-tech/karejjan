import type { CyberLesson } from './types';

export const TIER2_WEB_OWASP_LESSONS: CyberLesson[] = [
  {
    id: 'cyber-05',
    order: 5,
    tierId: 'tier-2',
    domain: 'web-owasp',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    xpReward: 170,
    owaspRef: 'OWASP A01 (#1 Risk) · Broken Access Control & IDOR / BOLA',
    recommendedTier: 'free',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ OWASP #1 VULNERABILITY: IDOR / BOLA (Authentication != Authorization!)
app.get('/api/v1/invoices/:invoiceId', requireAuth, async (req, res) => {
  // Checks THAT the caller is logged in, but NOT whether they own :invoiceId!
  const invoice = await db.invoices.findUnique({
    where: { id: req.params.invoiceId },
  });
  if (!invoice) return res.status(404).json({ error: 'Not found' });
  res.json(invoice); // Leaks ANY customer's private invoice & address!
});`,
    secureCode: `// ✅ OBJECT-LEVEL AUTHORIZATION (Scoped Query + Uniform 404 Response)
app.get('/api/v1/invoices/:invoiceId', requireAuth, async (req, res) => {
  const caller = req.user!;
  // Scope database query directly by ownerId (or explicit admin role policy)
  const invoice = await db.invoices.findFirst({
    where: caller.role === 'admin'
      ? { id: req.params.invoiceId }
      : { id: req.params.invoiceId, ownerUid: caller.uid },
  });

  if (!invoice) {
    // Return 404 (not 403) so attackers cannot enumerate existing invoice IDs
    return res.status(404).json({ error: 'Invoice not found' });
  }
  res.json(invoice);
});`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی دۆزینەوە و بەستنی کەلێنی IDOR / BOLA لە APIـی بانکیدا',
        kmr: 'تاقیگەها گرتنا کەلێنا IDOR / BOLA د API دا',
        ar: 'مختبر كشف وإغلاق ثغرة IDOR / BOLA في واجهات API',
        en: 'IDOR / BOLA Object-Level Authorization Simulator',
      },
      scenario: {
        ckb: 'تۆ بە هەژماری خۆت (`uid: user_400`) چوویتەتە ژوورەوە و پسوڵەی خۆت بریتییە لە `INV-9001`. تاقیبکەرەوە چی ڕوودەدات کاتێک ژمارەکە دەگۆڕیت بۆ `INV-9002` لە سێ جۆر کۆدی جیاوازدا:',
        kmr: 'تو ب هەژمارا `user_400` د ژوورڤەی. تاقی بکە دەمێ ژمارەیا پسوڵێ دگوهۆڕی بۆ `INV-9002`:',
        ar: 'أنت مسجل الدخول بحساب `user_400` وفاتورتك `INV-9001`. اختبر طلب الفاتورة `INV-9002` في ثلاث حالات:',
        en: 'Logged in as `user_400` (owner of `INV-9001`), simulate requesting `GET /api/v1/invoices/INV-9002` across three backend implementations:',
      },
      options: [
        {
          id: 'idor-open',
          inputPreview: 'GET /api/v1/invoices/INV-9002 (Backend checks requireAuth only)',
          label: {
            ckb: 'تەنها پشکنینی چوونەژوورەوە (requireAuth) بەبێ پشکنینی خاوەندارێتی',
            kmr: 'بتنێ پشکنینا چووناژوور بێ پشکنینا خودانداریێ',
            ar: 'التحقق من تسجيل الدخول فقط دون ملكية المورد',
            en: 'Auth middleware only (no object ownership check)',
          },
          outcome: 'compromised',
          systemResponse: '200 OK [CRITICAL IDOR LEAK] -> Returned user_401 full name, phone, IBAN, and 4,500,000 IQD receipt!',
          analysis: {
            ckb: 'ئەمە کەلێنی ژمارە ١ی جیهانە! هێرشبەر سکریپتێکی ١٠ دێڕی دەنووسێت لە `INV-0001` تا `INV-9999` و تەواوی داتای هەموو کڕیارەکان دادەبەزێنێت.',
            kmr: 'ئەڤە کەلێنا ئێکێ یا OWASP ـە؛ هێرشبەر دشێت ب سکریپتەکێ هەمی پسوڵەیێن خەلکێ دابەزینیت.',
            ar: 'هذه الثغرة رقم 1 عالمياً؛ يمكن للمهاجم كتابة حلقة برمجية لسحب فواتير جميع العملاء خلال دقائق.',
            en: 'Authentication proves WHO you are; Authorization proves WHAT objects you may touch. Missing object ownership allows mass data scraping.',
          },
        },
        {
          id: 'idor-uuid-only',
          inputPreview: 'GET /api/v1/invoices/550e8400-e29b-41d4-a716-446655440000 (UUID without ownership check)',
          label: {
            ckb: 'گۆڕینی ژمارەی ١،٢،٣ بۆ UUID بەڵام هێشتا بێ پشکنینی خاوەندارێتی!',
            kmr: 'بکارئینانا UUID بەلێ بێ پشکنینا خودانداریێ ل سێرڤەری',
            ar: 'استخدام معرف UUID عشوائي دون فحص الملكية في قاعدة البيانات',
            en: 'Switching sequential IDs to UUIDs without ownership checks',
          },
          outcome: 'warning',
          systemResponse: 'WARNING [Security by Obscurity] -> Harder to guess, but if UUID leaks in logs/referrers/webhooks, unauthorized user still gets 200 OK!',
          analysis: {
            ckb: 'بەکارهێنانی UUID باشە بۆ ڕێگری لە خەمڵاندن، بەڵام جێگرەوەی پشکنینی دەسەڵات نییە! UUID لە ئیمێل، لۆگ، و بەستەری هاوبەشدا دزە دەکات.',
            kmr: 'UUID تەخمینکرنێ ب زەحمەت دئێخیت، بەلێ شوینا پشکنینا خودانداریێ ناگریت.',
            ar: 'استخدام UUID يقلل التخمين لكنه لا يغني إطلاقاً عن التحقق من ملكية المورد في الخادم.',
            en: 'UUIDs prevent trivial enumeration, NOT Broken Access Control. Leaked UUIDs in URLs or logs remain accessible to anyone.',
          },
        },
        {
          id: 'idor-scoped',
          inputPreview: 'WHERE id = :invoiceId AND ownerUid = req.user.uid (UUID + Scoped DB Query)',
          label: {
            ckb: 'بەستنەوەی ڕاستەوخۆی پرسیاری داتابەیس بە `ownerUid = req.user.uid`',
            kmr: 'گرێدانا پرسیارا داتابەیسێ ب `ownerUid = req.user.uid`',
            ar: 'تقييد استعلام قاعدة البيانات بـ `ownerUid = req.user.uid`',
            en: 'Tenant-scoped DB query (`AND ownerUid = req.user.uid`)',
          },
          outcome: 'blocked',
          systemResponse: '404 Not Found [BOLA Neutralized] -> Zero cross-tenant leakage and zero ID enumeration.',
          analysis: {
            ckb: 'کاتێک مەرجی `ownerUid` لەناو خودی پرسیاری داتابەیسەکەدایە، مەحاڵە بە هەڵە داتای کەسێکی تر بگەڕێتەوە.',
            kmr: 'دەمێ مەرجێ خودانداریێ د ناڤ پرسیارا داتابەیسێ دا بیت، دزەکرنا داتایێن کەسێن دی مەحاڵ دبیت.',
            ar: 'دمج شرط الملكية في طبقة البيانات يضمن استحالة وصول مستخدم لبيانات مستخدم آخر.',
            en: 'Enforcing tenant/owner scoping directly in the data-access query eliminates IDOR structurally across endpoints.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'لە سڕینەوەی پۆست یان پڕۆژەیەکدا (`DELETE /api/projects/:id`)، کام کۆد بە تەواوی کەلێنی IDOR دادەخات؟',
        kmr: 'د ژێبرنا پڕۆژەیەکێ دا (`DELETE /api/projects/:id`)، کیژان کۆد ڕێگریێ ل IDOR دکەت؟',
        ar: 'عند حذف مشروع (`DELETE /api/projects/:id`)، أي كود يغلق ثغرة IDOR نهائياً؟',
        en: 'In `DELETE /api/projects/:id`, which implementation prevents an attacker from deleting other users’ projects?',
      },
      vulnerableSnippet: `await db.projects.delete({ where: { id: req.params.id } });`,
      choices: [
        {
          id: 'id1',
          code: `if (req.body.ownerUid === req.user.uid) {\n  await db.projects.delete({ where: { id: req.params.id } });\n}`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! هێرشبەر دەتوانێت `req.body.ownerUid` بکات بە هی خۆی لە کاتێکدا `req.params.id` هی قوربانییەکەیە!',
            kmr: 'شاشە! هێرشبەر دێ `ownerUid` یا خۆ دگەل `id` یا کەسەکێ دی هنێریت!',
            ar: 'خطأ خطير! سيرسل المهاجم معرفه في `req.body.ownerUid` مع معرف مشروع الضحية في الرابط!',
            en: 'Broken! An attacker sends their own `ownerUid` in the body alongside the victim’s `req.params.id`.',
          },
        },
        {
          id: 'id2',
          code: `const deleted = await db.projects.deleteMany({\n  where: { id: req.params.id, ownerUid: req.user.uid },\n});\nif (deleted.count === 0) return res.status(404).json({ error: 'Not found' });`,
          isCorrect: true,
          feedback: {
            ckb: 'زۆر نایابە! داتابەیسەکە تەنها کاتێک دەیسڕێتەوە کە هەم `id` و هەم `ownerUid` لەسەر هەمان ڕیز (Row) یەکبگرنەوە.',
            kmr: 'تەمام دروستە! داتابەیس بتنێ فایلێ خودانێ ڕاستەقینە ژێدبەت.',
            ar: 'ممتاز! الحذف مشروط بتطابق معرف المشروع مع معرف المالك الموثق في نفس السجل.',
            en: 'Perfect! Atomic row-level scoping ensures deletion succeeds if and only if the authenticated user owns that exact record.',
          },
        },
        {
          id: 'id3',
          code: `// Hide delete button in React if project.ownerUid !== currentUser.uid`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! هێرشبەر وێبگەڕ بەکارناهێنێت، ڕاستەوخۆ بە `curl -X DELETE` داواکاری دەنێرێت بۆ API.',
            kmr: 'شاشە! هێرشبەر راستەوخۆ داخازیا DELETE ب رێکا curl دهنێریت.',
            ar: 'خطأ! المهاجم يرسل طلب DELETE مباشرة للخادم متجاوزاً واجهة React.',
            en: 'UI hiding provides zero backend protection against direct `curl -X DELETE` API calls.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-05',
      question: {
        ckb: 'جیاوازی نێوان Horizontal Privilege Escalation و Vertical Privilege Escalation لە کەلێنی دەسەڵاتدا چییە؟',
        kmr: 'جوداهییا د ناڤبەرا Horizontal و Vertical Privilege Escalation دا چییە؟',
        ar: 'ما الفرق بين رفع الصلاحيات الأفقي (Horizontal) والعمودي (Vertical)؟',
        en: 'What distinguishes Horizontal Privilege Escalation from Vertical Privilege Escalation?',
      },
      options: [
        { ckb: 'ئاسۆیی (Horizontal) واتە دەستگەیشتن بە داتای بەکارهێنەرێکی تری هاوئاستی خۆت (IDOR)، ستوونی (Vertical) واتە بەدەستهێنانی دەسەڵاتی بەرزتر وەک Admin', kmr: 'ئاسۆیی دەستگەهشتنە ب داتایێن بکارهێنەرەکێ دی، ستوونی گەهشتنە ب ڕۆلێ Admin', ar: 'الأفقي هو الوصول لبيانات مستخدم آخر بنفس المستوى، والعمودي هو الوصول لصلاحيات أعلى مثل المدير Admin', en: 'Horizontal accesses peer users’ resources (IDOR), while Vertical gains higher-tier privileges like Admin' },
        { ckb: 'هەردووکیان پەیوەندییان بە CSSـەوە هەیە', kmr: 'گرێدایی دیزاینێ نە', ar: 'كلاهما يتعلق بتنسيق الصفحة', en: 'Both refer to screen orientation' },
        { ckb: 'ئاسۆیی تەنها لە Linux ڕوودەدات', kmr: 'بتنێ د Linux دا هەیە', ar: 'الأفقي يحدث في Linux فقط', en: 'Horizontal only applies to Linux kernels' },
        { ckb: 'ستوونی هیچ مەترسییەکی نییە', kmr: 'ستوونی بێ مەترسییە', ar: 'العمودي غير خطير', en: 'Vertical escalation is low severity' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'کاتێک بەکارهێنەر A پسوڵەی بەکارهێنەر B دەبینێت ئەوە Horizontal (IDOR/BOLA)ـە؛ کاتێک بەکارهێنەر A فەنکشنێکی `/api/admin/delete-user` بەکاردەهێنێت ئەوە Vertical (BFLA)ـە.',
        kmr: 'دیتنا داتایێن هەڤئاستێ خۆ Horizontal ـە، و بکارئینانا فەنکشنێن ئەدمینی Vertical ـە.',
        ar: 'الوصول لبيانات نظير هو اختراق أفقي (BOLA)، والوصول لوظائف الإدارة هو اختراق عمودي (BFLA).',
        en: 'Horizontal = peer-to-peer data breach (BOLA/IDOR); Vertical = standard user invoking privileged admin functions (BFLA).',
      },
    },
    translations: {
      ckb: {
        title: 'شکانی کۆنترۆڵی دەسەڵات (Broken Access Control & IDOR / BOLA)',
        subtitle: 'مەترسیدارترین کەلێنی جیهان (#1 OWASP) و قازانجبەخشترین بواری Bug Bounty.',
        whyItMatters20x: {
          headline: 'بۆچی دوای ٢٠ جار لێکۆڵینەوە، IDOR/BOLA ژمارە ١ی هەموو جیهانە؟',
          realWorldImpact: 'زۆرێک لە گەورەترین دزەکردنی داتای ملیۆنان بەکارهێنەر لە تۆڕە کۆمەڵایەتییەکان، بانکەکان و تەلەکۆمەکان تەنها بە گۆڕینی یەک ژمارەی ID لەناو داواکارییەکی API ڕوویانداوە!',
          careerValue: 'لە پلاتفۆرمەکانی HackerOne و Bugcrowd، کەلێنەکانی IDOR/BOLA زۆرترین پارەی خەڵاتیان لەسەر دەدرێت ($1,000 تا $25,000+) چونکە هیچ ئامرازێکی ئۆتۆماتیکی ناتوانێت بە تەواوی بیاندۆزێتەوە؛ پێویستی بە مێشکی مرۆڤە!',
          whoNeedsThis: ['تویژەرانی Bug Bounty و Pentesters', 'گەشەپێدەرانی Node, Python, Go, Firebase', 'داڕێژەرانی سیستەمی فرە-بەکارهێنەر (SaaS)'],
        },
        deepConcept:
          'زۆربەی گەشەپێدەران دوو شت تێکەڵ دەکەن:\n• Authentication (ناسینەوە - تۆ کێیت؟): پشکنینی توکن یان کۆکی چوونەژوورەوە.\n• Authorization (دەسەڵاتپێدان - مافی دەستکاریکردنی چیت هەیە؟):\n  1. Object-Level (BOLA / IDOR): ئایا ئەم فایلە، پسوڵەیە، یان نامەیە (`id: 502`) موڵکی هەمان ئەو کەسەیە کە داوای دەکات؟\n  2. Function-Level (BFLA): ئایا ئەم ڕۆڵە (`editor` یان `user`) مافی بانگکردنی ئەم فەنکشنە ئەدمینییەی (`POST /api/admin/approve`) هەیە؟\n\nلە سیستەمی مۆدێرندا، هەرگیز پشت بە پشکنینی دەستی ناو هەر فەنکشنێک بەتەنها مەبەستە؛ بەڵکو دەسەڵات بکە بە بەشێک لە Data Layer (بۆ نموونە Row-Level Security لە PostgreSQL یان یاسای تۆکمەی `request.auth.uid == resource.data.uid` لە Firestore).',
        attackAnatomy: [
          'تویژەر یان هێرشبەر دوو ئەکاونتی یاسایی تاقیکردنەوە (User A و User B) دروست دەکات.',
          'بە توکنی User A هەمان داواکاریەکانی خوێندنەوە، گۆڕین (`PUT/PATCH`) یان سڕینەوەی (`DELETE`) ئایدیەکانی User B دووبارە دەکاتەوە.',
          'بەدوای ئەو شوێنانەدا دەگەڕێت کە گەشەپێدەر لە `GET` پشکنینی داناوە بەڵام لە `PUT` یان `Export PDF` بیری چووە!',
        ],
        defenseBlueprint: [
          'مەالیەتی خاوەندارێتی (`WHERE owner_uid = current_user_uid`) بخە ناو هەموو پرسیارێکی داتابەیسەوە.',
          'یاسای ناوەندیی دەسەڵات (Centralized Policy Engine / RBAC + ABAC) بەکاربهێنە و بنەمای Deny-by-Default پەیڕەو بکە.',
          'ئایدییە گشتییەکان بکە بە UUIDv4/ULID لەگەڵ پشکنینی تەواوی خاوەندارێتی.',
          'تێستی خۆکار (Automated Integration Tests) بنووسە کە دڵنیا دەبێتەوە User A هەرگیز ناتوانێت داتای User B بخوێنێتەوە یان بسڕێتەوە.',
        ],
        socDetectionRule: 'SIEM Rule: ئاگادارکردنەوە و بلۆککردنی کاتی کاتێک یەک Session لە ماوەی ١ خولەکدا زیاتر لە ١٥ وەڵامی `403/404` لەسەر سەرچاوەی جیاواز (`/invoices/:id`) وەردەگرێت (نیشانەی ID Enumeration).',
        commonMistakes: [
          'پشکنینی خاوەندارێتی لە `GET /profile/:id` بەڵام لەبیرکردنی لە `PATCH /profile/:id` یان GraphQL mutations!',
          'وەرگرتنی `organizationId` یان `uid` لە Query/Body بێ بەراوردکردنی لەگەڵ Membershipـی ڕاستەقینەی بەکارهێنەر.',
          'هێشتنەوەی یاسای کراوە لە Firestore یان Supabase (`allow read: if request.auth != null` بێ پشکنینی `resource.data.uid`!).',
        ],
        executiveTakeaway: '`request.auth != null` واتە «هەر کەسێک ئەکاونتێکی خۆڕایی دروست بکات دەتوانێت هەموو داتابەیسەکەت بخوێنێتەوە!» — هەمیشە خاوەندارێتی هەر ڕیزێک بپشکنە.',
      },
      kmr: {
        title: 'شکانا کۆنترۆڵا دەسەڵاتێ (Broken Access Control & IDOR / BOLA)',
        subtitle: 'مەترسیدارترین کەلێنا جیهانێ (#1 OWASP) و گرنگترین بابەتێ پشکنینا API.',
        whyItMatters20x: {
          headline: 'بۆچی IDOR / BOLA د ڕیزبەندا ئێکێ یا مەترسیێن جیهانێ دایە؟',
          realWorldImpact: 'گوهۆڕینا ژمارەیەکا ئایدی د API دا بوویە ئەگەرێ دزەکرنا ملیۆنان هەژمارێن بانکی و کەسی ل جیهانێ.',
          careerValue: 'سکانەرێن ئۆتۆماتیکی نەشێن BOLA ببینن، لەورا د Bug Bounty و کارێ AppSec دا بلندترین بەها هەیە.',
          whoNeedsThis: ['لێکۆلەرێن Bug Bounty', 'گەشەپێدەرێن API و Firebase', 'ئەندازیارێن SaaS'],
        },
        deepConcept:
          'Authentication پشتڕاست دکەت تو کی یی، بەلێ Authorization دیار دکەت کا تو خودانێ وێ داتایێ یی یان نە. دڤێت هەمی پرسیارێن داتابەیسێ ب `ownerUid = req.user.uid` بهێنە سنووردارکرن.',
        attackAnatomy: [
          'دروستکرنا دوو هەژمارێن تاقیکرنێ (A و B) و تاقیکرنا ئایدیێن B ب توکنا A.',
          'تاقیکرنا کردارێن `PUT`, `DELETE` و `Export` کو گەلەک جاران پشکنینا وان دهێتە ژبیرکرن.',
        ],
        defenseBlueprint: [
          'مەرجێ خودانداریێ راستەوخۆ د ناڤ پرسیارا داتابەیسێ و یاسایێن RLS/Firestore دا بنڤیسە.',
          'بۆ هەمی ڕێڕەوان بنەمایێ Deny-by-Default بکاربینە.',
        ],
        socDetectionRule: 'ئاگەهدارکرن دەمێ بکارهێنەرەک ژمارەیەکا زۆر یا `404/403` ل سەر ئایدیێن ل دویڤ ئێک وەردگریت.',
        commonMistakes: ['باوەری ئینان ب UUID ب تنێ بێ پشکنینا خودانداریێ.', 'دانانا `request.auth != null` ب تنێ د Firestore دا.'],
        executiveTakeaway: 'ناسینەوە تێر ناکەت؛ ل سەر هەر داواکاریەکێ خوداندارییا داتایێ بپشکنە.',
      },
      ar: {
        title: 'انكسار التحكم بالوصول (Broken Access Control & IDOR / BOLA)',
        subtitle: 'الثغرة رقم 1 عالمياً في تصنيف OWASP والأعلى مكافأة في برامج صيد الثغرات.',
        whyItMatters20x: {
          headline: 'لماذا تتصدر ثغرات الصلاحيات قائمة المخاطر العالمية باستمرار؟',
          realWorldImpact: 'تغيير رقم معرف بسيط في رابط API تسبب في أكبر تسريبات البيانات المالية والشخصية حول العالم.',
          careerValue: 'تعجز الماسحات الآلية عن اكتشاف ثغرات BOLA، مما يجعل إتقانها مهارة ذهبية لمهندسي الأمن وصائدي الثغرات.',
          whoNeedsThis: ['باحثو Bug Bounty', 'مطورو الواجهات الخلفية وواجهات API', 'مهندسو منصات SaaS'],
        },
        deepConcept:
          'المصادقة تثبت هويتك، بينما التفويض يثبت ملكيتك للمورد وصلاحيتك لتنفيذ الإجراء. يجب فرض ملكية السجل (`ownerUid`) مباشرة في طبقة استعلام قاعدة البيانات (Row-Level Security).',
        attackAnatomy: [
          'إنشاء حسابين واختبار الوصول لمعرفات الحساب الثاني باستخدام جلسة الحساب الأول.',
          'فحص نقاط التعديل والحذف والتصدير التي غالباً ما يُنسى فيها التحقق.',
        ],
        defenseBlueprint: [
          'تضمين شرط الملكية في كل استعلام قاعدة بيانات وسياسات RLS.',
          'اعتماد مبدأ الرفض الافتراضي (Deny-by-Default) واختبارات التكامل الأمنية.',
        ],
        socDetectionRule: 'رصد ارتفاع معدل أخطاء 403/404 المتتالية من نفس الجلسة كمؤشر على تعداد المعرفات.',
        commonMistakes: ['الاعتماد على UUID وحده كبديل عن فحص الملكية.', 'تأمين طلبات القراءة GET ونسيان التحديث PATCH والحذف DELETE.'],
        executiveTakeaway: 'تسجيل الدخول لا يعني الملكية: تحقق من ملكية كل كائن في كل عملية قراءة أو كتابة.',
      },
      en: {
        title: 'OWASP #1: Broken Access Control, IDOR & Object-Level Authorization (BOLA)',
        subtitle: 'Master the #1 most prevalent and highest-impact vulnerability class in modern web & API security.',
        whyItMatters20x: {
          headline: '20x Value Audit: Why BOLA/IDOR Dominates Breaches & Bug Bounties',
          realWorldImpact: 'Countless multi-million-record breaches happen simply because an API verified that a token was valid (Authentication) without verifying that the caller owned object `:id` (Authorization).',
          careerValue: 'Automated scanners fail at object-ownership context—making manual BOLA/BFLA auditing the #1 highest-earning skill on HackerOne and mandatory for every backend engineer.',
          whoNeedsThis: ['Bug Bounty Researchers & Pentesters', 'API & Microservice Engineers', 'Multi-Tenant SaaS Architects'],
        },
        deepConcept:
          'Broken Access Control splits into Horizontal escalation (BOLA/IDOR: User A reading/modifying User B’s records) and Vertical escalation (BFLA: User A invoking Admin endpoints). Bulletproof defense enforces tenant/owner scoping inside the data-access layer (Row-Level Security / scoped ORM repositories) rather than scattered ad-hoc checks.',
        attackAnatomy: [
          'Auditor creates two low-privilege test accounts (Tenant A and Tenant B).',
          'Replays Tenant B resource IDs using Tenant A’s Authorization header across GET, PUT, PATCH, DELETE, and batch export endpoints.',
        ],
        defenseBlueprint: [
          'Scope every database query by authenticated `ownerUid` / `tenantId` at the repository or RLS layer.',
          'Enforce centralized Deny-by-Default RBAC/ABAC policies for administrative functions.',
          'Write automated cross-tenant negative integration tests in CI.',
        ],
        socDetectionRule: 'Alert & rate-limit sessions triggering spikes of 403/404 responses across distinct object IDs (ID enumeration signature).',
        commonMistakes: ['Replacing sequential IDs with UUIDs while skipping server-side ownership checks.', 'Securing `GET /item/:id` while leaving `DELETE` or GraphQL mutations unscoped.'],
        executiveTakeaway: 'Authentication != Authorization: bind every database query to the authenticated principal’s ownership scope.',
      },
    },
  },
  {
    id: 'cyber-06',
    order: 6,
    tierId: 'tier-2',
    domain: 'web-owasp',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    xpReward: 175,
    owaspRef: 'OWASP A05 · SQL, NoSQL & OS Command Injection',
    recommendedTier: 'free',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ FATAL INJECTION TRIO: String Concatenation in SQL, NoSQL & Shell!
// 1. SQL Injection
const rows = await db.query(\`SELECT * FROM users WHERE email = '\${req.body.email}'\`);

// 2. NoSQL Operator Injection (req.body.password = { "$ne": null })
const user = await mongo.collection('users').findOne({ email: req.body.email, password: req.body.password });

// 3. OS Command Injection (req.body.domain = "example.com; cat /etc/passwd")
exec(\`nslookup \${req.body.domain}\`, callback);`,
    secureCode: `// ✅ STRUCTURAL SEPARATION OF CODE AND DATA (Zero Injection Surface)
import { z } from 'zod';
import { execFile } from 'node:child_process';

const InputSchema = z.object({
  email: z.string().email().max(180),
  domain: z.string().regex(/^[a-zA-Z0-9.-]{1,120}$/),
});

const { email, domain } = InputSchema.parse(req.body); // Blocks NoSQL objects {"$ne":...}!

// 1. Parameterized Query ($1 binds strictly as literal data, NEVER SQL syntax)
const rows = await db.query('SELECT id, email FROM users WHERE email = $1', [email]);

// 2. execFile passes arguments as an array WITHOUT spawning a /bin/sh shell!
execFile('nslookup', [domain], { timeout: 3000 }, callback);`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی جیاکردنەوەی کۆد لە داتا (SQL / NoSQL / Shell Injection Visualizer)',
        kmr: 'تاقیگەها جوداکرنا کۆدی ژ داتایێ (Injection Defense)',
        ar: 'مختبر فصل الكود عن البيانات ومنع هجمات الحقن (Injection)',
        en: 'Code-vs-Data Separation & Parameterization Simulator',
      },
      scenario: {
        ckb: 'ببینە بۆچی فلتەرکردنی وشەی وەک `SELECT` یان `\'` شکست دەهێنێت، بەڵام Parameterized Queries و `execFile` بە ڕێژەی ١٠٠٪ ڕێگری لە تێکەڵبوونی فەرمان و داتا دەکەن:',
        kmr: 'ببینە چاوا Parameterized Queries و `execFile` ب ڕێژەیا ١٠٠٪ ڕێگریێ ل دەرزیلێدانا کۆدی دکەن:',
        ar: 'اختبر الفرق بين دمج النصوص وبين الاستعلامات المعلمية (Parameterized Queries) والتحقق الصارم من الأنواع:',
        en: 'Compare how raw string concatenation, MongoDB unvalidated JSON objects, and parameterized/schema-validated queries handle adversarial input:',
      },
      options: [
        {
          id: 'inj-sql-concat',
          inputPreview: "Input email: admin'--   -> SQL: SELECT * FROM users WHERE email = 'admin'--'",
          label: {
            ckb: 'لکاندنی ڕاستەوخۆی دەق لەناو رستەی SQL (String Concatenation)',
            kmr: 'لکاندنا دەقی د ناڤ ڕستەیا SQL دا',
            ar: 'دمج النصوص مباشرة داخل جملة SQL',
            en: 'String interpolation inside SQL query',
          },
          outcome: 'compromised',
          systemResponse: 'BREACH [SQL AST Altered] -> Comment `--` truncated WHERE clause; logged in as admin without password!',
          analysis: {
            ckb: 'کاتێک داتا بە ڕستەی SQLـەوە دەلکێنیت، بزوێنەری داتابەیس نازانێت کام بەشە کۆدی تۆیە و کام بەشە داتای بەکارهێنەرە؛ نیشانەی `\'` سنووری دەقەکە دەشکێنێت و دەبێت بە فەرمانی SQL.',
            kmr: 'دەمێ دەقی ب کۆدێ SQL ڤە گرێددەی، داتابەیس نزانیت کیژان داتایە و کیژان فەرمانە.',
            ar: 'دمج المدخلات كنص يسمح لكسر علامة التنصيص وتحويل بيانات المستخدم إلى أوامر SQL تنفيذية.',
            en: 'String concatenation lets user characters escape data context and rewrite the SQL Abstract Syntax Tree (AST).',
          },
        },
        {
          id: 'inj-nosql-obj',
          inputPreview: 'POST /login {"email":"admin@site.com","password":{"$ne":""}}',
          label: {
            ckb: 'ناردنی ئۆبجێکتی JSON (`{"$ne": ""}`) بۆ MongoDB بێ پشکنینی جۆری String',
            kmr: 'هنارتنا ئۆبجێکتا `{"$ne": ""}` بۆ MongoDB بێ Zod Schema',
            ar: 'إرسال كائن `{"$ne": ""}` إلى MongoDB بدون التحقق من أن المدخل نص String',
            en: 'JSON object `{"$ne": ""}` sent to NoSQL query without Zod type check',
          },
          outcome: 'compromised',
          systemResponse: 'BREACH [NoSQL Operator Injection] -> Query matched where password != "" -> Admin login bypassed!',
          analysis: {
            ckb: 'زۆر کەس وا دەزانن تەنها SQL تووشی Injection دەبێت! لە Express دا `express.json()` ڕێگە دەدات لەبری String ئۆبجێکت بنێردرێت. ئەگەر بە Zod پشکنینی `z.string()` نەکەیت، MongoDB وەک فەرمانی `$ne` (یەکسان نەبێت بە بەتاڵ) جێبەجێی دەکات!',
            kmr: 'ل MongoDB ژی ئەگەر تۆ دڵنیا نەبی کو داتا `string` ـە، ئۆپەرەیتەرێن وەک `$ne` چووناژوورێ دهاڕن.',
            ar: 'قواعد NoSQL معرضة أيضاً لحقن المعاملات مثل `$ne` إذا لم يتم فرض نوع البيانات النصي عبر Zod.',
            en: 'NoSQL databases suffer operator injection when JSON parsers pass nested objects like `{"$ne": ""}` instead of validated strings.',
          },
        },
        {
          id: 'inj-param-zod',
          inputPreview: 'Zod z.string() + Prepared Statement ($1) + execFile("nslookup", [domain])',
          label: {
            ckb: 'پشکنینی تایپ بە Zod + Prepared Statement ($1) + execFile بێ Shell',
            kmr: 'پشکنینا Zod + Prepared Statement ($1) + execFile',
            ar: 'التحقق عبر Zod + الاستعلامات المجهزة ($1) + execFile',
            en: 'Zod schema validation + Prepared Statement ($1) + shell-less execFile',
          },
          outcome: 'blocked',
          systemResponse: 'IMMUNE [AST Pre-Compiled] -> Input treated strictly as inert literal bytes; shell metacharacters `; | &` never interpreted.',
          analysis: {
            ckb: 'لە Prepared Statement دا داتابەیس سەرەتا پەیکەری فەرمانەکە کۆمپایڵ دەکات و دواتر داتاکە دەخاتە ناو خانەی تایبەتەوە؛ بۆیە تەنانەت ئەگەر ١٠٠ نیشانەی `\'` و `DROP TABLE` بنێردرێت، تەنها وەک وشەیەکی سادە سەیر دەکرێت!',
            kmr: 'د Prepared Statement دا پەیکەرێ فەرمانێ بەری هاتنا داتایێ دهێتە جێگیرکرن، لەورا چ هێرشەک کار ناکەت.',
            ar: 'في الاستعلامات المجهزة يُترجم هيكل الاستعلام مسبقاً وتُمرر المدخلات كقيم حرفية بحتة يستحيل تنفيذها ككود.',
            en: 'Prepared statements compile the query plan first and bind parameters separately on the wire—making SQL syntax injection mathematically impossible.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'پێویستە ئەپڵیکەیشنەکەت وێنەیەک بە بەرنامەی `convert` قەبارە بچووک بکاتەوە. کام کۆد ڕێگری تەواو لە OS Command Injection دەکات؟',
        kmr: 'کیژان کۆد دەمێ کارپێکرنا بەرنامەیێ سیستەمی ب تەمامی ڕێگریێ ل OS Command Injection دکەت؟',
        ar: 'أي كود يستدعي أداة النظام بأمان تام دون إمكانية حقن أوامر نظام التشغيل (Command Injection)؟',
        en: 'Which Node.js call safely invokes an external binary without opening an OS Command Injection vulnerability?',
      },
      vulnerableSnippet: `exec(\`convert \${req.body.filename} -resize 200x200 thumb.png\`);`,
      choices: [
        {
          id: 'in1',
          code: `exec(\`convert "\${req.body.filename.replace(';', '')}" -resize 200x200 thumb.png\`);`,
          isCorrect: false,
          feedback: {
            ckb: 'شکست دەهێنێت! هێرشبەر دەتوانێت `$(whoami)` یان `` `id` `` یان `&&` یان `|` لەبری `;` بەکاربهێنێت! فلتەری لیستی ڕەش (Blacklist) هەمیشە دەبەزێنرێت.',
            kmr: 'شاشە! لابردنا `;` ب تنێ تێر ناکەت چونکی `&&` و `|` و `$()` هێشتا کار دکەن.',
            ar: 'يفشل فوراً! القوائم السوداء لا تنفع لأن المهاجم سيستخدم `$()` أو `|` أو `&&` داخل علامات التنصيص.',
            en: 'Fails! Blacklisting `;` leaves `$()`, backticks, `|`, `&&`, and newline command separators wide open inside `/bin/sh`.',
          },
        },
        {
          id: 'in2',
          code: `const safeName = z.string().regex(/^[a-zA-Z0-9_-]+\\.png$/).parse(req.body.filename);\nexecFile('convert', [safeName, '-resize', '200x200', 'thumb.png'], { timeout: 5000 }, cb);`,
          isCorrect: true,
          feedback: {
            ckb: 'پۆڵایینە! هەم ناوی فایلەکە بە Allowlist Regex سنووردار کراوە، هەم `execFile` هیچ شێڵێکی `/bin/sh` ناکاتەوە و ئارگومێنتەکان وەک Array دەداتە سیستەم.',
            kmr: 'زۆر راستە! Allowlist Regex دگەل `execFile` بێ ڤەکرنا Shell هێرشێ ١٠٠٪ رادگریت.',
            ar: 'تحصين مثالي! الجمع بين قائمة بيضاء صارمة واستخدام `execFile` بدون صدفة Shell يمنع حقن الأوامر جذرياً.',
            en: 'Bulletproof! Strict allowlist validation + `execFile` argument vector bypasses `/bin/sh` entirely.',
          },
        },
        {
          id: 'in3',
          code: `exec(\`convert '\${req.body.filename}' -resize 200x200 thumb.png\`);`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! هێرشبەر تەنها یەک نیشانەی `\'` دەنێرێت بۆ داخستنی کوتەیشنەکە و فەرمانی خۆی لەدوایدا دەنووسێت.',
            kmr: 'شاشە! هێرشبەر ب نیشانا `\'` دشێت دەرکەڤیت و فەرمانا خۆ بنڤیسیت.',
            ar: 'خطأ! يكفي إرسال علامة اقتباس مفردة للخروج من النص وتنفيذ أي أمر.',
            en: 'Unsafe! A single quote character in the input breaks out of the shell string immediately.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-06',
      question: {
        ckb: 'تەنانەت کاتێک ORMـێکی مۆدێرن (وەک Prisma یان TypeORM) بەکاردەهێنیت، لە کام حاڵەتدا هێشتا مەترسی SQL Injection دروست دەبێتەوە؟',
        kmr: 'دەمێ تۆ ORM بکاردهینی، د کیژان دۆخ دا مەترسییا SQL Injection دزڤڕیتەڤە؟',
        ar: 'حتى عند استخدام ORM حديث، متى يعود خطر SQL Injection للظهور؟',
        en: 'Even when using a modern ORM (Prisma, Sequelize, TypeORM), how do developers accidentally re-introduce SQL Injection?',
      },
      options: [
        { ckb: 'کاتێک فەنکشنی Raw Query بە لکاندنی دەق وەک `$queryRawUnsafe("... " + sortCol)` بۆ ڕیزکردن (ORDER BY) بەکاردەهێنن', kmr: 'دەمێ Raw Query ب لکاندنا دەقی بکاردهینن', ar: 'عند استخدام استعلامات خام غير معلمية مثل `$queryRawUnsafe` مع دمج النصوص', en: 'By concatenating user strings into raw escape hatches like `$queryRawUnsafe` or dynamic `ORDER BY` clauses' },
        { ckb: 'کاتێک خشتەکە لە ١٠٠٠ ڕیز زیاتر بێت', kmr: 'دەمێ خشتە مەزن بیت', ar: 'عندما يكبر حجم الجدول', en: 'When a table exceeds 1,000 rows' },
        { ckb: 'کاتێک TypeScript بەکاردەهێنن', kmr: 'دەمێ TypeScript بکاردهینن', ar: 'عند تفعيل TypeScript', en: 'When compiling with strict TypeScript' },
        { ckb: 'کاتێک HTTPS چالاک دەکەن', kmr: 'دەمێ HTTPS چالاک دکەن', ar: 'عند تشغيل HTTPS', en: 'When enabling TLS 1.3' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'ناوی ستوون لە `ORDER BY` بە `$1` پارامێتەر ناکرێت، بۆیە گەشەپێدەران دەیکەنە Raw String و تووشی SQLi دەبن! چارەسەر: پشکنینی ناوی ستوونەکە لەناو لیستێکی جێگیر (`const ALLOWED = ["createdAt", "price"] as const`).',
        kmr: 'بکارئینانا Raw String بۆ `ORDER BY` کەلێنا SQLi چێدکەت؛ دڤێت ب تنێ Allowlist بهێتە بکارئینان.',
        ar: 'أسماء الأعمدة الديناميكية في `ORDER BY` يجب التحقق منها حصراً عبر قائمة بيضاء ثابتة وعدم دمجها مباشرة.',
        en: 'Dynamic identifiers (`ORDER BY`, column names) cannot be bound as value parameters, so developers use raw string methods—always map them against a hardcoded `Set` allowlist!',
      },
    },
    translations: {
      ckb: {
        title: 'هێرشەکانی دەرزیلێدان: SQL Injection، NoSQLi و Command Injection',
        subtitle: 'بنەمای زێڕینی ئاسایشی نەرمەکاڵا: جیاکردنەوەی بنەڕەتی «فەرمان» لە «داتا».',
        whyItMatters20x: {
          headline: 'بۆچی یەک کەلێنی Injection دەتوانێت لە ٣٠ چرکەدا تەواوی سێرڤەر و داتابەیس تەسلیمی هێرشبەر بکات؟',
          realWorldImpact: 'یەک کەلێنی SQL یان OS Command Injection کاریگەرییەکەی ١٠٠٪ وێرانکەرە (Critical CVSS 9.8–10.0): خوێندنەوەی تەواوی داتابەیس، سڕینەوەی داتا، یان کارپێکردنی شێڵ لەسەر خودی سێرڤەرەکە (Remote Code Execution).',
          careerValue: 'لە پێداچوونەوەی کۆد (Secure Code Review) و چاوپێکەوتنی ئەندازیاریدا، تێگەیشتن لە SQLi، NoSQL Operator Injection و Shell-less Execution پێوەری یەکەمی هەڵسەنگاندنی کۆدنووسی سەلامەتە.',
          whoNeedsThis: ['هەموو پرۆگرامسازێکی Backend و Full-Stack', 'پشکنەرانی کۆد و SAST Engineers', 'تویژەرانی ئاسایشی وێب'],
        },
        deepConcept:
          'هەموو جۆرەکانی Injection لە جیهاندا (SQLi, NoSQLi, Command Injection, LDAPi, Template Injection, Prompt Injection) یەک ڕەگی هاوبەشیان هەیە: **تێکەڵکردنی داتای بەکارهێنەر لەگەڵ زمانی فەرمانەکان لە یەک ڕستەی دەقیدا!**\n\n• لە SQL دا: چارەسەر هەرگیز فلتەرکردنی وشە نییە، بەڵکو **Parameterized Queries / Prepared Statements**ـە کە داتا و فەرمان لە دوو کەناڵی جیاوازدا دەنێرێت.\n• لە NoSQL (وەک MongoDB): هێرشبەر لەبری دەق، ئۆبجێکتی JSON دەنێرێت وەک `{"$gt": ""}` یان `{"$ne": null}`؛ چارەسەر سەپاندنی جۆری داتایە بە **Zod / TypeBox** پێش ناردنی بۆ داتابەیس.\n• لە فەرمانی سیستەمدا: بانگکردنی `child_process.exec()` شێڵێکی `/bin/sh -c` دەکاتەوە کە نیشانەکانی `; | && $()` جێبەجێ دەکات؛ بەکارهێنانی کتێبخانەی Native یان `execFile()` بێ شێڵ کەلێنەکە لە ڕەگەوە دەردەهێنێت.',
        attackAnatomy: [
          'پشکنینی کێڵگەکانی گەڕان، فلتەر، `sortBy` و فۆڕمەکان بە کارەکتەرە تایبەتەکان یان ئۆبجێکتی JSON.',
          'لە کاتی نەگەڕانەوەی هەڵەی ئاشکرادا، بەکارهێنانی کات (Time-Based Blind Injection) یان Boolean فرقەکان بۆ دەرهێنانی داتا.',
        ],
        defenseBlueprint: [
          '١٠٠٪ی پرسیارەکانی SQL بە Parameterized Queries (`$1, ?`) یان ORMـی پارێزراو بنووسە.',
          'بۆ ستوونی جوڵاوی وەک `ORDER BY` تەنها Allowlistـی جێگیر (`["date", "price"]`) بەکاربهێنە.',
          'هەموو `req.body` و `req.query` بە سکیمای تۆکمەی Zod بپشکنە تا ئۆبجێکتی NoSQL ڕەت بکرێتەوە.',
          'لەبری بانگکردنی فەرمانی شێڵ (`exec`), کتێبخانەی زمانەکە خۆی یان `execFile` بە ئارگومێنتی جیاکراوە بەکاربهێنە و دەسەڵاتی بەکارهێنەری داتابەیس کەم بکەرەوە (ئەپی وێب پێویستی بە مافی `DROP TABLE` یان `FILE` نییە!).',
        ],
        socDetectionRule: 'WAF + DB Audit: گرتنی هەڵەکانی Syntax Error لە داتابەیس، کاتی وەڵامدانەوەی نائاسایی (`pg_sleep`/`WAITFOR`), یان دروستبوونی پرۆسێسی منداڵ (`/bin/sh`, `curl`, `whoami`) لەژێر پرۆسێسی Node/Python.',
        commonMistakes: [
          'پشتبەستن بە `replace("\'", "")` بۆ وەستاندنی SQL/Command Injection.',
          'بەکارهێنانی `$queryRawUnsafe` لە Prisma لەگەڵ Template Literalـی ئاسایی JS (`` `${input}` `` لەبری تاگی سەلامەتی ``Prisma.sql`...` ``!).',
          'بەخشینی دەسەڵاتی Superuser (`postgres` / `sa`) بە ئەپڵیکەیشنی وێب.',
        ],
        executiveTakeaway: 'فلتەرکردنی پیتەکان چارەسەر نییە؛ هەمیشە کەناڵی کۆد و کەناڵی داتا بە Prepared Statements، Zod و `execFile` لە یەکتر داببڕە.',
      },
      kmr: {
        title: 'هێرشێن دەرزیلێدانێ: SQL Injection، NoSQLi و Command Injection',
        subtitle: 'بنەمایێ زێڕین: جوداکرنا بنەڕەتی یا کۆدێ فەرمانان ژ داتایێن بکارهێنەری.',
        whyItMatters20x: {
          headline: 'بۆچی ئێک کەلێنا Injection دشێت تەڤایا سیستەمی بئێخیتە دەستێ هێرشبەری؟',
          realWorldImpact: 'کەلێنێن SQLi و Command Injection مەترسییا هەرە بلند (CVSS 9.8+) هەنە و دگەهنە ئاستێ RCE و دزینا هەمی داتابەیسێ.',
          careerValue: 'پشکنینا کۆدی دژی Injection کارامەییەکا سەرەکییە د هەمی تیمێن AppSec و Backend دا.',
          whoNeedsThis: ['گەشەپێدەرێن Backend', 'پشکنەرێن کۆدی', 'لێکۆلەرێن ئاسایشا وێبێ'],
        },
        deepConcept:
          'هەمی جۆرێن Injection ژ تێکەڵکرنا داتایێ و فەرمانێ د ئێک ڕستە دا پەیدا دبن. Prepared Statements د SQL دا، پشکنینا Zod د NoSQL دا، و `execFile` بێ Shell د سیستەمی دا ڤێ مەترسیێ ژ ڕەهـ ڤە دبرن.',
        attackAnatomy: [
          'هنارتنا کارەکتەرێن تایبەت یان ئۆبجێکتێن JSON (`{"$ne": ""}`) بۆ شکاندنا پەیکەرێ پرسیارێ.',
        ],
        defenseBlueprint: [
          'بتنێ Parameterized Queries بکاربینە.',
          'داتایێن هاتی ب سکیمایێن Zod بپشکنە و Allowlist بۆ `ORDER BY` دابنێ.',
          'ل شوینا `exec` فەنکشنا `execFile` بکاربینە.',
        ],
        socDetectionRule: 'چاڤدێریکرنا شاشیێن Syntax یێن داتابەیسێ و چێبوونا پرۆسێسێن `/bin/sh` ژ لایێ وێب سێرڤەری ڤە.',
        commonMistakes: ['بکارئینانا Blacklist (`replace`) ل شوینا Prepared Statements.', 'پێدانا دەسەڵاتا Superuser یا داتابەیسێ ب ئەپێ وێبێ.'],
        executiveTakeaway: 'چ جار داتایێن بکارهێنەری ب دەقێ فەرمانان ڤە گرێنەدە؛ Prepared Statements و Zod بکاربینە.',
      },
      ar: {
        title: 'هجمات الحقن: SQL Injection، NoSQLi وحقن أوامر النظام (Command Injection)',
        subtitle: 'القاعدة الذهبية لهندسة البرمجيات الآمنة: الفصل المطلق بين الكود والبيانات.',
        whyItMatters20x: {
          headline: 'لماذا تؤدي ثغرة حقن واحدة إلى السيطرة الكاملة على الخادم وقاعدة البيانات؟',
          realWorldImpact: 'تُصنف ثغرات SQLi و Command Injection بدرجة خطورة حرجة (9.8–10.0) لأنها تمنح وصولاً كاملاً للبيانات أو تنفيذاً للأوامر عن بعد (RCE).',
          careerValue: 'القدرة على اكتشاف وإصلاح ثغرات الحقن في SQL و NoSQL و ORMs شرط أساسي لكل مهندس برمجيات وأمن تطبيقات.',
          whoNeedsThis: ['مطورو الخلفية', 'مدققو الكود الأمني', 'باحثو أمن الويب'],
        },
        deepConcept:
          'تنشأ جميع ثغرات الحقن عند دمج مدخلات المستخدم كنص داخل لغة أوامر. الحل الجذري هو الاستعلامات المعلمية (Prepared Statements)، التحقق الصارم من الأنواع عبر Zod لمنع حقن معاملات NoSQL، واستخدام `execFile` بدون صدفة Shell.',
        attackAnatomy: [
          'تزويد مدخلات تكسر سياق البيانات لتُفسر كأوامر SQL أو معاملات MongoDB أو فواصل أوامر Shell.',
        ],
        defenseBlueprint: [
          'استخدام الاستعلامات المجهزة بنسبة 100% واعتماد قوائم بيضاء لأعمدة الترتيب `ORDER BY`.',
          'التحقق من مخطط البيانات بـ Zod لمنع كائنات NoSQL الخبيثة.',
          'تجنب `exec()` واستخدام مكتبات اللغة أو `execFile` مع تقليل صلاحيات مستخدم قاعدة البيانات.',
        ],
        socDetectionRule: 'رصد أخطاء قواعد البيانات غير المعتادة أو ولادة عمليات `/bin/sh` فرعية من خادم الويب.',
        commonMistakes: ['محاولة تنقية المدخلات بقوائم سوداء بدل الاستعلامات المجهزة.', 'استخدام دوال Raw غير المعلمية داخل ORM.'],
        executiveTakeaway: 'لا تدمج مدخلات المستخدم مع سلاسل الأوامر أبداً؛ افصل الكود عن البيانات هيكلياً.',
      },
      en: {
        title: 'OWASP A05: SQL, NoSQL & OS Command Injection Engineering',
        subtitle: 'Eradicate injection flaws through structural separation of executable ASTs and untrusted data.',
        whyItMatters20x: {
          headline: '20x Value Audit: One Injection Flaw Equals Total Database or Server Takeover',
          realWorldImpact: 'SQLi and OS Command Injection routinely score CVSS 9.8–10.0, leading to full database dumps or instant Remote Code Execution (RCE).',
          careerValue: 'Mastering parameterization, NoSQL schema validation, ORM raw-query pitfalls, and shell-free process execution is foundational for AppSec and senior backend roles.',
          whoNeedsThis: ['Backend & Full-Stack Engineers', 'SAST / Secure Code Reviewers', 'Penetration Testers'],
        },
        deepConcept:
          'Every injection class—SQLi, NoSQL operator injection, OS command injection—occurs when untrusted bytes are concatenated into an interpreter string. Blacklist filtering always fails; structural separation via Prepared Statements, strict Zod type schemas, and shell-free `execFile` argument arrays eliminates the vulnerability class completely.',
        attackAnatomy: [
          'Supplying quotes/operators or nested JSON objects (`{"$ne": ""}`) to alter query ASTs or `/bin/sh` command chains.',
        ],
        defenseBlueprint: [
          'Use Parameterized Queries (`$1`, `?`) everywhere and strict hardcoded allowlists for dynamic identifiers (`ORDER BY`).',
          'Validate input types with Zod before passing objects to NoSQL drivers.',
          'Never pass user input to shell-spawning `exec()`; use native APIs or `execFile` with strict allowlists and least-privilege DB roles.',
        ],
        socDetectionRule: 'Alert on SQL syntax error spikes, time-delay queries, and web worker processes spawning `/bin/sh`, `bash`, `curl`, or `powershell`.',
        commonMistakes: ['Blacklisting characters like `;` or `\'` instead of parameterizing.', 'Concatenating variables into ORM raw escape hatches (`$queryRawUnsafe`).'],
        executiveTakeaway: 'Never sanitize by blacklisting—separate code and data structurally with prepared statements, schemas, and shell-less APIs.',
      },
    },
  },
  {
    id: 'cyber-07',
    order: 7,
    tierId: 'tier-2',
    domain: 'web-owasp',
    difficulty: 'intermediate',
    estimatedMinutes: 24,
    xpReward: 170,
    owaspRef: 'OWASP A03/A05 · XSS (Stored, Reflected, DOM) & Strict CSP',
    recommendedTier: 'free',
    codeLanguage: 'tsx',
    vulnerableCode: `// ❌ TWO CLASSIC REACT / DOM XSS TRAPS!
export function UserBioCard({ bioHtml, websiteUrl }: { bioHtml: string; websiteUrl: string }) {
  return (
    <div>
      {/* Trap 1: Unsanitized HTML executes <img src=x onerror="stealAccount()"> */}
      <div dangerouslySetInnerHTML={{ __html: bioHtml }} />
      {/* Trap 2: React does NOT block href="javascript:fetch(...)"! */}
      <a href={websiteUrl}>Visit Website</a>
    </div>
  );
}`,
    secureCode: `// ✅ CONTEXT-AWARE SANITIZATION + URL PROTOCOL ALLOWLIST + STRICT CSP
import DOMPurify from 'dompurify';

function safeHttpUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '#';
  } catch {
    return '#';
  }
}

export function UserBioCard({ bioText, websiteUrl }: { bioText: string; websiteUrl: string }) {
  // Prefer plain React text rendering {bioText}; if rich HTML is required, sanitize strictly:
  const cleanHtml = DOMPurify.sanitize(bioText, { ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'code'] });
  return (
    <div>
      <div dangerouslySetInnerHTML={{ __html: cleanHtml }} />
      <a href={safeHttpUrl(websiteUrl)} rel="noopener noreferrer">Visit Website</a>
    </div>
  );
}`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی ڕێگری لە XSS و دیواری Content-Security-Policy (CSP)',
        kmr: 'تاقیگەها گرتنا XSS و دیوارێ CSP',
        ar: 'مختبر منع ثغرات XSS وهندسة سياسة أمن المحتوى (CSP)',
        en: 'DOM XSS Sink & Content-Security-Policy Simulator',
      },
      scenario: {
        ckb: 'تەنانەت لە ئەپڵیکەیشنی Reactـیشدا XSS ڕوودەدات! سێ دۆخی خوارەوە لەسەر پڕۆفایلی بەکارهێنەر تاقیبکەرەوە:',
        kmr: 'خۆ د React دا ژی XSS چێدبیت! هەر سێ دۆخێن خوارێ تاقی بکە:',
        ar: 'حتى تطبيقات React قد تصاب بـ XSS! اختبر السيناريوهات الثلاثة في صفحة ملف المستخدم:',
        en: 'Even React apps suffer XSS when developers use raw sinks or unvalidated URLs. Test these three scenarios:',
      },
      options: [
        {
          id: 'xss-href-js',
          inputPreview: '<a href={user.websiteUrl}>  where websiteUrl = "javascript:fetch(\'/api/change-email\',...)"',
          label: {
            ckb: 'بەستەری پرۆفایل بە پرۆتۆکۆلی `javascript:` لەناو تاگی `<a href={url}>`',
            kmr: 'بەستەرێ `javascript:` د ناڤ `<a href={url}>` یا React دا',
            ar: 'رابط ببروتوكول `javascript:` داخل وسم `<a href={url}>` في React',
            en: '`javascript:` URI injected into React `<a href={url}>`',
          },
          outcome: 'compromised',
          systemResponse: 'EXECUTED [Stored URI XSS] -> Clicking profile link executed attacker JS inside victim’s authenticated origin!',
          analysis: {
            ckb: 'زۆربەی گەشەپێدەرانی React ئەمە نازانن: React دەقی ناو `{text}` دەپارێزێت، بەڵام کاتێک بەکارهێنەر لەسەر `<a href="javascript:...">` کلیک دەکات، کۆدەکە لەناو هەژماری قوربانییەکەدا جێبەجێ دەبێت! هەمیشە پرۆتۆکۆلی `http:/https:` بپشکنە.',
            kmr: 'React دەقی دپارێزیت، بەلێ `href="javascript:..."` ڕاناگریت! هەردەم پرۆتۆکۆلێ `https:` بپشکنە.',
            ar: 'تحمي React النصوص تلقائياً لكنها لا تمنع روابط `javascript:` في خاصية `href` عند النقر عليها!',
            en: 'React escapes text nodes automatically, NOT `javascript:` URLs in `href`/`src` attributes. Always validate `parsed.protocol` against `https:`/`http:`.',
          },
        },
        {
          id: 'xss-innerhtml',
          inputPreview: 'element.innerHTML = searchQuery  (containing <img src=x onerror=...>) without CSP',
          label: {
            ckb: 'بەکارهێنانی `innerHTML` یان `dangerouslySetInnerHTML` بێ DOMPurify و بێ CSP',
            kmr: 'بکارئینانا `innerHTML` بێ DOMPurify و بێ CSP',
            ar: 'استخدام `innerHTML` بدون مكتبة DOMPurify وبدون ترويسة CSP',
            en: 'Raw `innerHTML` / `dangerouslySetInnerHTML` without DOMPurify or CSP',
          },
          outcome: 'compromised',
          systemResponse: 'EXECUTED [DOM XSS] -> Arbitrary inline event handler ran with full origin privileges!',
          analysis: {
            ckb: 'نابێت هیچ دەقێکی بەکارهێنەر بچێتە ناو `innerHTML` بەبێ پاککردنەوەی توند بە کتێبخانەیەکی ستانداردی وەک DOMPurify.',
            kmr: '`innerHTML` هەر تاگەکا وەک `<img onerror=...>` راستەوخۆ جێبەجێ دکەت.',
            ar: 'حقن نصوص المستخدم في `innerHTML` يسمح بتنفيذ معالجات الأحداث الخبيثة فوراً.',
            en: '`innerHTML` parses and executes inline event handlers like `onerror`/`onload` immediately.',
          },
        },
        {
          id: 'xss-dompurify-csp',
          inputPreview: "React text nodes + https: URL allowlist + CSP: default-src 'self'; script-src 'self' 'nonce-...'; object-src 'none'",
          label: {
            ckb: 'ڕێندەری دەقی سەلامەت + پشکنینی پرۆتۆکۆلی URL + دیواری دووەمی Strict CSP',
            kmr: 'دەقێ پاراستی + پشکنینا URL + هێدەرێ Strict CSP',
            ar: 'ترميز المخرجات + قائمة بيضاء لبروتوكولات الروابط + سياسة CSP صارمة',
            en: 'Safe text rendering + URL protocol allowlist + Strict nonce CSP',
          },
          outcome: 'blocked',
          systemResponse: 'DEFENDED [Defense-in-Depth] -> Malicious markup stripped AND browser CSP blocked inline/unauthorized script execution!',
          analysis: {
            ckb: 'تەنانەت ئەگەر ڕۆژێک لە شوێنێکی ئەپەکەدا کەلێنێکی بچووکیش ڕووبدات، هێدەری `Content-Security-Policy` لەسەر ئاستی وێبگەڕ ڕێگە نادات هیچ سکریپتێکی بێ `nonce` کار بکات یان داتا بنێرێتە سێرڤەری دەرەکی!',
            kmr: 'دیوارێ CSP ل سەر ئاستێ وێبگەڕی ڕێکێ نادەت چ سکریپتێن بیانی کار بکەن.',
            ar: 'توفر سياسة CSP خط دفاع ثانٍ داخل المتصفح يمنع تشغيل أي سكريبت غير مصرح به حتى لو وجدت ثغرة.',
            en: 'Strict CSP provides browser-enforced Defense-in-Depth, blocking inline event handlers and unauthorized external exfiltration endpoints.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'کام فەنکشن بە شێوەیەکی سەلامەت بەستەری ماڵپەڕی بەکارهێنەر دەپشکنێت پێش ئەوەی بخرێتە ناو `<a href={...}>`؟',
        kmr: 'کیژان فەنکشن بەستەرێ بکارهێنەری ب سلامەتی دپشکنیت بەری بچیتە ناڤ `<a href={...}>`؟',
        ar: 'أي دالة تتحقق بأمان من رابط المستخدم قبل وضعه في `<a href={...}>` لمنع XSS؟',
        en: 'Which helper safely validates a user-supplied profile link before rendering it in `<a href={...}>`?',
      },
      vulnerableSnippet: `<a href={userInputUrl}>Portfolio</a>`,
      choices: [
        {
          id: 'xs1',
          code: `const safeUrl = userInputUrl.replace('javascript:', '');`,
          isCorrect: false,
          feedback: {
            ckb: 'ئاسان دەبەزێنرێت! هێرشبەر دەنووسێت `JaVaScRiPt:...` یان `jav&#x09;ascript:...` یان `data:text/html,...` و فلتەرەکە تێدەپەڕێنێت.',
            kmr: 'شاشە! ب پیتێن مەزن و بچویک `JaVaScRiPt:` یان Tab ب ساناهی دهێتە دەربازکرن.',
            ar: 'يسهل تجاوزه عبر تغيير حالة الأحرف `JaVaScRiPt:` أو مسافات التبويب!',
            en: 'Trivially bypassed via mixed case (`JaVaScRiPt:`), control tabs, or `javajavascript:script:`!',
          },
        },
        {
          id: 'xs2',
          code: `function toSafeHref(raw: string) {\n  try {\n    const u = new URL(raw);\n    return ['https:', 'http:'].includes(u.protocol) ? u.toString() : '#';\n  } catch { return '#'; }\n}`,
          isCorrect: true,
          feedback: {
            ckb: 'تەواو پڕۆفیشناڵە! پارسەری ستانداردی `new URL()` بەکارهێنراوە لەگەڵ لیستی سپی (Allowlist) کە تەنها ڕێگە بە `http:` و `https:` دەدات.',
            kmr: 'زۆر باشە! `new URL()` دگەل Allowlist بۆ `http:` و `https:` هەمی پرۆتۆکۆلێن مەترسیدار رادگریت.',
            ar: 'ممتاز! استخدام محلل `new URL` القياسي مع قائمة بيضاء لبروتوكولي `http:` و `https:` يمنع أي مخطط تنفيذي.',
            en: 'Rock solid! Uses the standard WHATWG `URL` parser with an explicit protocol allowlist (`https:` / `http:`).',
          },
        },
        {
          id: 'xs3',
          code: `const safeUrl = encodeURIComponent(userInputUrl); // breaks full https:// links`,
          isCorrect: false,
          feedback: {
            ckb: '`encodeURIComponent` بۆ پارامێتەری ناو Query String باشە، بەڵام ئەگەر لەسەر تەواوی URL بەکاری بهێنیت لینکی یاسایی `https://` تێکدەدات بۆ `https%3A%2F%2F`.',
            kmr: 'ئەڤە بەستەرێن دروست یێن `https://` تێکددەت.',
            ar: 'هذا يفسد الروابط الشرعية بتحويلها إلى مسار نسبي مكسور.',
            en: 'Encoding the entire URL breaks legitimate `https://` navigation; validate the parsed URL scheme instead.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-07',
      question: {
        ckb: 'کام جۆری XSS مەترسیدارترینە چونکە کۆدە زیانبەخشەکە لەناو داتابەیسی سێرڤەر پاشەکەوت دەبێت و بۆ هەموو سەردانکەرێک یان ئەدمینێک خۆکارانە کار دەکات؟',
        kmr: 'کیژان جۆرێ XSS د ناڤ داتابەیسێ دا دهێتە پاشکەفتکرن و ل سەر هەمی سەردانکەران کار دکەت؟',
        ar: 'أي نوع من XSS يُحفظ في قاعدة البيانات ويعمل تلقائياً لدى كل زائر أو مدير يفتح الصفحة؟',
        en: 'Which XSS variant persists inside backend storage and automatically executes in the browser of every visitor or administrator viewing that record?',
      },
      options: [
        { ckb: 'Stored (Persistent) XSS', kmr: 'Stored XSS', ar: 'Stored (Persistent) XSS', en: 'Stored (Persistent) XSS' },
        { ckb: 'Self-XSS لەناو DevTools', kmr: 'Self-XSS', ar: 'Self-XSS', en: 'Self-XSS' },
        { ckb: 'Ping Flood', kmr: 'Ping Flood', ar: 'Ping Flood', en: 'ICMP Ping Flood' },
        { ckb: 'ARP Spoofing', kmr: 'ARP Spoofing', ar: 'ARP Spoofing', en: 'ARP Spoofing' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'Stored XSS لە کۆمێنت، ناو، تیکێتی پاڵپشتی یان بایۆ پاشەکەوت دەبێت؛ هەر کاتێک ئەدمین پەڕەکە بکاتەوە سکریپتەکە بە دەسەڵاتی ئەدمینەکە کار دەکات!',
        kmr: 'Stored XSS د داتابەیسێ دا دمینیت و دەمێ ئەدمین ڤەدکەت ب دەسەڵاتا ئەدمینی کار دکەت.',
        ar: 'يُخزن Stored XSS في الخادم وينفذ تلقائياً في متصفح كل من يعرض المحتوى بما فيهم المشرفون.',
        en: 'Stored XSS persists in the database (comments, support tickets, profiles) and silently compromises every viewer, including privileged admins.',
      },
    },
    translations: {
      ckb: {
        title: 'کەلێنی XSS (Stored, Reflected, DOM) و دیواری پۆڵایینی CSP',
        subtitle: 'چۆن وێبگەڕ و فرۆنتئێندی React/Web دەپارێزیت لە جێبەجێبوونی سکریپتی بێگانە؟',
        whyItMatters20x: {
          headline: 'بۆچی وێڕای هەبوونی React و Vue، هێشتا XSS هەزاران هەژمار لە جیهاندا داگیر دەکات؟',
          realWorldImpact: 'کاتێک XSS ڕوودەدات، هێرشبەر دەتوانێت بە ناوی قوربانییەکەوە هەموو داواکارییەکی API بنێرێت: ئیمێل بگۆڕێت، پارە بگوازێتەوە، کلیلی API دروست بکات، یان تەنانەت ئەدمینی سیستمەکە بکاتە قوربانی (Blind Stored XSS لە پانێڵی ئەدمیندا)!',
          careerValue: 'شارەزابوون لە DOM Sinks، پاککردنەوەی Markdown/SVG، و داڕشتنی `Content-Security-Policy` (CSP) بێ شکاندنی ماڵپەڕەکە، کارامەییەکی دەگمەنە کە لە هەموو کۆمپانیایەکی گەورەی وێب داواکراوە.',
          whoNeedsThis: ['گەشەپێدەرانی React, Next.js, Vue و Full-Stack', 'پشکنەرانی ئاسایشی وێب', 'تویژەرانی Bug Bounty'],
        },
        deepConcept:
          'سێ جۆری سەرەکی Cross-Site Scripting (XSS) هەیە:\n1. Stored XSS: سکریپتەکە لە داتابەیس خەزن دەبێت (کۆمێنت، ناوی پڕۆفایل، فایلی `.svg`ـی بارکراو!).\n2. Reflected XSS: لە لینکێکەوە دێت و سێرڤەر یەکسەر لە پەڕەکەدا دەینیشانێتەوە.\n3. DOM-based XSS: هەر لەناو JavaScriptـی وێبگەڕدا داتای `location.search` یان `postMessage` دەخرێتە ناو Sinkـێکی مەترسیدار وەک `innerHTML`, `eval`, `document.write`.\n\nچینی دووەمی بەرگری بریتییە لە **Content-Security-Policy (CSP)**: تەنانەت ئەگەر سکریپتێک دزەش بکات، CSP بە وێبگەڕ دەڵێت: «هیچ سکریپتێکی ناوخۆیی (`inline`) یان دەرەکی کارپێمەکە مەگەر مۆری نهێنی (`nonce`)ـی ئەم داواکارییەی پێوە بێت، و مەهێڵە داتا بنێرێت بۆ دۆمەینی نەناسراو (`connect-src`)».',
        attackAnatomy: [
          'دۆزینەوەی شوێنێک کە HTML، Markdown، فایلی وێنەی `.svg`، یان بەستەری دینامیکی (`href`) وەردەگرێت.',
          'ناردنی Payloadـی بێ تاگی `<script>` وەک `<img src=x onerror=...>` یان فایلی SVG کە جاڤاسکریپتی تێدایە.',
          'بەکارهێنانی دانیشتنی چالاکی قوربانییەکە بۆ ئەنجامدانی کرداری هەستیار لە پشتەوە.',
        ],
        defenseBlueprint: [
          'هەرگیز `innerHTML` یان `dangerouslySetInnerHTML` بەکارمەهێنە مەگەر داتاکە بە `DOMPurify.sanitize()` تێپەڕیبێت.',
          'هەموو بەستەرێکی بەکارهێنەر (`href`, `src`) بپشکنە تا تەنها `https:` و `http:` ڕێگەپێدراو بن (ڕێگری لە `javascript:` و `data:`).',
          'فایلی بارکراوی بەکارهێنەر (بەتایبەت SVG/HTML) لەسەر دۆمەینێکی جیاوازی بێ کۆکی (CDN sandbox domain) لەگەڵ `Content-Disposition: attachment` دابین بکە.',
          'هێدەری `Content-Security-Policy` لەگەڵ `object-src \'none\'; base-uri \'self\'; frame-ancestors \'none\'` چالاک بکە.',
        ],
        socDetectionRule: 'چالاککردنی `report-to` لەناو هێدەری CSP تا وێبگەڕەکان ڕاستەوخۆ هەر هەوڵێکی بلۆککراوی XSS بنێرن بۆ SIEMـی کۆمپانیاکەت!',
        commonMistakes: [
          'دانانی `unsafe-inline` و `unsafe-eval` لەناو `script-src`ـی CSP کە دیوارەکە بە تەواوی بێسوود دەکات!',
          'ڕێگەدان بە بارکردنی وێنەی `.svg` لەسەر هەمان دۆمەینی سەرەکی ئەپەکە (فایلی SVG دەتوانێت تاگی `<script>` هەڵبگرێت!).',
          'بەکارهێنانی کتێبخانەی Markdown بە ئاڵای `allowDangerousHtml: true` بێ DOMPurify.',
        ],
        executiveTakeaway: 'تەنانەت لە Reactـیشدا ئاگاداری `href="javascript:..."`، فایلی SVG و `dangerouslySetInnerHTML` بە، و دیواری Strict CSP لەسەر وێبگەڕ دابنێ.',
      },
      kmr: {
        title: 'کەلێنا XSS (Stored, Reflected, DOM) و دیوارێ پۆڵایینێ CSP',
        subtitle: 'پاراستنا وێبگەڕی و ئەپێن React ژ جێبەجێبوونا سکریپتێن زیانبەخش.',
        whyItMatters20x: {
          headline: 'بۆچی XSS هێشتا ئێکە ژ بەربەلاڤترین کەلێنێن وێبێ ل جیهانێ؟',
          realWorldImpact: 'XSS ڕێکێ ددەتە هێرشبەری ب ناڤێ قوربانی یان ئەدمینی هەمی کردارێن هەستیار د ناڤ ئەپی دا ئەنجام بدەت.',
          careerValue: 'شارەزایی د DOM Sinks و دانانا هێدەرێ Strict CSP دا کارامەییەکا زۆر گرنگە بۆ گەشەپێدەر و لێکۆلەرێن ئاسایشێ.',
          whoNeedsThis: ['گەشەپێدەرێن Frontend و Full-Stack', 'پشکنەرێن ئاسایشا وێبێ', 'لێکۆلەرێن Bug Bounty'],
        },
        deepConcept:
          'XSS ب سێ شێوەیان (Stored, Reflected, DOM) چێدبیت. د React دا دڤێت ئاگەهداری `dangerouslySetInnerHTML`، فایلێن `.svg` و بەستەرێن `javascript:` بی، و دیوارێ CSP ل سەر وێبگەڕی چالاک بکەی.',
        attackAnatomy: [
          'دیتنا جهێن کو HTML، Markdown، SVG یان بەستەرێن `href` وەردگرن و جێبەجێکرنا کۆدێ JavaScript د هەژمارا قوربانی دا.',
        ],
        defenseBlueprint: [
          'DOMPurify بۆ پاککرنا HTML بکاربینە و پرۆتۆکۆلێن URL ب `https:` سنووردار بکە.',
          'هێدەرێ `Content-Security-Policy` بێ `unsafe-inline` چالاک بکە.',
        ],
        socDetectionRule: 'بکارئینانا `report-to` یا CSP بۆ وەرگرتنا ئاگەهداریێن ڕاستەوخۆ دەمێ سکریپتەک دهێتە بلۆککرن.',
        commonMistakes: ['هێلانا `unsafe-inline` د CSP دا.', 'بارکرنا فایلێن `.svg` ل سەر هەمان دۆمەینێ سەرەکی.'],
        executiveTakeaway: 'دەرچوونان پاک بکە، پرۆتۆکۆلێن بەستەران بپشکنە و وێبگەڕی ب Strict CSP قایم بکە.',
      },
      ar: {
        title: 'ثغرات XSS (Stored, Reflected, DOM) وبناء جدار CSP الصارم',
        subtitle: 'حماية المتصفح وتطبيقات React الحديثة من حقن وتنفيذ السكريبتات الخبيثة.',
        whyItMatters20x: {
          headline: 'لماذا لا تزال ثغرات XSS تخترق التطبيقات الحديثة رغم أطر العمل مثل React؟',
          realWorldImpact: 'تسمح XSS بتنفيذ إجراءات كاملة نيابة عن الضحية أو السيطرة على لوحة الإدارة عند فتح محتوى ملغوم.',
          careerValue: 'إتقان تنظيف HTML/SVG وبناء سياسة Content-Security-Policy فعالة مهارة نادرة ومطلوبة بشدة.',
          whoNeedsThis: ['مطورو الواجهات الأمامية والمتكاملة', 'مختبرو أمن الويب', 'باحثو الثغرات'],
        },
        deepConcept:
          'تنقسم XSS إلى مخزنة ومنعكسة ومعتمدة على DOM. حتى في React تظل المصارف مثل `dangerouslySetInnerHTML` وروابط `javascript:` وملفات `.svg` خطيرة، ويعمل جدار CSP كخط دفاع ثانٍ داخل المتصفح.',
        attackAnatomy: [
          'استغلال حقول Markdown أو روابط الملف الشخصي أو رفع ملفات SVG لتنفيذ كود ضمن نطاق الضحية.',
        ],
        defenseBlueprint: [
          'تجنب حقن HTML الخام أو طهّره بمكتبة DOMPurify، وتحقق من بروتوكول الروابط (`https:`).',
          'فعّل ترويسة CSP صارمة تعتمد على `nonce` وتجنب `unsafe-inline`.',
        ],
        socDetectionRule: 'تفعيل تقارير انتهاكات CSP (`report-to`) لرصد محاولات حقن السكريبت لحظياً.',
        commonMistakes: ['إضافة `unsafe-inline` في CSP مما يبطل حمايتها.', 'استضافة ملفات SVG المرفوعة على نفس نطاق التطبيق.'],
        executiveTakeaway: 'تحقق من بروتوكولات الروابط، طهّر أي HTML غني بـ DOMPurify، وفعّل سياسة CSP صارمة.',
      },
      en: {
        title: 'Cross-Site Scripting (Stored, Reflected, DOM XSS) & Strict CSP Engineering',
        subtitle: 'Close modern React/DOM XSS sinks, SVG traps, and enforce browser-level Content-Security-Policy.',
        whyItMatters20x: {
          headline: '20x Value Audit: Why Modern Frameworks Alone Do Not Eliminate XSS',
          realWorldImpact: 'An XSS payload runs inside the victim’s origin—letting attackers invoke any authenticated API, hijack admin panels via Blind Stored XSS, or exfiltrate sensitive workspace data.',
          careerValue: 'Knowing modern XSS sinks (`javascript:` URIs, Markdown renderers, `.svg` uploads, `postMessage`) and shipping unbroken nonce-based CSPs sets top AppSec engineers apart.',
          whoNeedsThis: ['React / Frontend & Full-Stack Engineers', 'Web Security Auditors', 'Bug Bounty Hunters'],
        },
        deepConcept:
          'XSS spans Stored, Reflected, and DOM-based vectors. While React escapes JSX text children, sinks like `dangerouslySetInnerHTML`, `<a href={url}>` (`javascript:`), unvalidated `window.postMessage`, and same-origin `.svg` uploads remain prime vectors. Pairing strict output encoding/DOMPurify with a nonce-based `Content-Security-Policy` achieves true Defense-in-Depth.',
        attackAnatomy: [
          'Injecting `javascript:` schemes into profile links, malicious event handlers into HTML/Markdown previews, or `<script>` inside uploaded `.svg` avatars.',
        ],
        defenseBlueprint: [
          'Prefer plain JSX text bindings; sanitize unavoidable HTML strictly with `DOMPurify`.',
          'Allowlist URL schemes (`https:`, `http:`) via the standard `URL` parser before rendering `href`/`src`.',
          'Serve user uploads from an isolated sandbox domain and enforce a strict `Content-Security-Policy` (`object-src \'none\'; base-uri \'self\'`).',
        ],
        socDetectionRule: 'Collect browser CSP violation reports (`report-to`) into your SIEM to detect blocked XSS payloads in real time.',
        commonMistakes: ['Including `unsafe-inline` in `script-src`, which defeats CSP XSS protection.', 'Serving user-uploaded `.svg` files inline on the main application origin.'],
        executiveTakeaway: 'Guard DOM sinks and URL protocols at the code layer, and back them up with a strict browser CSP.',
      },
    },
  },
  {
    id: 'cyber-08',
    order: 8,
    tierId: 'tier-2',
    domain: 'web-owasp',
    difficulty: 'intermediate',
    estimatedMinutes: 23,
    xpReward: 165,
    owaspRef: 'OWASP A01/A02 · CSRF, SameSite & Fatal CORS Misconfigurations',
    recommendedTier: 'free',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ FATAL CORS MISCONFIGURATION: Reflecting arbitrary Origin with Credentials!
app.use((req, res, next) => {
  // Worse than '*'! Reflects evil-site.com AND allows cookies to be sent!
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  next();
});`,
    secureCode: `// ✅ STRICT ORIGIN ALLOWLIST + CSRF ORIGIN/TOKEN VERIFICATION
const TRUSTED_ORIGINS = new Set(['https://app.karejan.com', 'https://karejan.com']);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && TRUSTED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }
  next();
});

// State-changing endpoints enforce SameSite=Lax/Strict + Origin/CSRF header check
export function verifyCsrfOrigin(req: Request, res: Response, next: NextFunction) {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    if (!origin || !TRUSTED_ORIGINS.has(origin)) {
      return res.status(403).json({ error: 'Cross-origin state mutation blocked' });
    }
  }
  next();
}`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی هێرشەکانی نێوان دۆمەینەکان (CORS & CSRF Cross-Origin Simulator)',
        kmr: 'تاقیگەها هێرشێن CORS و CSRF د ناڤبەرا دۆمەینان دا',
        ar: 'مختبر محاكاة أخطاء CORS وهجمات تزوير الطلبات CSRF',
        en: 'Cross-Origin CORS & CSRF Attack/Defense Simulator',
      },
      scenario: {
        ckb: 'قوربانییەک لە تابی یەکەم چووەتە ناو بانکەکەی، و لە تابی دووەم ماڵپەڕی `https://free-prize-evil.com` دەکاتەوە. بزانە لە کام ڕێکخستندا ماڵپەڕە ساختەکە دەتوانێت داتای بانکەکەی بخوێنێتەوە یان پارە بگوازێتەوە!',
        kmr: 'قوربانی د تابەکی دا د ناڤ بانکێ دایە و د تابێ دی دا مالپەڕەکێ دەرەکی ڤەدکەت. ببینە کیژان ڕێکخستن مەترسیدارە:',
        ar: 'المستخدم مسجل الدخول في موقعه المصرفي ويزور موقعاً خارجياً في تبويب آخر. اختبر الإعدادات الثلاثة:',
        en: 'A logged-in user visits `https://evil-promo.example` in another tab. Test how three backend CORS/CSRF setups behave:',
      },
      options: [
        {
          id: 'cors-reflect',
          inputPreview: 'Allow-Origin: req.headers.origin + Allow-Credentials: true',
          label: {
            ckb: 'گەڕاندنەوەی هەر `req.headers.origin`ـێک لەگەڵ `Allow-Credentials: true`',
            kmr: 'زڤڕاندنا `req.headers.origin` دگەل `Allow-Credentials: true`',
            ar: 'عكس `req.headers.origin` تلقائياً مع تفعيل `Allow-Credentials: true`',
            en: 'Reflecting `req.headers.origin` with `Allow-Credentials: true`',
          },
          outcome: 'compromised',
          systemResponse: 'CRITICAL BREACH [Two-Way Cross-Origin Read] -> evil-promo.example fetched `/api/me/api-keys` with cookies and read the full JSON response!',
          analysis: {
            ckb: 'ئەمە لە CSRFـیش مەترسیدارترە! Same-Origin Policyـی وێبگەڕ بە تەواوی دەکوژێت و ڕێگە بە هەموو ماڵپەڕێکی ئینتەرنێت دەدات بە کۆکی بەکارهێنەرەکەوە تەواوی داتای تایبەتی بخوێنێتەوە!',
            kmr: 'ئەڤە یاسایا Same-Origin Policy یا وێبگەڕی ژناڤ دبەت و دهێلیت هەر مالپەڕەک داتایێن تایبەت بخوینیت!',
            ar: 'هذا أخطر أخطاء CORS على الإطلاق لأنه يلغي حماية المتصفح ويسمح لأي موقع خارجي بقراءة بيانات المستخدم الخاصة.',
            en: 'Reflecting arbitrary origins with credentials disables the browser’s Same-Origin Policy, letting any website read authenticated API responses.',
          },
        },
        {
          id: 'csrf-samesite-none',
          inputPreview: 'Form POST from evil.example -> Cookie has SameSite=None; Secure (No CSRF Token)',
          label: {
            ckb: 'کۆکی `SameSite=None` بێ پشکنینی CSRF Token یان هێدەری Origin',
            kmr: 'کۆکی `SameSite=None` بێ پشکنینا CSRF Token یان Origin',
            ar: 'كوكي `SameSite=None` بدون رمز CSRF أو التحقق من Origin',
            en: '`SameSite=None` session cookie without CSRF token / Origin check',
          },
          outcome: 'compromised',
          systemResponse: 'BREACH [CSRF State Mutation] -> Hidden auto-submitting form changed victim account email silently!',
          analysis: {
            ckb: 'کاتێک `SameSite=None` بێت، وێبگەڕ کۆکییەکە لەگەڵ هەموو فۆڕمێکی نێردراو لە ماڵپەڕە دەرەکییەکانیشدا دەنێرێت (Cross-Site Request Forgery).',
            kmr: 'دەمێ `SameSite=None` بیت و CSRF Token نەبیت، فۆڕمێن دەرەکی دشێن کرداران ب ناڤێ بکارهێنەری بکەن.',
            ar: 'مع `SameSite=None` يرفق المتصفح الكوكي مع الطلبات العابرة للمواقع، مما ينجح هجوم CSRF عند غياب الرمز المضاد.',
            en: 'With `SameSite=None` and no CSRF token or `Origin` verification, cross-site HTML forms execute authenticated state mutations.',
          },
        },
        {
          id: 'cors-allowlist-csrf',
          inputPreview: 'Exact Set() Origin Allowlist + SameSite=Lax + Origin/CSRF Token check on POST/PUT/DELETE',
          label: {
            ckb: 'لیستی سپی وردی دۆمەینەکان (`Set`) + `SameSite=Lax` + پشکنینی Origin/CSRF',
            kmr: 'لیستا سپی یا دۆمەینان (`Set`) + `SameSite=Lax` + پشکنینا Origin/CSRF',
            ar: 'قائمة بيضاء دقيقة للنطاقات + `SameSite=Lax` + فحص Origin ورمز CSRF',
            en: 'Exact Origin `Set` allowlist + `SameSite=Lax` + CSRF/Origin enforcement',
          },
          outcome: 'blocked',
          systemResponse: 'BLOCKED [SOP Intact] -> Untrusted cross-origin read denied by browser; forged POST rejected with 403.',
          analysis: {
            ckb: 'بەکارهێنانی بەراوردی ورد (`Set.has(origin)`) ڕێگری دەکات لە فێڵی Regex (وەک `karejan.com.evil.com`) و پشکنینی CSRF/Origin هەموو داواکارییەکی ساختە پوچەڵ دەکاتەوە.',
            kmr: 'بەراوردکرنا تەمام ب `Set.has(origin)` ڕێگریێ ل فێلێن دۆمەینێن ساختە و CSRF دکەت.',
            ar: 'المطابقة التامة عبر `Set` تمنع خداع التعابير النمطية وتحافظ على عزل المتصفح بالكامل.',
            en: 'Exact `Set` matching avoids regex bypasses (`trusted.com.evil.com`), while `SameSite=Lax` + Origin/CSRF checks block cross-site mutations.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'زۆر گەشەپێدەر هەڵەی Regex دەکەن لە پشکنینی CORS Origin! کام مەرج بە شێوەیەکی بێ کەلێن تەنها ڕێگە بە `https://karejan.com` دەدات؟',
        kmr: 'کیژان کۆد بێ شاشییا Regex بتنێ ڕێکێ ب `https://karejan.com` ددەت؟',
        ar: 'أي شرط يتحقق من `Origin` بدقة دون ثغرات تجاوز التعابير النمطية (Regex Bypass)؟',
        en: 'Which CORS origin check cannot be bypassed by domains like `https://karejan.com.attacker.net` or `https://evil-karejan.com`?',
      },
      vulnerableSnippet: `if (req.headers.origin?.includes('karejan.com')) { allowCors(); }`,
      choices: [
        {
          id: 'co1',
          code: `if (/karejan\\.com$/.test(req.headers.origin || '')) { allowCors(); }`,
          isCorrect: false,
          feedback: {
            ckb: 'ئاسان دەبەزێنرێت! دۆمەینی `https://evil-karejan.com` بە `karejan.com` کۆتایی دێت و مەرجەکە تێدەپەڕێنێت!',
            kmr: 'شاشە! دۆمەینا `https://evil-karejan.com` ژی ب `karejan.com` ب دوماهی دهێت!',
            ar: 'خطأ مشهور! النطاق `https://evil-karejan.com` ينتهي بـ `karejan.com` ويتجاوز الفحص فوراً!',
            en: 'Classic bug-bounty bypass! `https://evil-karejan.com` matches `/karejan\\.com$/` because the start wasn’t anchored!',
          },
        },
        {
          id: 'co2',
          code: `const ALLOWED = new Set(['https://karejan.com', 'https://app.karejan.com']);\nif (req.headers.origin && ALLOWED.has(req.headers.origin)) { allowCors(); }`,
          isCorrect: true,
          feedback: {
            ckb: '١٠٠٪ دروستە! هیچ Regexـێکی ئاڵۆز بەکارمەهێنە؛ بەراوردی پیت-بە-پیت لەناو `Set` هیچ ڕێگایەکی فێڵکردن ناهێڵێتەوە.',
            kmr: 'راستە! بەراوردکرنا تەمام د ناڤ `Set` دا چ ڕێکێن فێلکرنێ ناهێلیت.',
            ar: 'صحيح تماماً! المطابقة الحرفية التامة عبر `Set` تغلق جميع ثغرات التجاوز في النطاقات.',
            en: '100% secure! Exact string membership in a `Set` eliminates every prefix/suffix/unanchored-dot regex bypass.',
          },
        },
        {
          id: 'co3',
          code: `if (req.headers.origin === 'null' || req.headers.origin?.startsWith('https://karejan.com')) { allowCors(); }`,
          isCorrect: false,
          feedback: {
            ckb: 'دوو هەڵەی کوشندە! یەکەم: `startsWith` بە `https://karejan.com.evil.com` دەبەزێنرێت؛ دووەم: ڕێگەدان بە `Origin: null` لە ڕێگەی `<iframe sandbox>`ـەوە لە هەر ماڵپەڕێکەوە دروست دەکرێت!',
            kmr: 'شاشە! هەم `startsWith` دهێتە دەربازکرن، هەم `Origin: null` ب ساناهی ب iframe دهێتە چێکرن!',
            ar: 'خطآن قاتلان! `startsWith` يُتجاوز عبر `karejan.com.evil.com`، وقيمة `null` يمكن توليدها بـ iframe معزول!',
            en: 'Double vulnerability! `startsWith` matches `https://karejan.com.evil.com`, and `Origin: null` is trivially forged via sandboxed iframes!',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-08',
      question: {
        ckb: 'بۆچی ڕێگەدان بە `Access-Control-Allow-Origin: null` لەگەڵ `Access-Control-Allow-Credentials: true` کەلێنێکی مەترسیدارە؟',
        kmr: 'بۆچی ڕێپێدانا `Access-Control-Allow-Origin: null` مەترسییەکا مەزنە؟',
        ar: 'لماذا يُعد السماح بالقيمة `Access-Control-Allow-Origin: null` مع الكوكيز ثغرة خطيرة؟',
        en: 'Why is whitelisting `Access-Control-Allow-Origin: null` with `Access-Control-Allow-Credentials: true` a severe vulnerability?',
      },
      options: [
        { ckb: 'چونکە هێرشبەر دەتوانێت لە ماڵپەڕی خۆیدا `<iframe sandbox="allow-scripts">` بەکاربهێنێت کە وێبگەڕ ناچار دەکات `Origin: null` بنێرێت!', kmr: 'هێرشبەر دشێت ب `<iframe sandbox>` داخازیا `Origin: null` چێبکەت', ar: 'لأن أي موقع خبيث يمكنه إنشاء طلب بترويسة `Origin: null` عبر `<iframe sandbox="allow-scripts">`', en: 'Any attacker webpage can trigger authenticated requests with `Origin: null` using a sandboxed `<iframe sandbox="allow-scripts">`' },
        { ckb: 'چونکە سێرڤەرەکە دادەخرێت', kmr: 'سێرڤەری دگریت', ar: 'لأنه يوقف الخادم عن العمل', en: 'It crashes the Node.js event loop' },
        { ckb: 'چونکە فۆنتەکان تێکدەدات', kmr: 'فۆنتان تێکددەت', ar: 'لأنه يمنع تحميل الخطوط', en: 'It blocks web fonts from loading' },
        { ckb: 'هیچ مەترسییەکی نییە', kmr: 'بێ مەترسییە', ar: 'ليس خطيراً', en: 'It is completely harmless' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'زۆر کەس وا دەزانن `null` تەنها بۆ فایلی ناوخۆییە، بەڵام هەر ماڵپەڕێک لە ئینتەرنێت دەتوانێت بە `<iframe sandbox="allow-scripts">` داواکاری بە `Origin: null` بنێرێت و وەڵامەکە بخوێنێتەوە!',
        kmr: 'هەر مالپەڕەک دشێت ب رێکا sandboxed iframe هێدەرێ `Origin: null` دروست بکەت.',
        ar: 'الإطارات المعزولة `sandboxed iframes` ترسل `Origin: null`، مما يمكّن المهاجم من قراءة الاستجابة الموثقة.',
        en: 'Sandboxed iframes emit `Origin: null`, turning a whitelisted `null` origin into a universal CORS credential bypass.',
      },
    },
    translations: {
      ckb: {
        title: 'ساختەکاری داواکاری و هەڵە کوشندەکانی CORS (CSRF & CORS Security)',
        subtitle: 'تێگەیشتنی قووڵ لە یاسای Same-Origin Policyـی وێبگەڕ و چۆن گەشەپێدەران بە هەڵە دەیکوژن.',
        whyItMatters20x: {
          headline: 'بۆچی یەک پێوەکراوی هەڵەی `cors({ origin: true, credentials: true })` تەواوی ئاسایشی ئەپەکەت هەڵدەوەشێنێتەوە؟',
          realWorldImpact: 'کاتێک گەشەپێدەرێک لە کاتی کارکردندا تووشی هەڵەی سووری CORS دەبێت لە کۆنسۆڵ و بە هەڕەمەکی هەموو دۆمەینێک قبوڵ دەکات، بە دەستی خۆی دەرگا دەکاتەوە تا هەر ماڵپەڕێکی تری سەر ئینتەرنێت نامە و داتای بەکارهێنەرەکانی بخوێنێتەوە!',
          careerValue: 'لە Bug Bounty دا، هەڵەی Regex لە CORS (`startsWith`, `endsWith`, `Origin: null`) یەکێکە لە خێراترین کەلێنەکان بۆ دۆزینەوە و سەلماندن، و لە ئەندازیاریدا زۆر گرنگە بۆ پەیوەستکردنی سەلامەتی Frontend و API.',
          whoNeedsThis: ['گەشەپێدەرانی Frontend و Backend (SPA + API)', 'پشکنەرانی ئاسایشی وێب', 'تویژەرانی Bug Bounty'],
        },
        deepConcept:
          'وێبگەڕەکان بە سروشتی خۆیان یاسایەکی زۆر بەهێزیان هەیە بە ناوی **Same-Origin Policy (SOP)**: ماڵپەڕی `evil.com` ناتوانێت وەڵامی داواکارییەکانی `bank.com` بخوێنێتەوە.\n\nدوو ڕێگا هەیە کە ئەم سنوورە دەبەزێنرێت:\n1. **CSRF (Cross-Site Request Forgery)**: ماڵپەڕی `evil.com` ناتوانێت وەڵامەکە *بخوێنێتەوە*، بەڵام فۆڕمێک یان داواکارییەکی کوێرانەی `POST` دەنێرێت بۆ `bank.com/transfer` و وێبگەڕیش خۆکارانە کۆکییەکەی لەگەڵ دەنێرێت! (چارەسەر: کۆکی `SameSite=Lax/Strict` + پشکنینی هێدەری `Origin` + توکنی Anti-CSRF یان JSON Content-Type کە پێویستی بە Preflight هەیە).\n2. **CORS Misconfiguration**: گەشەپێدەر خۆی بە هێدەری `Access-Control-Allow-Origin` بە وێبگەڕ دەڵێت «ڕێگە بدە ئەو ماڵپەڕە دەرەکییە وەڵامەکەش بخوێنێتەوە!». ئەگەر لەگەڵ `Allow-Credentials: true` هەموو دۆمەینێک یان Regexـێکی شکاو قبوڵ بکات، کارەسات ڕوودەدات.',
        attackAnatomy: [
          'ناردنی هێدەری تاقیکردنەوە وەک `Origin: https://evil.com`, `Origin: null`, `Origin: https://target.com.evil.com`, `Origin: https://eviltarget.com`.',
          'ئەگەر سێرڤەر هەمان دۆمەینی گەڕاندەوە لەگەڵ `Access-Control-Allow-Credentials: true`، ماڵپەڕی هێرشبەر دەتوانێت بە `fetch(..., { credentials: "include" })` داتای تایبەتی قوربانی بدزێت.',
        ],
        defenseBlueprint: [
          'تەنها لیستێکی جێگیر (`new Set(["https://karejan.com"])`) بۆ پشکنینی `Origin` بەکاربهێنە — هەرگیز `origin: true` لەگەڵ `credentials: true` دامەنێ!',
          'هەرگیز ڕێگە بە `Origin: null` مەدە.',
          'هەمیشە هێدەری `Vary: Origin` زیاد بکە کاتێک دۆمەینی دیاریکراو دەگەڕێنیتەوە تا Cache تێکەڵ نەبێت.',
          'بۆ هەموو کردارێکی گۆڕین (`POST/PUT/PATCH/DELETE`) کۆکی `SameSite=Lax` لەگەڵ پشکنینی `Origin` و CSRF Token بەکاربهێنە، و هەرگیز گۆڕانکاری داتابەیس لەسەر داواکاری `GET` ئەنجام مەدە!',
        ],
        socDetectionRule: 'پشکنینی خۆکاری DAST کە داواکاری بە `Origin: https://attacker.example` و `Origin: null` دەنێرێت بۆ دڵنیابوون لەوەی هیچ APIـیەک پێچەوانەی ناکاتەوە.',
        commonMistakes: [
          'نووسینی `cors({ origin: (origin, cb) => cb(null, true), credentials: true })` بۆ خامۆشکردنی هەڵەی CORS!',
          'بەکارهێنانی `.includes()` یان `.startsWith()` بۆ پشکنینی ناوی دۆمەین.',
          'ئەنجامدانی کرداری هەستیاری وەک سڕینەوە یان دەرچوون لە ڕێگەی داواکاری `GET /api/delete?id=1` (کە تەنانەت بە تاگی `<img src="...">` لەگەڵ `SameSite=Lax` دەکرێت تەقێنرێتەوە!).',
        ],
        executiveTakeaway: 'هەڵەی CORS بە کردنەوەی هەموو دەرگاکان چاک مەکە؛ تەنها `Set`ـی وردی دۆمەینەکانی خۆت پەسەند بکە و کرداری گۆڕین بخە سەر `POST/DELETE` بە پاراستنی CSRF.',
      },
      kmr: {
        title: 'ساختەکرنا داخازییان و شاشیێن کوشندە یێن CORS (CSRF & CORS)',
        subtitle: 'پاراستنا یاسایا Same-Origin Policy یا وێبگەڕی ژ دزینا داتایان د ناڤبەرا تابان دا.',
        whyItMatters20x: {
          headline: 'بۆچی ڕێکخستنەکا شاش یا CORS هەمی ئاسایشا دانیشتنێ ژناڤ دبەت؟',
          realWorldImpact: 'زڤڕاندنا `Origin` یا هەڕەمەکی دگەل `Allow-Credentials: true` دهێلیت هەر مالپەڕەکێ دەرەکی داتایێن بکارهێنەری بخوینیت.',
          careerValue: 'دۆزینەوە و چارەسەرکرنا شاشیێن Regex د CORS و CSRF دا کارامەییەکا سەرەکییە د Bug Bounty و AppSec دا.',
          whoNeedsThis: ['گەشەپێدەرێن SPA و API', 'پشکنەرێن ئاسایشێ', 'لێکۆلەرێن Bug Bounty'],
        },
        deepConcept:
          'Same-Origin Policy یا وێبگەڕی داتایان د ناڤبەرا دۆمەینان دا جودا دکەت. CSRF داخازیەکا کوێرانە دهنێریت، بەلێ CORS Misconfiguration دهێلیت مالپەڕێ هێرشبەری بەرسڤا تایبەت ژی بخوینیت!',
        attackAnatomy: [
          'تاقیکرنا هێدەرێن `Origin: https://target.com.evil.com` و `Origin: null`.',
        ],
        defenseBlueprint: [
          'بتنێ `Set` یا دۆمەینێن باوەرپێکری بۆ CORS بکاربینە و `Origin: null` قەدەغە بکە.',
          '`SameSite=Lax` دگەل پشکنینا CSRF/Origin بۆ هەمی کردارێن `POST/PUT/DELETE` بکاربینە.',
        ],
        socDetectionRule: 'پشکنینا بەردەوام یا DAST ب ناردنا Origin ێن بیانی بۆ هەمی ڕێڕەوێن API.',
        commonMistakes: ['بکارئینانا `startsWith` یان `endsWith` بێ لێوارێن تەمام بۆ پشکنینا دۆمەینێ.', 'گوهۆڕینا داتایان ب داخازییا `GET`.'],
        executiveTakeaway: 'بۆ CORS بتنێ بەراوردکرنا تەمام ب `Set` بکاربینە و کردارێن گوهۆڕینێ ژ CSRF بپارێزە.',
      },
      ar: {
        title: 'تزوير الطلبات عبر المواقع وأخطاء CORS القاتلة (CSRF & CORS Security)',
        subtitle: 'كيف تحمي سياسة المصدر الواحد (Same-Origin Policy) وتمنع قراءة أو تعديل بيانات المستخدم من مواقع خارجية.',
        whyItMatters20x: {
          headline: 'لماذا يؤدي سطر CORS خاطئ واحد إلى كشف كامل بيانات المستخدمين لأي موقع على الإنترنت؟',
          realWorldImpact: 'عكس ترويسة `Origin` عشوائياً مع `Allow-Credentials: true` يلغي حماية المتصفح تماماً ويسمح بسرقة البيانات الخاصة عبر التبويبات.',
          careerValue: 'ثغرات تجاوز CORS و CSRF من أكثر الثغرات شيوعاً في تطبيقات SPA/API الحديثة وأعلى المهارات طلباً في التدقيق الأمني.',
          whoNeedsThis: ['مطورو الواجهات والـ APIs', 'مختبرو اختراق الويب', 'باحثو Bug Bounty'],
        },
        deepConcept:
          'يعزل المتصفح المواقع عبر Same-Origin Policy. تستغل CSRF إرسال الكوكيز تلقائياً لتنفيذ أمر أعمى، بينما تسمح أخطاء CORS للموقع الخبيث بقراءة الاستجابة السرية نفسها!',
        attackAnatomy: [
          'اختبار الخادم بترويسات مثل `Origin: null` أو `Origin: https://site.com.evil.com` للتحقق من انعكاسها مع السماح بالكوكيز.',
        ],
        defenseBlueprint: [
          'استخدام مطابقة حرفية تامة عبر `Set` للنطاقات الموثوقة ومنع `Origin: null` تماماً.',
          'تفعيل `SameSite=Lax` والتحقق من `Origin` ورموز CSRF لجميع طلبات التعديل وعدم تغيير الحالة عبر `GET`.',
        ],
        socDetectionRule: 'فحوصات DAST آلية ترسل أصولاً خارجية للتأكد من عدم انعكاس `Access-Control-Allow-Origin`.',
        commonMistakes: ['فحص النطاق بـ `includes` أو `startsWith`.', 'تنفيذ عمليات حذف أو تحويل عبر طلبات `GET`.'],
        executiveTakeaway: 'طابق أصول CORS حرفياً عبر قائمة `Set` ثابتة، واحمِ جميع عمليات تعديل الحالة من CSRF.',
      },
      en: {
        title: 'CSRF, SameSite Cookies & Fatal CORS Misconfigurations',
        subtitle: 'Preserve browser Same-Origin Policy isolation and stop cross-tab credentialed attacks.',
        whyItMatters20x: {
          headline: '20x Value Audit: How "Quick CORS Fixes" Destroy Browser Isolation',
          realWorldImpact: 'Developers annoyed by local CORS errors frequently deploy `origin: true, credentials: true` to production—silently granting every website on Earth read access to logged-in users’ private APIs.',
          careerValue: 'Auditing CORS regex bypasses (`null` origin, unanchored suffixes, subdomain takeovers) and modern CSRF protections is essential for SPA/API engineering and bug bounties.',
          whoNeedsThis: ['Frontend & API Architects', 'Web Penetration Testers', 'Bug Bounty Researchers'],
        },
        deepConcept:
          'Browsers protect users via the Same-Origin Policy (SOP). CSRF abuses ambient cookies to trigger blind state mutations, whereas CORS misconfigurations actively grant untrusted origins permission to read authenticated responses!',
        attackAnatomy: [
          'Probing APIs with `Origin: https://evil.com`, `Origin: null` (via sandboxed iframe), and `Origin: https://target.com.evil.com` while checking for `Access-Control-Allow-Credentials: true`.',
        ],
        defenseBlueprint: [
          'Validate `Origin` strictly against an exact `Set` allowlist—never reflect arbitrary origins with credentials and never allow `null`.',
          'Emit `Vary: Origin`, keep state mutations off `GET`, and combine `SameSite=Lax/Strict` cookies with Origin/CSRF token verification.',
        ],
        socDetectionRule: 'Automated CI/DAST regression probe asserting untrusted and `null` `Origin` headers never receive `Access-Control-Allow-Credentials: true`.',
        commonMistakes: ['Using `.includes()`, `.startsWith()`, or unanchored regexes to validate `Origin`.', 'Performing state changes on `GET` endpoints.'],
        executiveTakeaway: 'Match trusted CORS origins via an exact `Set`, reject `Origin: null`, and enforce CSRF/Origin checks on every state mutation.',
      },
    },
  },
];
