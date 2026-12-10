import type { CyberLesson } from './types';

export const TIER4_CLOUD_SOC_LESSONS: CyberLesson[] = [
  {
    id: 'cyber-13',
    order: 13,
    tierId: 'tier-4',
    domain: 'cloud-devsecops',
    difficulty: 'advanced',
    estimatedMinutes: 24,
    xpReward: 210,
    owaspRef: 'OWASP A03/A08 · Software Supply Chain, Lockfiles & Secret Leaks',
    recommendedTier: 'pro',
    codeLanguage: 'yaml',
    vulnerableCode: `# ❌ SUPPLY CHAIN & CI/CD PIPELINE RISKS (.github/workflows/deploy.yml)
steps:
  - uses: third-party/action@main          # Mutable branch tag! Can be hijacked overnight!
  - run: npm install                       # Mutates lockfile & runs arbitrary postinstall scripts!
  - run: echo "API_KEY=sk_live_99a8b7c6..." >> .env  # Hardcoded secret committed in Git!`,
    secureCode: `# ✅ HARDENED SUPPLY CHAIN & ZERO-TRUST CI/CD PIPELINE
permissions:
  contents: read                           # Least-privilege GITHUB_TOKEN!
steps:
  - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # Pinned full commit SHA!
  - run: npm ci --ignore-scripts           # Enforces exact package-lock.json hash & blocks postinstall!
  - run: npx gitleaks detect --source .    # Automated secret-leak gate
  - run: npm audit --audit-level=high      # SCA dependency vulnerability gate`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی پاراستنی زنجیرەی دابینکردن و پاکێجەکان (Supply Chain & CI/CD Auditor)',
        kmr: 'تاقیگەها پاراستنا زنجیرا دابینکرنێ و نهێنیێن Git',
        ar: 'مختبر أمن سلسلة التوريد البرمجية وأنابيب CI/CD',
        en: 'Software Supply Chain & CI/CD Hardening Simulator',
      },
      scenario: {
        ckb: '٨٥٪ی کۆدی هەر ئەپێک لە پاکێجی دەرەکی (`npm` / `PyPI` / GitHub Actions) پێکدێت. بزانە چۆن هێرشبەران بێ دۆزینەوەی هیچ کەلێنێک لە کۆدەکەی تۆدا، لە ڕێگەی پاکێج و Gitـەوە دزە دەکەن:',
        kmr: 'ببینە چاوا هێرشبەر ب رێکا پاکێجێن دەرەکی و مێژوویا Git دزە دکەنە ناڤ پڕۆژەیان:',
        ar: 'اختبر كيف تستهدف هجمات سلسلة التوريد مشاريعك عبر الحزم الخارجية وسجل Git:',
        en: 'Test three modern supply-chain vectors targeting npm dependencies, Git history, and CI/CD workflows:',
      },
      options: [
        {
          id: 'sc-typosquat',
          inputPreview: 'Developer runs: `npm install axois` (typo of `axios`) with default postinstall enabled',
          label: {
            ckb: 'دامەزراندنی پاکێجێکی ناو-لێکچوو (`axois` لەبری `axios`) بە چالاکی `postinstall`',
            kmr: 'دامەزراندنا پاکێجەکا ناڤ-نێزیک (`axois`) دگەل سکریپتا `postinstall`',
            ar: 'تثبيت حزمة مغلوطة الاسم (Typosquatting) مع تشغيل سكربت `postinstall` تلقائياً',
            en: 'Typosquatted package (`axois`) executing malicious `postinstall` script',
          },
          outcome: 'compromised',
          systemResponse: 'SUPPLY CHAIN COMPROMISE -> `postinstall.js` exfiltrated `~/.aws/credentials`, `.env`, and `~/.npmrc` token!',
          analysis: {
            ckb: 'هەر کە `npm install` دەکەیت، پاکێجەکە دەتوانێت سکریپتی `postinstall` لەسەر کۆمپیوتەری تۆ یان سێرڤەری CI بە هەموو دەسەڵاتێکتەوە بخاتە کار و کلیلی `.env` بدزێت!',
            kmr: 'سکریپتا `postinstall` هەر د دەمێ دامەزراندنێ دا دکاریت هەمی فایلێن `.env` و کلیلێن کۆمپیوتەرێ تە بدزیت!',
            ar: 'تعمل سكربتات التثبيت بصلاحيات المطور الكاملة فور تنفيذ `npm install` وتسرب الأسرار المحلية.',
            en: 'Malicious lifecycle scripts (`preinstall`/`postinstall`) execute arbitrary OS commands the moment `npm install` runs.',
          },
        },
        {
          id: 'sc-git-history',
          inputPreview: 'Committed `.env` once, deleted it in next commit `git rm .env && git commit -m "remove env"`, pushed repo',
          label: {
            ckb: 'سڕینەوەی فایلی `.env` لە کۆمیتی نوێدا بێ هەڵوەشاندنەوەی (Rotate) کلیلەکان!',
            kmr: 'ژێبرنا فایلا `.env` د کۆمیتا نوی دا بێ گوهۆڕینا کلیلان',
            ar: 'حذف ملف `.env` في Commit لاحق دون إبطال وتدوير المفاتيح المسربة',
            en: 'Deleting `.env` in a follow-up Git commit without rotating the exposed keys',
          },
          outcome: 'compromised',
          systemResponse: 'LEAKED IN GIT HISTORY [`git log -p`] -> Bots scraped historical commit blob in 4 seconds and abused API key!',
          analysis: {
            ckb: 'لە Git دا سڕینەوەی فایل لە کۆمیتی نوێ مێژووەکەی ناسڕێتەوە! هەر کلیلێک بۆ یەک چرکە بچێتە سەر GitHub دەبێت بە «سووتاو» دابنرێت و دەستبەجێ لە پانێڵی خزمەتگوزارییەکەوە بسڕێتەوە و بگۆڕدرێت (Key Rotation).',
            kmr: 'د Git دا هەمی کۆمیتێن کەڤن دمینن! هەر کلیلا ئێک جار دزە بکەت دڤێت دەستبەجێ بهێتە هەلوەشاندن و گوهۆڕین.',
            ar: 'يبقى الملف محفوظاً للأبد في تاريخ Git؛ أي سر يُرفع ولو لثوانٍ يجب اعتباره محترقاً وتدويره فوراً.',
            en: 'Git preserves every historical blob. Any secret pushed even momentarily must be immediately revoked and rotated.',
          },
        },
        {
          id: 'sc-pinned-ci',
          inputPreview: '`npm ci --ignore-scripts` + SHA-pinned CI Actions + Pre-commit Gitleaks + Automated Lockfile SCA',
          label: {
            ckb: '`npm ci --ignore-scripts` + قفڵکردنی SHAـی Actions + پشکنەری Gitleaks و SCA',
            kmr: '`npm ci --ignore-scripts` + قفڵکرنا SHA + Gitleaks و پشکنینا پاکێجان',
            ar: '`npm ci --ignore-scripts` + تثبيت SHA للإجراءات + فحص الأسرار بـ Gitleaks',
            en: '`npm ci --ignore-scripts` + commit-SHA pinned Actions + Gitleaks & SCA gates',
          },
          outcome: 'blocked',
          systemResponse: 'PROTECTED [SLSA Supply-Chain Standard] -> Integrity hashes verified, lifecycle scripts blocked, zero leaked secrets.',
          analysis: {
            ckb: '`npm ci` تەنها ئەو وەشانە دادەمەزرێنێت کە هاشی SHA-512ـەکەی لە `package-lock.json` تۆمار کراوە، و Gitleaks پێش Push ڕێگری لە دزەکردنی هەر کلیلێک دەکات.',
            kmr: 'ئەڤ ڕێکارە زنجیرا دابینکرنێ ل دویڤ ستانداردێ SLSA و OWASP A03 دپارێزیت.',
            ar: 'يضمن `npm ci` تطابق بصمات الحزم التشفيرية بينما يمنع Gitleaks تسرب الأسرار قبل وصولها للمستودع.',
            en: 'Cryptographic lockfile enforcement, disabled install hooks, SHA-pinned CI actions, and pre-commit secret scanning stop supply-chain attacks.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'ئەگەر بە هەڵە کلیلی نهێنی Firebase Admin یان Gemini API چووە ناو GitHub، کام هەنگاو بە تەنها بەڕاستی کێشەکە چارەسەر دەکات؟',
        kmr: 'ئەگەر ب شاشی کلیلەکا نهێنی چوو سەر GitHub، کیژان پێنگاڤ ب ڕاستی مەترسیێ رادگریت؟',
        ar: 'إذا تم رفع مفتاح API سري بالخطأ إلى GitHub، ما الإجراء الوحيد الذي يوقف الخطر فعلياً؟',
        en: 'If a production API key or DB password was accidentally pushed to GitHub, which action actually neutralizes the exposure?',
      },
      vulnerableSnippet: `// Accidental commit pushed: GEMINI_API_KEY="AIzaSy..."`,
      choices: [
        {
          id: 'sc1',
          code: `// Immediately REVOKE & ROTATE the key in the provider console, move secrets to env/Secret Manager, and add Gitleaks pre-commit hook`,
          isCorrect: true,
          feedback: {
            ckb: '١٠٠٪ ڕاستە! بۆتە خۆکارەکان لە چەند چرکەیەکدا هەموو Pushـێکی نوێ کۆپی دەکەن؛ تەنها سڕینەوە و دروستکردنی کلیلی نوێ (Revoke & Rotate) کلیلە دزراوەکە بێکار دەکات.',
            kmr: 'راستە! هەلوەشاندن و گوهۆڕینا کلیلێ (Revoke & Rotate) ئێکەم و گرنگترین پێنگاڤە.',
            ar: 'صحيح تماماً! الإبطال الفوري للمفتاح وتوليد مفتاح جديد في مدير الأسرار هو الحل الحقيقي الوحيد.',
            en: '100% right! Automated bots mirror public pushes within seconds—revoking and rotating the credential immediately renders the leaked string useless.',
          },
        },
        {
          id: 'sc2',
          code: `// Run git rm .env && git commit -m "cleanup" && git push`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! کلیلەکە هێشتا لەناو `git log -p` بە ڕوونی ماوەتەوە و کار دەکات!',
            kmr: 'شاشە! کلیل هێشتا د ناڤ مێژوویا `git log` دا یا زیندییە!',
            ar: 'خطأ! المفتاح لا يزال موجوداً في سجل `git log` ويعمل بكامل صلاحياته.',
            en: 'Ineffective! The secret remains readable in commit history and cached by real-time GitHub firehose scrapers.',
          },
        },
        {
          id: 'sc3',
          code: `// Rename the variable to VITE_SECRET_KEY in frontend .env`,
          isCorrect: false,
          feedback: {
            ckb: 'مەترسیدارترە! هەر گۆڕاوێک بە `VITE_` یان `NEXT_PUBLIC_` دەست پێ بکات ڕاستەوخۆ دەخرێتە ناو فایلی JavaScriptـی گشتی کە هەموو سەردانکەرێک دەیبینێت!',
            kmr: 'زۆر مەترسیدارە! پێشگرێ `VITE_` کلیلێ راستەوخۆ دئێخیتە ناڤ کۆدێ وێبگەڕێ گشتی!',
            ar: 'كارثة! أي متغير يبدأ بـ `VITE_` أو `NEXT_PUBLIC_` يُضمّن علناً داخل حزمة المتصفح لكل الزوار!',
            en: 'Fatal mistake! Any `VITE_` or `NEXT_PUBLIC_` variable is compiled straight into the public client JS bundle!',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-13',
      question: {
        ckb: 'بۆچی هەرگیز نابێت کلیلی نهێنی سێرڤەر (وەک `GEMINI_API_KEY` یان `STRIPE_SECRET_KEY`) بە پێشگری `VITE_` یان `NEXT_PUBLIC_` ناوبنرێت؟',
        kmr: 'بۆچی نابیت کلیلێن نهێنی یێن سێرڤەری ب پێشگرێ `VITE_` یان `NEXT_PUBLIC_` بهێنە نڤیسین؟',
        ar: 'لماذا يُحظر تسمية المفاتيح السرية للخادم ببادئة `VITE_` أو `NEXT_PUBLIC_`؟',
        en: 'Why must private server API keys NEVER be prefixed with `VITE_`, `REACT_APP_`, or `NEXT_PUBLIC_`?',
      },
      options: [
        { ckb: 'چونکە Bundler ئەو گۆڕاوانە ڕاستەوخۆ دەخاتە ناو فایلی JavaScriptـی وێبگەڕەوە و هەموو کەس لە تابی Sources/Network دەتوانێت بیاندزێت', kmr: 'چونکی راستەوخۆ دچنە ناڤ فایلێ JavaScript یێ وێبگەڕی و هەمی کەس دبینن', ar: 'لأن أدوات البناء تدمجها نصياً داخل ملفات JavaScript العامة المرسلة لمتصفح كل زائر', en: 'Build bundlers inline those variables directly into the public client JavaScript bundle visible to every visitor' },
        { ckb: 'چونکە کۆدەکە کۆمپایڵ نابێت', kmr: 'کۆد کار ناکەت', ar: 'لأن المترجم يرفض تشغيل المشروع', en: 'TypeScript refuses to compile them' },
        { ckb: 'چونکە فۆنتی ماڵپەڕ تێکدەدات', kmr: 'فۆنتێ تێکددەت', ar: 'لأنه يفسد التنسيق', en: 'It disables CSS minification' },
        { ckb: 'هیچ کێشەیەکی نییە', kmr: 'چ ئاریشە نینن', ar: 'لا توجد أي مشكلة', en: 'It is completely safe in production' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'تەنها کلیلی گشتی وەک Firebase Public Config کە بە Firestore Security Rules پارێزراوە بۆ فرۆنتئێند دروست کراوە؛ هەموو کلیلێکی نهێنی تر تەنها دەبێت لەسەر Backend Server بخوێنرێتەوە.',
        kmr: 'کلیلێن نهێنی بتنێ دڤێت ل سەر سێرڤەرێ Backend بن و چ جار نەچنە ناڤ کۆدێ فرۆنتئێندێ.',
        ar: 'المفاتيح السرية يجب أن تبقى حصراً في بيئة الخادم الخلفي ولا تُمرر للمتصفح أبداً.',
        en: 'Secret API keys belong strictly on backend servers/functions—never in client-exposed environment prefixes.',
      },
    },
    translations: {
      ckb: {
        title: 'ئاسایشی زنجیرەی دابینکردن (Supply Chain، CI/CD و پاراستنی Secrets)',
        subtitle: 'پاراستنی پڕۆژەکەت لە پاکێجی ژەهراوی، دزەکردنی کلیلی Git، و هەڵەی `VITE_` لە فرۆنتئێند.',
        whyItMatters20x: {
          headline: 'بۆچی لە OWASP 2025 زنجیرەی دابینکردن (A03) بووەتە یەکێک لە ٣ گەورەترین مەترسییەکانی جیهان؟',
          realWorldImpact: 'زۆرجار کۆدەکەی تۆ ١٠٠٪ بێ کەلێنە، بەڵام پاکێجێکی بچووکی npm هاک دەکرێت، یان گەشەپێدەرێک بە هەڵە کلیلی AI/Stripe دەخاتە ناو `VITE_` یان کۆمیتێکی Git و لە ماوەی ١٠ خولەکدا هەزاران دۆلار لەسەر هەژمارەکەی خەرج دەکرێت!',
          careerValue: 'ئەم وانەیە ڕاستەوخۆ پارە و ژێرخانی پڕۆژە بەپارەکەی خۆشت دەپارێزێت! هەروەها بناغەی سەرەکی کاری DevSecOps Engineerـە.',
          whoNeedsThis: ['دامەزرێنەرانی SaaS و وێبسایتی بازرگانی', 'ئەندازیارانی DevSecOps و CI/CD', 'هەموو بەکارهێنەرێکی npm, PyPI و GitHub'],
        },
        deepConcept:
          'ئاسایشی زنجیرەی دابینکردن (Software Supply Chain Security) سێ لایەن دەگرێتەوە:\n1. **Dependencies & SBOM**: پشکنینی متمانە، قفڵکردنی `package-lock.json`، بەکارهێنانی `npm ci --ignore-scripts` لە سێرڤەری بیڵددا، و ڕێگری لە Dependency Confusion و Typosquatting.\n2. **Secret Hygiene**: جیاکردنەوەی تەواوی نهێنییەکانی سێرڤەر لە گۆڕاوەکانی وێبگەڕ (`VITE_*` گشتییە!)، دانانی Gitleaks لە پێش کۆمیتکردن، و گۆڕینی خێرای هەر کلیلێکی دزەکردوو.\n3. **CI/CD Pipeline Integrity**: قفڵکردنی GitHub Actions بە هاشی تەواوی کۆمیت (Commit SHA) نەک تاگی `@main`، و پێدانی کەمترین دەسەڵات بە `GITHUB_TOKEN`.',
        attackAnatomy: [
          'بڵاوکردنەوەی پاکێجی ناو-لێکچوو لە npm/PyPI کە سکریپتی `postinstall`ـی دزینی `.env` هەڵدەگرێت.',
          'گەڕانی بۆتەکان لە فایلی `index-*.js`ـی ماڵپەڕەکان و مێژووی GitHub بۆ دۆزینەوەی کلیلی `sk_live_` و `AIza`.',
        ],
        defenseBlueprint: [
          'لە بیڵدی پڕۆدەکشن و Vercel/CI هەمیشە Lockfile بپارێزە و پشکنینی `npm audit` / Dependabot چالاک بکە.',
          'هیچ کلیلێکی نهێنی لە فرۆنتئێند دامەنێ؛ هەموو بانگکردنێکی خزمەتگوزاری بەپارە لە ڕێگەی سێرڤەری Backendـەوە تێپەڕێنە.',
          'بەکارهێنانی Gitleaks بۆ پشکنینی هەموو کۆمیتێک پێش ناردنی بۆ GitHub.',
        ],
        socDetectionRule: 'دانانی Billing Alerts و Quota Caps لەسەر هەموو کلیلی APIـی کڵاود + چالاککردنی GitHub Secret Scanning Push Protection.',
        commonMistakes: [
          'دانانی کلیلی نهێنی AI یان پارەدان لەناو کۆدی React بە پێشگری `VITE_`.',
          'باوەڕکردن بەوەی سڕینەوەی فایل لە کۆمیتی نوێی Git کلیلە کۆنەکە لەناو مێژووی ڕیپۆکەدا دەشارێتەوە.',
        ],
        executiveTakeaway: 'کلیلی نهێنی تەنها هی سێرڤەرە، مێژووی Git هەمیشەییە، و هەر پاکێجێک دادەمەزرێنیت دەرگایەکە بۆ ناو سێرڤەرەکەت.',
      },
      kmr: {
        title: 'ئاسایشا زنجیرا دابینکرنێ (Supply Chain، CI/CD و پاراستنا Secrets)',
        subtitle: 'پاراستنا پڕۆژەی ژ پاکێجێن ژەهراوی، دزەکرنا کلیلێن Git و شاشییا `VITE_`.',
        whyItMatters20x: {
          headline: 'بۆچی زنجیرا دابینکرنێ د OWASP دا ئێکە ژ ٣ مەزنترین مەترسیێن جیهانێ؟',
          realWorldImpact: 'دزەکرنا ئێک کلیلا API د Git یان د ناڤ فایلێ JavaScript یێ فرۆنتئێندێ دا د چەند خولەکان دا زیانێن دارایی یێن مەزن چێدکەت.',
          careerValue: 'بناغەیێ سەرەکی یێ ئەندازیارییا DevSecOps و پاراستنا هەر پڕۆژەیەکا بازرگانییە.',
          whoNeedsThis: ['خودانێن پڕۆژەیێن SaaS', 'ئەندازیارێن DevSecOps', 'هەمی گەشەپێدەرێن وێبێ'],
        },
        deepConcept:
          'پاکێجێن دەرەکی ب `package-lock.json` و `npm ci --ignore-scripts` بپارێزە، چ جار کلیلێن نهێنی نەدە پێشگرێ `VITE_`، و Gitleaks بۆ پاراستنا مێژوویا Git بکاربینە.',
        attackAnatomy: [
          'دزینا `.env` ب رێکا سکریپتێن `postinstall` یێن پاکێجێن ساختە.',
          'گەڕیانا بۆتان ل ناڤ فایلێن JS و کۆمیتێن کەڤن یێن GitHub.',
        ],
        defenseBlueprint: [
          'قفڵکرنا SHA د GitHub Actions دا و چالاککرنا SCA و Secret Push Protection.',
          'هەلوەشاندن و گوهۆڕینا دەستبەجێ یا هەر کلیلا کو ئێک جار دزە کری.',
        ],
        socDetectionRule: 'دانانا Billing Alerts ل سەر کڵاودێ و چاڤدێریکرنا بکارئینانا نەئاسایی یا کلیلێن API.',
        commonMistakes: ['دانانا کلیلێن نهێنی د گۆڕاوێن `VITE_` دا.', 'هزرکرن کو `git rm` کلیلێ ژ کۆمیتێن کەڤن ژێدبەت.'],
        executiveTakeaway: 'نهێنییان بتنێ ل سێرڤەری بهێلە، کلیلێن دزەکری دەستبەجێ بگوهۆڕە، و پاکێجێن CI ب SHA قفڵ بکە.',
      },
      ar: {
        title: 'أمن سلسلة التوريد البرمجية (Supply Chain، CI/CD وحماية الأسرار)',
        subtitle: 'حماية تطبيقك من الحزم الملغومة، تسرب المفاتيح في Git، وأخطاء متغيرات الواجهة الأمامية.',
        whyItMatters20x: {
          headline: 'لماذا صعدت إخفاقات سلسلة التوريد إلى المراتب الثلاث الأولى في مخاطر OWASP؟',
          realWorldImpact: 'حزمة خارجية خبيثة واحدة أو مفتاح API مسرب في Git أو مدمج ببادئة `VITE_` كفيل باستنزاف حساباتك السحابية خلال دقائق.',
          careerValue: 'ركيزة أساسية لمهندسي DevSecOps ولكل مؤسس منصة رقمية يريد حماية بنيته التحتية وأمواله.',
          whoNeedsThis: ['مؤسسو منصات SaaS', 'مهندسو DevSecOps', 'جميع مطوري البرمجيات'],
        },
        deepConcept:
          'يتطلب أمن سلسلة التوريد تثبيت بصمات الحزم عبر `npm ci --ignore-scripts`، وتثبيت إجراءات CI بـ Commit SHA، وفصل أسرار الخادم تماماً عن حزم المتصفح، وفحص المستودع بأدوات مثل Gitleaks.',
        attackAnatomy: [
          'حزم Typosquatting تشغّل أوامر خبيثة أثناء التثبيت، وبوتات تمسح تاريخ Git وحزم JS العامة بحثاً عن المفاتيح.',
        ],
        defenseBlueprint: [
          'تفعيل فحص التبعيات وحماية الدفع من تسريب الأسرار في GitHub.',
          'إبطال وتدوير أي مفتاح يتسرب فوراً ووضع سقوف استهلاك مالية.',
        ],
        socDetectionRule: 'تنبيهات الميزانية الفورية ومراقبة استخدام مفاتيح API من عناوين IP غير مألوفة.',
        commonMistakes: ['وضع مفاتيح الخادم السرية تحت بادئة `VITE_` أو `NEXT_PUBLIC_`.', 'الاكتفاء بحذف ملف `.env` في Commit جديد دون تدوير المفتاح.'],
        executiveTakeaway: 'احفظ الأسرار على الخادم فقط، دوّر أي مفتاح مسرب فوراً، وثبّت كل تبعية في أنبوب البناء.',
      },
      en: {
        title: 'OWASP A03/A08: Software Supply Chain Security, CI/CD & Secret Hygiene',
        subtitle: 'Defend builds against malicious packages, Git history secret leaks, and client-bundle key exposure.',
        whyItMatters20x: {
          headline: '20x Value Audit: Your Code Can Be Flawless While a Dependency or Leaked Key Destroys You',
          realWorldImpact: 'Automated bots scrape leaked keys from GitHub and `VITE_`/`NEXT_PUBLIC_` client bundles in under 5 seconds, while compromised `postinstall` scripts exfiltrate developer cloud credentials.',
          careerValue: 'Essential DevSecOps mastery—and immediately protects your own paid SaaS infrastructure from catastrophic billing and data breaches.',
          whoNeedsThis: ['SaaS Founders & Indie Builders', 'DevSecOps & Platform Engineers', 'Every Modern JS/Python Developer'],
        },
        deepConcept:
          'Supply-chain defense secures three links: (1) Dependencies via cryptographic lockfiles (`npm ci --ignore-scripts`) and SCA auditing; (2) Secret Hygiene via strict backend-only env storage, pre-commit `gitleaks`, and instant key rotation; (3) CI/CD Integrity via full commit-SHA Action pinning and least-privilege `GITHUB_TOKEN` scopes.',
        attackAnatomy: [
          'Typosquatted packages running `postinstall` credential stealers, and firehose bots scanning Git history & public JS bundles.',
        ],
        defenseBlueprint: [
          'Pin CI actions to immutable commit SHAs, enforce `npm ci --ignore-scripts`, and block secret pushes with Gitleaks.',
          'Keep paid/admin API keys strictly server-side and immediately revoke/rotate any exposed credential.',
        ],
        socDetectionRule: 'Enable GitHub Push Protection, cloud API quota caps, and anomaly alerts on service-account key usage from new ASNs.',
        commonMistakes: ['Prefixing private API keys with `VITE_` or `NEXT_PUBLIC_`.', 'Removing `.env` in a new Git commit without revoking the leaked key.'],
        executiveTakeaway: 'Never ship secrets in client bundles, treat leaked Git blobs as permanently burned, and lock down your CI dependency chain.',
      },
    },
  },
  {
    id: 'cyber-14',
    order: 14,
    tierId: 'tier-4',
    domain: 'cloud-devsecops',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    xpReward: 215,
    owaspRef: 'OWASP A01/A02 · Cloud IAM, Docker Hardening & Firestore/DB Rules',
    recommendedTier: 'pro',
    codeLanguage: 'dockerfile',
    vulnerableCode: `# ❌ INSECURE DOCKERFILE + WIDE-OPEN FIRESTORE / CLOUD IAM
FROM node:22
WORKDIR /app
COPY . .                       # Copies .env and .git into image layers!
RUN npm install
EXPOSE 3000
CMD ["node", "server.js"]      # Runs as UID 0 (root) inside container!

// ❌ Insecure Firestore Rule:
// match /{document=**} { allow read, write: if request.auth != null; }`,
    secureCode: `# ✅ HARDENED DISTROLESS/NON-ROOT MULTI-STAGE CONTAINER + ZERO-TRUST RULES
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY src ./src
RUN npm run build

FROM node:22-alpine
WORKDIR /app
RUN addgroup -S appgrp && adduser -S appusr -G appgrp
COPY --from=build --chown=appusr:appgrp /app/dist ./dist
USER appusr
# Run with: --read-only --cap-drop=ALL --security-opt=no-new-privileges
CMD ["node", "dist/server.js"]`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی قایمکردنی Cloud، یاساکانی Firestore و کۆنتەینەری Docker',
        kmr: 'تاقیگەها قایمکرنا Cloud، یاسایێن Firestore و Docker',
        ar: 'مختبر تحصين السحابة، قواعد Firestore وحاويات Docker',
        en: 'Cloud IAM, Firestore Rules & Container Hardening Simulator',
      },
      scenario: {
        ckb: 'سێ هەڵەی یەکجار باو لە کاتی بڵاوکردنەوەی پڕۆژەی Firebase، AWS و Docker تاقیبکەرەوە کە لە پڕۆژەی ڕاستەقینەدا دەبنە هۆی سڕینەوە یان دزرانی هەموو داتابەیسەکە:',
        kmr: 'سێ شاشیێن مەزن د Firebase، Cloud IAM و Docker دا تاقی بکە:',
        ar: 'اختبر ثلاثة أخطاء شائعة في مشاريع السحابة و Firebase و Docker تؤدي لكوارث إنتاجية:',
        en: 'Audit three real-world cloud & container deployment configurations to see how attackers exploit permissive rules:',
      },
      options: [
        {
          id: 'cloud-firestore-open',
          inputPreview: 'firestore.rules: match /users/{uid} { allow write: if request.auth.uid == uid; } (No field validation on `role` or `plan`!)',
          label: {
            ckb: 'ڕێگەدان بە بەکارهێنەر کە دۆکیومێنتی خۆی لە Firestore بنووسێت بێ قەدەغەکردنی کێڵگەی `role` و `plan`!',
            kmr: 'ڕێپێدان ب نڤیسینا دۆکیومێنتا خۆ د Firestore دا بێ قەدەغەکرنا `role` و `plan`',
            ar: 'السماح للمستخدم بتعديل وثيقته في Firestore دون منع تعديل حقلي `role` و `plan`!',
            en: 'Firestore rule checking `request.auth.uid == uid` without locking `role`/`plan` fields!',
          },
          outcome: 'compromised',
          systemResponse: 'CRITICAL PRIVILEGE ESCALATION -> User ran `updateDoc(doc(db,"users",myUid), {role:"super_admin", plan:"pro"})` from browser console!',
          analysis: {
            ckb: 'ئەمە گرنگترین نهێنی Firebaseـە بۆ کاتێک وێبسایتەکەت دەکەیت بە پارە! لە Firebase دا بەکارهێنەر کلیلی گشتی هەیە و دەتوانێت لە Consoleـی وێبگەڕەوە ڕاستەوخۆ فەرمانی Firestore بنێرێت؛ یاسای `firestore.rules` دەبێت دڵنیا ببێتەوە کە بەکارهێنەر ناتوانێت `role` یان `plan`ـی خۆی بگۆڕێت!',
            kmr: 'زۆر گرنگە! د Firebase دا بکارهێنەر دشێت ژ وێبگەڕی فەرمانا `updateDoc` بنێریت؛ دڤێت د `firestore.rules` دا گوهۆڕینا `role` و `plan` بهێتە قەدەغەکرن!',
            ar: 'حاسم جداً لمنصات الاشتراك! بدون تقييد الحقول في `firestore.rules` يستطيع أي مستخدم ترقية خطته إلى `pro` مجاناً من متصفحه!',
            en: 'Vital for monetized Firebase apps! Because clients talk directly to Firestore, `firestore.rules` MUST forbid users from mutating `role`, `plan`, or `subscriptionStatus` on their own profile document!',
          },
        },
        {
          id: 'cloud-docker-sock',
          inputPreview: 'Container running as root + mounted `-v /var/run/docker.sock:/var/run/docker.sock`',
          label: {
            ckb: 'کارپێکردنی کۆنتەینەری Docker بە `root` لەگەڵ بەستنەوەی `docker.sock`',
            kmr: 'کارپێکرنا Docker ب `root` دگەل گرێدانا `docker.sock`',
            ar: 'تشغيل الحاوية بصلاحية `root` مع ربط مقبس `docker.sock`',
            en: 'Root Docker container mounting `/var/run/docker.sock`',
          },
          outcome: 'compromised',
          systemResponse: 'CONTAINER ESCAPE TO HOST ROOT -> Attacker spawned privileged container mounting host `/` filesystem!',
          analysis: {
            ckb: 'پێدانی `docker.sock` بە کۆنتەینەر ڕێک هاوتای پێدانی وشەی نهێنی `root`ـی سێرڤەرە ئەسڵییەکەیە! لە یەک فەرماندا لەناو کۆنتەینەرەکە دەردەچێتە سەر تەواوی سێرڤەرەکە.',
            kmr: 'گرێدانا `docker.sock` دگەل کۆنتەینەری هاوتایە دگەل پێدانا دەسەڵاتا `root` یا سێرڤەرێ سەرەکی.',
            ar: 'منح الوصول إلى `docker.sock` يمكّن من الهروب الفوري من الحاوية والسيطرة الجذرية على الخادم المضيف.',
            en: 'Exposing `/var/run/docker.sock` allows trivial 1-command escape to full `root` control over the underlying host OS.',
          },
        },
        {
          id: 'cloud-zerotrust-rules',
          inputPreview: 'Field-locked Firestore Rules (`!affectedKeys().hasAny(["role","plan"])`) + Non-root Read-Only Container + Scoped IAM',
          label: {
            ckb: 'قفڵکردنی کێڵگەی `role/plan` لە Firestore Rules + کۆنتەینەری بێ-root و Read-Only + کەمترین دەسەڵاتی IAM',
            kmr: 'قفڵکرنا `role/plan` د Firestore دا + کۆنتەینەرێ بێ-root + Least-Privilege IAM',
            ar: 'قفل حقول الصلاحيات والاشتراك في Firestore + حاوية غير جذرية للقراءة فقط + IAM مقيد',
            en: 'Field-locked Firestore Rules + Non-root Read-Only Container + Scoped IAM',
          },
          outcome: 'blocked',
          systemResponse: 'ENFORCED [Cloud & Paid-Tier Integrity Verified] -> Self-upgrade blocked at DB rule engine; container isolated.',
          analysis: {
            ckb: 'تەنها Admin SDK لەسەر سێرڤەری پشتڕاستکراو مافی گۆڕینی `plan: "pro"` و `role`ی هەیە، و بەکارهێنەر تەنها دەتوانێت کێڵگە ئاساییەکانی وەک `displayName` و `theme` بگۆڕێت!',
            kmr: 'بتنێ سێرڤەرێ فەرمی دشێت پلانا `pro` و `role` بگوهۆڕیت، و بکارهێنەر نەشێت خۆ بێ بەرامبەر بلند بکەت.',
            ar: 'يضمن هذا التصميم أن ترقية الاشتراك تتم حصراً عبر الخادم الموثق بعد التحقق من الدفع الفعلي.',
            en: 'Guarantees monetization integrity: clients can update harmless profile preferences while billing/role fields remain immutable except via backend Admin SDK.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'لە یاساکانی `firestore.rules` بۆ ماڵپەڕێکی بەپارە، کام یاسا ڕێگە بە بەکارهێنەر دەدات ناوەکەی بگۆڕێت بەڵام ڕێگری دەکات لەوەی خۆی بکاتە `pro` یان `admin`؟',
        kmr: 'د `firestore.rules` دا کیژان یاسا دهێلیت بکارهێنەر ناڤێ خۆ بگوهۆڕیت بەلێ ڕێگریێ ل گوهۆڕینا `plan` و `role` دکەت؟',
        ar: 'في `firestore.rules`، أي قاعدة تسمح للمستخدم بتحديث اسمه وتمنعه تماماً من تعديل `plan` أو `role`؟',
        en: 'Which `firestore.rules` update rule lets a user edit safe profile fields while strictly preventing self-upgrade to `plan: "pro"` or `role: "admin"`?',
      },
      vulnerableSnippet: `match /users/{uid} {\n  allow update: if request.auth != null && request.auth.uid == uid;\n}`,
      choices: [
        {
          id: 'cl1',
          code: `allow update: if request.auth != null && request.auth.uid == uid\n  && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'plan', 'subscriptionStatus']);`,
          isCorrect: true,
          feedback: {
            ckb: 'زێڕینە! `diff(resource.data).affectedKeys()` بە وردی پشکنین دەکات کە هیچ کام لە کێڵگە هەستیارەکانی پارەدان و دەسەڵات دەستکاری نەکراون!',
            kmr: 'زۆر نایابە! `affectedKeys()` ب تەمامی ڕێگریێ ل دەستکاریکرنا پلانێ و ڕۆلێ ئەدمینی دکەت.',
            ar: 'ممتاز! تفحص `affectedKeys` الحقول المتغيرة بدقة وترفض أي محاولة للمساس بالدور أو الاشتراك.',
            en: 'Exact Firebase best practice! `diff(resource.data).affectedKeys()` blocks any client-side mutation of billing or privilege fields.',
          },
        },
        {
          id: 'cl2',
          code: `allow read, write: if request.auth != null;`,
          isCorrect: false,
          feedback: {
            ckb: 'کارەساتە! هەر کەسێک دەتوانێت دۆکیومێنتی هەموو بەکارهێنەرانی تر بسڕێتەوە و خۆی بکاتە `super_admin`!',
            kmr: 'کارەساتە! ئەڤە داتابەیسێ بۆ هەمی کەسێ دکەتە مەیدانا کراوە!',
            ar: 'كارثة! هذه القاعدة تسمح لأي مسجل بقراءة وتدمير بيانات جميع المستخدمين!',
            en: 'Catastrophic! Grants every signed-in user full read/write/delete access to the entire database!',
          },
        },
        {
          id: 'cl3',
          code: `allow update: if request.resource.data.plan == 'free' || request.resource.data.plan == 'pro';`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! ئەمە بە ئاشکرا ڕێگە دەدات بەکارهێنەر خۆی بنێرێت `plan: "pro"` و بێ پارە پلانی خۆی بەرز بکاتەوە!',
            kmr: 'شاشە! ئەڤە ڕێکێ ددەتە بکارهێنەری ب خۆ بنڤیسیت `plan: "pro"`!',
            ar: 'خطأ! هذا الشرط يسمح للمستخدم بإرسال `plan: "pro"` وترقية نفسه مجاناً!',
            en: 'Broken! Explicitly permits the client to write `plan: "pro"` without paying!',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-14',
      question: {
        ckb: 'بۆچی لە فایلی `.dockerignore`دا زۆر پێویستە `.env` و `.git` دابنرێن پێش دروستکردنی وێنەی Docker (`docker build`)؟',
        kmr: 'بۆچی پێدڤییە `.env` و `.git` د ناڤ فایلا `.dockerignore` دا بهێنە دانان؟',
        ar: 'لماذا يجب إدراج `.env` و `.git` داخل ملف `.dockerignore` قبل بناء صورة Docker؟',
        en: 'Why must `.env` and `.git` always be listed in `.dockerignore` prior to running `docker build`?',
      },
      options: [
        { ckb: 'چونکە فەرمانی `COPY . .` نهێنییەکان و تەواوی مێژووی کۆدەکە دەباتە ناو چینەکانی وێنەکە (Image Layers) کە هەر کەس دەستی بگاتە Registry دەیانخوێنێتەوە', kmr: 'دا کو فەرمانا `COPY . .` نهێنییان نەبەتە ناڤ چینێن وێنەیێ Docker', ar: 'لمنع نسخ الأسرار وسجل Git إلى طبقات صورة الحاوية حيث يمكن استخراجها بسهولة', en: 'Otherwise `COPY . .` bakes secrets and Git history permanently into container image layers extractable via `docker history`/tar' },
        { ckb: 'چونکە ڕەنگی تێرمیناڵ دەگۆڕێت', kmr: 'ڕەنگێ تێرمیناڵێ دگوهۆڕیت', ar: 'لتغيير لون الطرفية', en: 'To enable terminal ANSI colors' },
        { ckb: 'چونکە پۆرتی 443 دادەخات', kmr: 'پۆرتێ 443 دگریت', ar: 'لإغلاق المنفذ 443', en: 'To disable HTTPS' },
        { ckb: 'هیچ سوودێکی ئەمنی نییە', kmr: 'چ مفایێ ئەمنی نینە', ar: 'لا فائدة أمنية له', en: 'It has no security impact' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'هەر فایلێک بچێتە ناو چینێکی Docker تەنانەت ئەگەر لە چینی دواتردا بە `RUN rm .env` بیشسڕیتەوە، هێشتا لە چینی پێشوودا پارێزراوە و دەردەهێنرێت!',
        kmr: 'چینێن Docker دمینن خۆ ئەگەر د چینا پاشتر دا فایل بهێتە ژێبرن ژی؛ `.dockerignore` ژ بنەڕەت دا ڕێگریێ لێ دکەت.',
        ar: 'طبقات Docker تراكمية؛ حتى لو حذفت الملف في خطوة لاحقة فإنه يبقى في الطبقة السابقة ما لم تستبعده بـ `.dockerignore`.',
        en: 'Docker image layers are immutable overlays—deleting a file in a later `RUN` layer still leaves it intact in the earlier layer tarball!',
      },
    },
    translations: {
      ckb: {
        title: 'ئاسایشی کڵاود، یاساکانی داتابەیس (Firestore/RLS) و قایمکردنی Docker',
        subtitle: 'پاراستنی سیستەمی بەشداریکردنی بەپارە (Pro Plan)، کۆنتەینەرەکان و دەسەڵاتەکانی کڵاود.',
        whyItMatters20x: {
          headline: 'بۆچی کاتێک ماڵپەڕەکەت دەکەیت بە پارە، ئەم وانەیە ڕاستەوخۆ داهات و بەشداربووانت دەپارێزێت؟',
          realWorldImpact: 'هەزاران ماڵپەڕ کە بە Firebase و Supabase دروست کراون، بەکارهێنەران توانیویانە بە کردنەوەی DevTools و نووسینی یەک دێڕ کۆد پلانی خۆیان بکەن بە `pro` بێ دانی یەک دینار، تەنها لەبەر ئەوەی کێڵگەی `plan` لە Security Rules قفڵ نەکرابوو!',
          careerValue: 'تێکەڵکردنی ئاسایشی Cloud IAM، پشکنینی یاساکانی Firestore/RLS، و قایمکردنی Docker/Kubernetes، لە پڕداواکاریترین کارەکانی Cloud Security Engineerـە لە جیهاندا.',
          whoNeedsThis: ['خاوەن و گەشەپێدەرانی پڕۆژەی Firebase / Supabase / Cloud', 'ئەندازیارانی Docker و Kubernetes', 'پشکنەرانی ئاسایشی کڵاود'],
        },
        deepConcept:
          'لە تەلارسازی مۆدێرندا سێ چینی ژێرخان دەبێت پێکەوە قایم بکرێن:\n1. **BaaS & Database Rules (Firestore / PostgreSQL RLS)**: هەرگیز ڕێگە مەدە کڕیار (Client) کێڵگەی ڕۆڵ (`role`)، پلان (`plan`)، باڵانس، یان دۆخی پارەدان دەستکاری بکات؛ بەکارهێنانی `affectedKeys()` لە Firestore یان Column-Level/Trigger protection لە SQL داهاتەکەت دەپارێزێت.\n2. **Cloud IAM Least Privilege**: هەر خزمەتگوزارییەک تەنها دەسەڵاتی ئەو سەتڵە (Bucket) یان خشتەیەی پێ دەدرێت کە پێویستییەتی — هەرگیز `"Action": "*", "Resource": "*"` بەکارمەهێنە.\n3. **Container Hardening**: بیڵدی چەند-قۆناغی (Multi-stage Docker build)، دانانی `.dockerignore`، کارپێکردن بە `USER`ـی بێ-root، لابردنی هەموو تواناکانی ناووک (`--cap-drop=ALL`) و سیستەمی فایلی تەنها-خوێندنەوە (`--read-only`).',
        attackAnatomy: [
          'پشکنینی کلیلی گشتی Firebase/Supabase لەناو فایلی JS و تاقیکردنەوەی خوێندنەوەی کۆلێکشنی بەکارهێنەران یان بەرزکردنەوەی `plan: "pro"`.',
          'لە حاڵەتی RCE لەناو کۆنتەینەردا، پشکنینی `id` (ئایا `uid=0(root)`ـە؟) و گەڕان بەدوای `docker.sock` یان توکنی Kubernetes ServiceAccount.',
        ],
        defenseBlueprint: [
          'نووسینی تێستی یەکە (Unit Tests) بۆ `firestore.rules` تا دڵنیا بیت هیچ بەکارهێنەرێک ناتوانێت `role` و `plan` بگۆڕێت.',
          'بەکارهێنانی وێنەی بچووک (Alpine / Distroless) بە بەکارهێنەری بێ-root و پشکنینی وێنەکان بە ئامرازی `Trivy`.',
          'چالاککردنی MFA لەسەر هەژماری سەرەکی AWS / Google Cloud / Vercel / GitHub.',
        ],
        socDetectionRule: 'CloudTrail / GCP Audit Log Alert: ئاگادارکردنەوەی دەستبەجێ لەسەر هەر گۆڕانکارییەک لە `firestore.rules`، کردنەوەی Bucket بۆ گشتی، یان دروستکردنی کلیلی IAMـی نوێ.',
        commonMistakes: [
          'هێشتنەوەی دۆخی تاقیکردنەوە (`allow read, write: if true;`) لە داتابەیس یان Storage!',
          'لەبیرکردنی `.dockerignore` کە دەبێتە هۆی کۆپیکردنی `.env` بۆ ناو Docker Image.',
        ],
        executiveTakeaway: 'کێڵگەکانی پارەدان و ئەدمین لە ئاستی یاسای داتابەیس قفڵ بکە، و هەموو کۆنتەینەرێک بێ دەسەڵاتی root و بە کەمترین مۆڵەتی IAM بخە کار.',
      },
      kmr: {
        title: 'ئاسایشا کڵاود، یاسایێن داتابەیسێ (Firestore/RLS) و قایمکرنا Docker',
        subtitle: 'پاراستنا پلانێن ب پارە (`Pro`)، کۆنتەینەرێن Docker و دەسەڵاتێن Cloud IAM.',
        whyItMatters20x: {
          headline: 'بۆچی ئەڤ وانەیە راستەوخۆ داهات و داتابەیسا مالپەڕێ تە یێ بازرگانی دپارێزیت؟',
          realWorldImpact: 'ئەگەر کێڵگەیێن `plan` و `role` د `firestore.rules` دا نەهێنە قفڵکرن، بکارهێنەر دشێن ژ وێبگەڕی خۆ بکەنە `pro` بێ پارەدان!',
          careerValue: 'شارەزایی د ئاسایشا Cloud IAM، Docker و یاسایێن داتابەیسێ دا ژ پڕداخازترین کارێن جیهانێ یە.',
          whoNeedsThis: ['گەشەپێدەرێن Firebase / Supabase / Cloud', 'ئەندازیارێن DevOps و Docker', 'پشکنەرێن ئاسایشا کڵاودێ'],
        },
        deepConcept:
          'کێڵگەیێن پارەدان و دەسەڵاتێ ب `affectedKeys()` د Firestore دا قفڵ بکە، کۆنتەینەرێن Docker ب Multi-stage و بکارهێنەرێ بێ-root چێبکە، و چ جار دەسەڵاتا `*` د Cloud IAM دا نەدە.',
        attackAnatomy: [
          'تاقیکرنا `updateDoc` ژ کۆنسۆڵا وێبگەڕی بۆ بلندکرنا پلانێ بۆ `pro`.',
          'دەرکەفتن ژ کۆنتەینەرێ `root` ب رێکا `docker.sock`.',
        ],
        defenseBlueprint: [
          'قفڵکرنا ستوون و کێڵگەیێن هەستیار د یاسایێن داتابەیسێ دا.',
          'بکارئینانا `.dockerignore`، `USER appusr`، `--cap-drop=ALL` و پشکنینا وێنەیان ب `Trivy`.',
        ],
        socDetectionRule: 'ئاگەهدارکرن ل سەر هەر گوهۆڕینەکێ د یاسایێن Firestore، IAM Policies یان کردنەوەیا Storage Buckets بۆ گشتی.',
        commonMistakes: ['هێلانا `allow read, write: if request.auth != null` بێ پشکنینا کێڵگەیان.', 'ژبیرکرنا `.dockerignore`.'],
        executiveTakeaway: 'پلانا پارەدانێ د ئاستێ یاسایا داتابەیسێ دا قفڵ بکە و کۆنتەینەران ب بێ-root و Least Privilege بخە کاری.',
      },
      ar: {
        title: 'أمن السحابة، قواعد البيانات (Firestore/RLS) وتحصين حاويات Docker',
        subtitle: 'حماية خطط الاشتراك المدفوعة، سياسات IAM السحابية، وعزل الحاويات الإنتاجية.',
        whyItMatters20x: {
          headline: 'كيف يحمي هذا الدرس إيرادات منصتك المدفوعة وبنيتك السحابية مباشرة؟',
          realWorldImpact: 'إهمال قفل حقلي `plan` و `role` في قواعد Firestore/Supabase يسمح لأي مستخدم بترقية حسابه مجاناً من المتصفح!',
          careerValue: 'أمن السحابة والحاويات (Cloud & Container Security) من أعلى التخصصات أجراً وطلباً في الشركات العالمية.',
          whoNeedsThis: ['مطورو Firebase و Supabase والسحابة', 'مهندسو Docker و Kubernetes', 'مختصو أمن السحابة'],
        },
        deepConcept:
          'تتكاتف ثلاث طبقات: قفل الحقول الحساسة في قواعد قاعدة البيانات (`affectedKeys`)، تطبيق مبدأ أقل الصلاحيات في Cloud IAM دون رموز شاملة `*`، وتشغيل حاويات Docker متعددة المراحل بمستخدم غير جذري ونظام ملفات للقراءة فقط.',
        attackAnatomy: [
          'محاولة تعديل وثيقة المستخدم مباشرة لرفع الصلاحيات، أو استغلال حاوية تعمل كـ `root` مع `docker.sock`.',
        ],
        defenseBlueprint: [
          'منع تعديل حقول الاشتراك والأدوار من طرف العميل نهائياً.',
          'إعداد `.dockerignore` وتشغيل الحاويات بـ `USER` محدود مع إسقاط القدرات `--cap-drop=ALL` وفحصها بـ `Trivy`.',
        ],
        socDetectionRule: 'تنبيهات فورية في سجلات تدقيق السحابة عند أي تعديل لقواعد البيانات أو سياسات IAM.',
        commonMistakes: ['ترك قواعد قاعدة البيانات مفتوحة لأي مستخدم مسجل.', 'نسخ ملف `.env` داخل طبقات صورة Docker.'],
        executiveTakeaway: 'احمِ حقول الاشتراك في طبقة قواعد البيانات نفسها، وشغّل كل حاوية بأقل صلاحية ممكنة دون جذر.',
      },
      en: {
        title: 'Cloud IAM Least Privilege, Firestore/RLS Rules & Docker Container Hardening',
        subtitle: 'Protect paid subscription tiers, BaaS security rules, and production containers against cloud breakouts.',
        whyItMatters20x: {
          headline: '20x Value Audit: Safeguarding Both Cloud Infrastructure and Paid SaaS Revenue',
          realWorldImpact: 'Thousands of Firebase/Supabase apps let users upgrade themselves to `plan: "pro"` from DevTools because rules checked `uid` ownership without locking sensitive fields, while root containers turn minor bugs into host takeovers.',
          careerValue: 'Cloud IAM auditing, RLS/Firestore rule engineering, and CIS Docker/Kubernetes hardening sit at the core of modern Cloud Security roles.',
          whoNeedsThis: ['Firebase / Supabase / SaaS Builders', 'Cloud & DevOps Engineers', 'Container Security Auditors'],
        },
        deepConcept:
          'Cloud-native defense locks three layers: (1) Field-level BaaS/RLS rules ensuring clients cannot mutate `role`, `plan`, or `subscriptionStatus`; (2) Fine-grained Cloud IAM policies free of `*` wildcards; (3) Multi-stage, `.dockerignore`-clean, non-root, read-only containers dropping all Linux capabilities (`--cap-drop=ALL`).',
        attackAnatomy: [
          'Calling Firestore/Supabase SDKs directly from the browser console to mutate billing/role fields on own profile.',
          'Escaping root containers via mounted `/var/run/docker.sock` or over-privileged cloud metadata roles.',
        ],
        defenseBlueprint: [
          'Block privilege/billing keys via `affectedKeys().hasAny(...)` in Firestore Rules (or column grants in Postgres RLS).',
          'Use multi-stage Alpine/Distroless builds, `.dockerignore`, non-root `USER`, `--cap-drop=ALL`, and CI `Trivy` image scans.',
        ],
        socDetectionRule: 'Alert via Cloud Audit Logs on any IAM policy escalation, public bucket ACL change, or security-rules deployment.',
        commonMistakes: ['Using `allow read, write: if request.auth != null;` in production.', 'Omitting `.dockerignore` and baking `.env`/`.git` into image layers.'],
        executiveTakeaway: 'Lock billing and role fields at the database rule engine, scope IAM tightly, and never ship root containers.',
      },
    },
  },
  {
    id: 'cyber-15',
    order: 15,
    tierId: 'tier-4',
    domain: 'soc-dfir',
    difficulty: 'advanced',
    estimatedMinutes: 26,
    xpReward: 215,
    owaspRef: 'OWASP A09 · SOC Detection Engineering, SIEM Threat Hunting & DFIR',
    recommendedTier: 'pro',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ DANGEROUS & BLIND LOGGING: Leaks passwords AND misses forensic context!
app.post('/api/login', async (req, res) => {
  // Fatal Mistake 1: Logs raw password & token into plain text log files!
  console.log('Login attempt:', req.body);
  const ok = await checkLogin(req.body);
  // Fatal Mistake 2: No structured failure event, IP, requestId, or alerting!
  res.status(ok ? 200 : 401).end();
});`,
    secureCode: `// ✅ STRUCTURED REDACTED SECURITY TELEMETRY + REAL-TIME SIEM ANOMALY HOOK
export function logSecurityEvent(event: {
  action: 'auth.login.failed' | 'auth.privilege.denied' | 'billing.plan.changed';
  severity: 'info' | 'warn' | 'critical';
  actorUid?: string;
  ipHash: string;
  requestId: string;
  metadata?: Record<string, string | number | boolean>; // Strict redacted schema: NEVER secrets/PII!
}) {
  const entry = JSON.stringify({ ts: new Date().toISOString(), ...event });
  process.stdout.write(entry + '\\n'); // Shipped to immutable write-only SIEM bucket
}`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی شیکارکەری ناوەندی ئاسایش (SOC Analyst Live Log Triage Console)',
        kmr: 'تاقیگەها شیکارکەرێ SOC و ڕاوکرنا هەڕەشەیان د لۆگان دا',
        ar: 'مختبر محلل مركز العمليات الأمنية (SOC Log Triage & Incident Response)',
        en: 'SOC Threat Hunting & Incident Response Triage Simulator',
      },
      scenario: {
        ckb: 'کاتژمێر ٢ی شەوە لە ناوەندی چاودێری ئاسایش (SOC). سێ زنجیرە لۆگی جیاواز لە SIEM دەردەکەون. کام بڕیار و شیکردنەوە وەک پسپۆڕێکی DFIR ڕاستە؟',
        kmr: 'تۆ شیکارکەرێ SOC ـی و سێ ئاگەهداری هاتنە سەر شاشێ. هەر ئێکێ بپشکنە:',
        ar: 'أنت محلل SOC في نوبة ليلية وظهرت أمامك ثلاث سلاسل سجلات. حلّل كل حالة واتخذ قرار الاستجابة:',
        en: 'You are on-call in the Security Operations Center (SOC). Analyze three telemetry patterns and observe the outcome of different response actions:',
      },
      options: [
        {
          id: 'soc-log-injection',
          inputPreview: 'Log contains raw `Authorization: Bearer eyJ...` and `password` fields shipped to shared Slack/Log viewer',
          label: {
            ckb: 'تۆمارکردنی تەواوی `req.headers` و `req.body` بێ سڕینەوەی توکن و تێپەڕەوشە (Unredacted Logs)',
            kmr: 'تۆمارکرنا `req.headers` و `req.body` بێ پاژکرنا توکن و پەیڤا نهێنی',
            ar: 'تسجيل الترويسات وجسم الطلب الخام بما فيها التوكنات وكلمات المرور في السجلات',
            en: 'Logging raw `req.headers` and `req.body` into centralized log storage',
          },
          outcome: 'compromised',
          systemResponse: 'SECONDARY BREACH [Credential Leak in Logs] -> Anyone with read-only log access hijacked active admin sessions!',
          analysis: {
            ckb: 'لۆگەکان دەچنە لای تیمی پشتگیری و خزمەتگوزاری دەرەکی؛ ئەگەر توکنی `Authorization` یان `Cookie` یان `password` بچێتە ناو لۆگەوە، خودی سیستەمی چاودێرییەکەت دەبێتە گەنجینەی دزینی هەژمار!',
            kmr: 'ئەگەر توکن و پەیڤێن نهێنی بچنە ناڤ لۆگان، هەر کەسێ مافێ خاندنا لۆگان هەبیت دشێت هەژماران بدزیت!',
            ar: 'تسجيل التوكنات وكلمات المرور يحوّل نظام السجلات نفسه إلى مصدر اختراق خطير.',
            en: 'Logging raw `Authorization`, `Cookie`, or `password` fields turns read-only observability dashboards into credential goldmines.',
          },
        },
        {
          id: 'soc-reboot-wipe',
          inputPreview: 'Incident Response: Immediately delete compromised VM & wipe disk before capturing memory/logs!',
          label: {
            ckb: 'لە کاتی بینینی هاکدا: یەکسەر سڕینەوەی سێرڤەرەکە پێش هەڵگرتنی بەڵگە و داخستنی کەلێنەکە!',
            kmr: 'ژێبرنا بلەز یا سێرڤەری بەری وەرگرتنا بەلگەیان و زانینا ڕێکا هاتنەژوورێ',
            ar: 'حذف الخادم المخترق فوراً قبل عزل الشبكة وحفظ الأدلة الجنائية ومعرفة الثغرة!',
            en: 'Wiping the server immediately before network containment and forensic snapshot!',
          },
          outcome: 'warning',
          systemResponse: 'FORENSIC BLINDNESS -> Attacker re-entered 10 minutes later because root entry vector was destroyed with the logs!',
          analysis: {
            ckb: 'لە ستانداردی NIST DFIR دا، یەکەم هەنگاو **Containment (دابڕینی تۆڕ و وەستاندنی کلیلە دزراوەکان)** و وەرگرتنی Snapshotـی دیسک و میمۆرییە، تا بزانیت هێرشبەر *لە کوێوە* هاتووەتە ژوورەوە و تا چەند داتای بردووە!',
            kmr: 'ئەگەر بەلگەیان ژێببەی تۆ نزانی هێرشبەر د کیژان کەلێنێ ڕا هاتییە و دێ جارەکا دی زڤڕیتەڤە!',
            ar: 'تدمير الأدلة يمنع معرفة نقطة الدخول الأصلية، مما يسمح للمهاجم بالعودة فور تشغيل الخادم الجديد.',
            en: 'Destroying evidence before snapshotting leaves the root vulnerability unknown—guaranteeing repeat compromise.',
          },
        },
        {
          id: 'soc-nist-ir',
          inputPreview: 'Redacted JSON Logs -> Detect Credential-Stuffing + BOLA spike -> Isolate Container + Rotate Keys + Disk Snapshot + Patch Root Cause',
          label: {
            ckb: 'لۆگی JSONـی پاککراوە + یاسای SIEM + دابڕینی تۆڕ (Contain) + هەڵگرتنی Snapshot + گۆڕینی کلیل و پینەکردن',
            kmr: 'لۆگێن JSON یێن پاک + دابڕینا تۆڕێ + Snapshot + گوهۆڕینا کلیلان و چارەسەرکرنا ڕەهێ',
            ar: 'سجلات مهيكلة منقّاة + عزل الشبكة + لقطة جنائية + تدوير الأسرار وإغلاق الثغرة الجذرية',
            en: 'Redacted JSON telemetry + Network Containment + Forensic Snapshot + Key Rotation & Root Patch',
          },
          outcome: 'blocked',
          systemResponse: 'CONTAINED & ERADICATED [NIST SP 800-61 Lifecycle] -> Dwell time reduced to 90 seconds; forensic timeline preserved.',
          analysis: {
            ckb: 'ئەمە چوارچێوەی زێڕینی وەڵامدانەوەی ڕووداوە (Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Lessons Learned).',
            kmr: 'ئەڤە ڕێکارا فەرمی یا جیهانی (NIST SP 800-61) یە بۆ کۆنترۆڵکرنا هەر هێرشەکا سایبەر.',
            ar: 'هذا هو التطبيق الاحترافي لدورة استجابة الحوادث وفق معيار NIST SP 800-61.',
            en: 'Executes the NIST SP 800-61 Incident Response lifecycle cleanly: rapid detection, blast-radius containment, forensic preservation, and root-cause eradication.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'بۆ ئەوەی هێرشبەر نەتوانێت بە ناردنی هێڵی نوێ (`\\n`) دێڕی لۆگی ساختە لەناو فایلی چاودێریدا دروست بکات (Log Injection) و هیچ نهێنییەکیش دزە نەکات، کام فەنکشن دروستە؟',
        kmr: 'کیژان فەنکشن ڕێگریێ ل Log Injection و دزەکرنا نهێنییان د ناڤ لۆگان دا دکەت؟',
        ar: 'أي دالة تمنع حقن السجلات (Log Injection) وتسرب الأسرار في آن واحد؟',
        en: 'Which audit logger prevents both CRLF Log Injection and accidental credential leakage?',
      },
      vulnerableSnippet: `fs.appendFileSync('audit.log', \`User \${req.body.username} failed login with \${JSON.stringify(req.body)}\\n\`);`,
      choices: [
        {
          id: 'so1',
          code: `// Emit single-line JSON.stringify({ ts, requestId, event: 'login_failed', username: String(u).slice(0,80), ip }) — explicitly omitting password/token fields`,
          isCorrect: true,
          feedback: {
            ckb: 'تەواو دروستە! `JSON.stringify` خۆکارانە هەموو کارەکتەرێکی `\\n` و `\\r` دەگۆڕێت بۆ دەقی بێزیان (ڕێگری لە Log Forgery) و تەنها کێڵگە ڕێگەپێدراوەکان تۆمار دەکات.',
            kmr: 'زۆر باشە! `JSON.stringify` کارەکتەرێن هێلا نوی بێزیان دکەت و نهێنییان تۆمار ناکەت.',
            ar: 'ممتاز! التسجيل بصيغة JSON مهيكل مع انتقاء الحقول الآمنة يمنع تزوير السجلات وتسريب كلمات المرور.',
            en: 'Spot on! Single-line structured `JSON.stringify` escapes `\\r\\n` control characters automatically while an explicit allowlist prevents secret leaks.',
          },
        },
        {
          id: 'so2',
          code: `console.log(\`Failed: \${req.body.username}\`, req.headers);`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! `req.headers` کۆکی دانیشتن و توکنی `Authorization`ـی تێدایە و دەیانخاتە ناو لۆگەوە!',
            kmr: 'شاشە! `req.headers` کۆکی و توکنێن نهێنی ئاشکرا دکەت!',
            ar: 'خطأ! طباعة `req.headers` تسرب الكوكيز وتوكنات المصادقة في السجلات.',
            en: 'Unsafe! Dumping `req.headers` leaks `Cookie` and `Authorization` bearer tokens straight into log storage.',
          },
        },
        {
          id: 'so3',
          code: `// Disable all error and auth logging in production to save disk space`,
          isCorrect: false,
          feedback: {
            ckb: 'کوێربوونی تەواو (OWASP A09)! بێ لۆگی ئەمنی، هێرشبەر دەتوانێت بۆ چەندین مانگ لەناو سێرڤەرەکەت بمێنێتەوە بێ ئەوەی پێی بزانیت.',
            kmr: 'شاشە! بێ لۆگێن ئەمنی تۆ چ هێرشان نابینی (OWASP A09).',
            ar: 'خطأ فادح (OWASP A09)! غياب التسجيل يجعل المنصة عمياء تماماً أمام الاختراقات.',
            en: 'Direct OWASP A09 violation! Zero telemetry leaves defenders completely blind during active breaches.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-15',
      question: {
        ckb: 'بۆچی پێویستە لۆگە ئەمنییەکان (Audit Logs) بنێردرێن بۆ سێرڤەر یان سەتڵێکی جیاوازی Append-Only (تەنها-زیادکردن)؟',
        kmr: 'بۆچی دڤێت لۆگێن ئەمنی بۆ جهەکێ جودا یێ Append-Only بهێنە هنارتن؟',
        ar: 'لماذا يجب إرسال سجلات التدقيق الأمني فوراً إلى مخزن خارجي للإضافة فقط (Append-Only)؟',
        en: 'Why must production security audit logs be streamed off-host to an immutable, append-only storage bucket?',
      },
      options: [
        { ckb: 'چونکە یەکەم کاری هێرشبەر دوای داگیرکردنی سێرڤەر سڕینەوەی لۆگە ناوخۆییەکانە (`rm -rf /var/log/*`) بۆ شاردنەوەی شوێنپێی خۆی!', kmr: 'دا کو هێرشبەر پشتی هاتنەژوورێ نەشێت بەلگە و شوێنپێیێن خۆ ژێببەت', ar: 'لأن أول ما يفعله المهاجم بعد اختراق الخادم هو مسح السجلات المحلية لإخفاء آثاره', en: 'Attackers immediately wipe local `/var/log` files upon gaining root to erase forensic evidence and timelines' },
        { ckb: 'بۆ جوانکردنی ڕووکاری ماڵپەڕ', kmr: 'بۆ جوانکرنا دیزاینێ', ar: 'لتحسين شكل الموقع', en: 'To improve CSS rendering speed' },
        { ckb: 'چونکە داتابەیس ناتوانێت دەق خەزن بکات', kmr: 'داتابەیس دەقی ناخوینیت', ar: 'لأن قواعد البيانات لا تحفظ النصوص', en: 'Because Linux disks cannot store JSON' },
        { ckb: 'تەنها بۆ کەمکردنەوەی خێرایی ئینتەرنێت', kmr: 'بۆ کێمکرنا لەزاتیێ', ar: 'لتقليل سرعة الشبكة', en: 'To throttle network bandwidth' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'کاتێک لۆگەکان لە چرکەی دروستبووندا دەچنە سەتڵێکی دەرەکی کە کۆنتەینەرەکە تەنها مافی `Write/Append`ی هەیە (نەک `Delete`)، هێرشبەر هەرگیز ناتوانێت مێژووی کردارەکانی بسڕێتەوە.',
        kmr: 'مۆلەتا Append-Only ڕێکێ نادەت هێرشبەر تۆمارێن کەڤن بگوهۆڕیت یان ژێببەت.',
        ar: 'التخزين المنفصل بصلاحية الإضافة فقط يمنع المهاجم من طمس الأدلة حتى لو سيطر على الخادم.',
        en: 'Write-only / WORM off-host log shipping guarantees forensic integrity even under full host compromise.',
      },
    },
    translations: {
      ckb: {
        title: 'ئەندازیاری SOC، ڕاوکردنی هەڕەشە لە SIEM و وەڵامدانەوەی ڕووداو (DFIR)',
        subtitle: 'بنیاتنانی چاو و ڕاداری ئەمنی (Blue Team) بۆ دۆزینەوە و وەستاندنی هێرش لە چرکەکانی یەکەمدا.',
        whyItMatters20x: {
          headline: 'بۆچی زۆرترین هەلی کاری سایبەر سکیورتی لە کوردستان، عێراق و جیهان لە بواری SOC / Blue Team دایە؟',
          realWorldImpact: 'هەموو بانکێک، کۆمپانیایەکی پەیوەندیکردن (Telecom) و دامەزراوەیەکی گەورە تیمی ٢٤ کاتژمێری SOCـی هەیە! بەبێ تۆمارکردنی ئەمنی دروست و یاسای SIEM، تێکڕای کاتی مانەوەی هێرشبەر لەناو تۆڕەکاندا زیاتر لە ٢٠٠ ڕۆژ دەبێت!',
          careerValue: 'شارەزابوون لە Structured Logging، نووسینی یاسای دۆزینەوە (Sigma Rules)، و قۆناغەکانی NIST Incident Response ئامادەت دەکات بۆ کاری SOC Analyst Tier 1/2/3 و Detection Engineer.',
          whoNeedsThis: ['فێرخوازانی خوازیاری کاری SOC Analyst لە بانک و تەلەکۆم', 'ئەندازیارانی Backend و SRE', 'بەڕێوەبەرانی ئاسایشی سیستەم'],
        },
        deepConcept:
          'پاراستن بەبێ بینین مەحاڵە ("You cannot defend what you cannot see").\n\nئەندازیاری چاودێری ئەمنی (Detection Engineering) لەسەر ٤ بنەما وەستاوە:\n1. **چی تۆمار دەکەین؟** شکست و سەرکەوتنی چوونەژوورەوە، گۆڕینی تێپەڕەوشە/MFA، هەوڵی شکستهاتووی دەسەڵات (403/BOLA)، گۆڕینی ڕۆڵ و پلان، و کردارەکانی ئەدمین — هەمووی بە فۆرماتی JSONـی یەکگرتوو بە `requestId`.\n2. **چی هەرگیز تۆمار ناکەین؟** تێپەڕەوشە، توکنی JWT/Session، کۆدی CVV یان کلیلی API!\n3. **SIEM & Correlation**: کۆکردنەوەی لۆگەکان لە سەتڵێکی نەگۆڕ (Immutable WORM/Append-Only) و بەستنەوەی ڕووداوەکان (بۆ نموونە: ٥٠ شکستی چوونەژوورەوە + ١ سەرکەوتن + داواکاری گۆڕینی ئیمێل = Account Takeover Alert!).\n4. **NIST SP 800-61 DFIR**: ئامادەکاری -> دۆزینەوە و شیکارکردن -> دابڕین (Containment) و پاراستنی بەڵگە -> بنبڕکردن و گەڕاندنەوە -> ڕاپۆرتی وانەوەرگرتن.',
        attackAnatomy: [
          'هێرشبەر بە هێواشی (Low-and-Slow) کار دەکات بۆ ئەوەی ئاگادارکردنەوە سادەکان نەتەقێنێتەوە.',
          'پاش دەستگەیشتن بە سێرڤەر، یەکسەر هەوڵی سڕینەوەی فایلی لۆگی ناوخۆیی یان دروستکردنی دێڕی ساختە (Log Injection) دەدات.',
        ],
        defenseBlueprint: [
          'دروستکردنی فەنکشنی ناوەندیی `logSecurityEvent` بە فلتەری خۆکاری سڕینەوەی کێڵگە نهێنییەکان (Redaction).',
          'گواستنەوەی ڕاستەوخۆی لۆگەکان بۆ سیستەمی دەرەکی بە مۆڵەتی Append-Only.',
          'نووسینی پلانی ئامادەکراوی وەڵامدانەوە (Incident Runbook): کێ کلیلەکان دەگۆڕێت؟ چۆن کۆنتەینەر دادەبڕدرێت؟ چۆن Snapshot دەگیرێت؟',
        ],
        socDetectionRule: 'Correlation Rule: `failed_logins >= 10` لە ماوەی ٥ خولەک + `login_success` لە وڵات/ASNـی نوێ + `api_key_created` لە ماوەی ٢ خولەکدا => تەقاندنەوەی زەنگی P1 و داخستنی کاتیی دانیشتن!',
        commonMistakes: [
          'چاپکردنی `console.log(req)` لە پڕۆدەکشن کە توکن و تێپەڕەوشەی هەمووان ئاشکرا دەکات.',
          'کۆکردنەوەی تەواوی لۆگەکان بەبێ دانانی هیچ Alertـێک کە کەس نایانخوێنێتەوە تا دوای کارەساتەکە.',
        ],
        executiveTakeaway: 'لۆگی پێکهاتەدار و پاککراوە لە نهێنی تۆمار بکە، لە دەرەوەی سێرڤەر بە نەگۆڕی هەڵیبگرە، و پلانی دابڕینی خێرات ئامادە بێت.',
      },
      kmr: {
        title: 'ئەندازیارییا SOC، ڕاوکرنا هەڕەشەیان د SIEM دا و بەرسڤدانا ڕوودانان (DFIR)',
        subtitle: 'ئاڤاکرنا سیستەمێ چاڤدێرییا Blue Team بۆ دیتن و ڕاوەستاندنا هێرشان د چرکەیێن ئێکێ دا.',
        whyItMatters20x: {
          headline: 'بۆچی پتریا دەلیڤەیێن کاری یێن سایبەر سکیورتی ل بانک و کۆمپانیێن تەلەکۆمێ د بەشێ SOC دانە؟',
          realWorldImpact: 'بێ لۆگێن ئەمنی و SIEM، هێرشبەر دشێن هەیڤان د ناڤ تۆڕێ دا بمینن بێ کو کەس پێ بزانیت.',
          careerValue: 'شارەزایی د Structured Logging و یاسایێن SIEM و NIST Incident Response تە ئامادە دکەت بۆ کارێ SOC Analyst.',
          whoNeedsThis: ['فێرخوازێن خوازیارێ کارێ SOC و Blue Team', 'ئەندازیارێن Backend و SRE', 'ڕێڤەبەرێن ئاسایشێ'],
        },
        deepConcept:
          'هەمی ڕوودانێن ئەمنی ب فۆرماتا JSON یا پاککری ژ نهێنییان تۆمار بکە، راستەوخۆ بنێرە بۆ عەمبارەکا Append-Only یا دەرڤە، و ل دویڤ قۆناغێن NIST SP 800-61 بەرسڤا هێرشان بدە.',
        attackAnatomy: [
          'بزافا هێرشبەری بۆ ژێبرنا لۆگێن ناڤخۆیی یان نڤیسینا دێڕێن ساختە د ناڤ لۆگان دا.',
        ],
        defenseBlueprint: [
          'سڕینا خۆکار یا کێڵگەیێن نهێنی (Redaction) بەری نڤیسینا لۆگی.',
          'پاراستنا بەلگەیان ب Snapshot و دابڕینا تۆڕێ بەری ژێبرنا سێرڤەری.',
        ],
        socDetectionRule: 'گرێدانا شکستیێن چووناژوورێ دگەل چووناژوورەکا سەرکەفتی ژ شوێنەکێ نەناس و گوهۆڕینا هەستیار د ٢ خولەکان دا.',
        commonMistakes: ['تۆمارکرنا پەیڤا نهێنی یان توکنان د لۆگان دا.', 'ژێبرنا سێرڤەری بەری وەرگرتنا بەلگەیێن DFIR.'],
        executiveTakeaway: 'لۆگێن JSON یێن بێ-نهێنی بنڤیسە، ب نەگۆڕی ل دەرڤەی سێرڤەری بپارێزە و یاسایێن ئاگەهدارکرنا ژیر دابنێ.',
      },
      ar: {
        title: 'هندسة مراكز SOC، صيد التهديدات في SIEM والاستجابة للحوادث (DFIR)',
        subtitle: 'بناء منظومة الرصد الأمني (Blue Team) لكشف الهجمات وعزلها جنائياً في ثوانٍ.',
        whyItMatters20x: {
          headline: 'لماذا يتركز أكبر طلب وظيفي للأمن السيبراني في البنوك وشركات الاتصالات حول محللي SOC؟',
          realWorldImpact: 'غياب السجلات المهيكلة والتنبيهات الذكية يترك المهاجمين داخل الشبكات لأشهر دون اكتشاف.',
          careerValue: 'إتقان هندسة الرصد وقواعد SIEM ودورة NIST للاستجابة للحوادث يؤهلك مباشرة لوظائف SOC Analyst و Detection Engineer.',
          whoNeedsThis: ['الراغبون في وظائف SOC والفريق الأزرق', 'مهندسو الخلفية والموثوقية SRE', 'مديرو أمن المعلومات'],
        },
        deepConcept:
          'سجّل الأحداث الأمنية بصيغة JSON مهيكلة بعد تنقية كافة الأسرار، انقلها فورياً إلى مخزن خارجي للإضافة فقط (Append-Only)، وطبّق دورة NIST SP 800-61 (العزل وحفظ الأدلة الجنائية قبل التطهير والاستعادة).',
        attackAnatomy: [
          'محاولة المهاجم مسح السجلات المحلية أو حقن أسطر مضللة لإخفاء مسار الاختراق.',
        ],
        defenseBlueprint: [
          'بناء طبقة تسجيل موحدة تحذف التوكنات وكلمات المرور تلقائياً.',
          'أخذ لقطة جنائية وعزل الشبكة وتدوير المفاتيح قبل إعادة بناء الخادم.',
        ],
        socDetectionRule: 'ربط محاولات الدخول الفاشلة بنجاح مفاجئ من موقع غير معتاد متبوعاً بإجراء حساس.',
        commonMistakes: ['تسجيل رؤوس المصادقة وكلمات المرور في السجلات.', 'حذف الجهاز المخترق قبل معرفة الثغرة الجذرية.'],
        executiveTakeaway: 'لا يمكن حماية ما لا تراه: ابنِ سجلات JSON منقّاة وغير قابلة للمسح مع خطة استجابة جاهزة.',
      },
      en: {
        title: 'OWASP A09: SOC Detection Engineering, SIEM Threat Hunting & DFIR',
        subtitle: 'Design tamper-evident telemetry, correlation rules, and NIST incident response workflows.',
        whyItMatters20x: {
          headline: '20x Value Audit: The Backbone of Enterprise Blue Teams, Banks & Telecom SOCs',
          realWorldImpact: 'Without redacted structured logging and real-time SIEM correlation, attacker dwell time stretches for months—or worse, unredacted logs leak active bearer tokens to insiders.',
          careerValue: 'Directly prepares learners for high-demand SOC Analyst, Detection Engineer, and Incident Responder (DFIR) roles globally and regionally.',
          whoNeedsThis: ['Aspiring SOC Analysts & Blue Teamers', 'SRE & Backend Engineers', 'Security Operations Leads'],
        },
        deepConcept:
          'Effective Blue Team engineering combines four pillars: (1) Structured JSON security event logging (`requestId`, `actorUid`, action, outcome); (2) Strict secret/PII redaction preventing secondary log breaches and CRLF log injection; (3) Off-host immutable WORM/append-only log streaming with behavioral SIEM correlation; (4) NIST SP 800-61 Incident Response (Contain & Snapshot first, then Eradicate, Rotate Keys, and Patch Root Cause).',
        attackAnatomy: [
          'Adversaries inject CRLF fake log entries or run `rm -rf /var/log/*` immediately after privilege escalation.',
        ],
        defenseBlueprint: [
          'Emit single-line redacted JSON telemetry streamed immediately to write-only off-host storage.',
          'Follow incident runbooks: isolate network & capture forensic disk/memory snapshots before rebuilding hosts.',
        ],
        socDetectionRule: 'Correlate burst auth failures -> anomalous ASN login success -> immediate privilege/API-key mutation into an automated P1 containment alert.',
        commonMistakes: ['Dumping raw `req.headers` / `req.body` into logs.', 'Wiping a compromised instance before capturing forensic evidence of the entry vector.'],
        executiveTakeaway: 'Stream redacted JSON telemetry to immutable storage, correlate high-signal attack chains, and contain before wiping.',
      },
    },
  },
  {
    id: 'cyber-16',
    order: 16,
    tierId: 'tier-4',
    domain: 'soc-dfir',
    difficulty: 'advanced',
    estimatedMinutes: 23,
    xpReward: 205,
    owaspRef: 'ISO 29147 / CVSS 4.0 · Authorized Pentesting, SAST/DAST & Bug Bounty Mastery',
    recommendedTier: 'pro',
    codeLanguage: 'markdown',
    vulnerableCode: `<!-- ❌ UNETHICAL / REJECTED BUG REPORT (Out-of-Scope + Destructive + Vague) -->
Subject: URGENT!! YOUR SITE IS HACKED!!
I ran an automated flood scanner against your main customer database outside scope,
dropped a test table to prove SQLi, and demand $5,000 before telling you where!`,
    secureCode: `<!-- ✅ WORLD-CLASS ETHICAL SECURITY REPORT (Authorized Scope + Minimal PoC + Patch) -->
## Title: Tenant BOLA in \`GET /api/v2/exports/:id\` Exposes Cross-Org Billing CSVs
- **Scope & Authorization**: Verified in-scope asset \`api.sandbox.example.com\` per VDP policy
- **Severity**: High (CVSS 8.1 — AV:N/AC:L/PR:L/UI:N/C:H/I:N/A:N)
- **Safe Reproduction**: Created two owned test accounts (Org_Test_A, Org_Test_B); never accessed real customer records.
- **Root Cause**: \`ExportController.ts:48\` queries by \`exportId\` without \`AND org_id = session.orgId\`.
- **Recommended Fix**: Bind \`orgId\` in repository query + add cross-tenant regression test.`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی یاسای ئەخلاقی، هەڵسەنگاندنی مەترسی و ڕاپۆرتی Bug Bounty',
        kmr: 'تاقیگەها یاسایێن ئەخلاقی و نڤیسینا ڕاپۆرتا پڕۆفیشناڵ یا Bug Bounty',
        ar: 'مختبر قواعد الاشتباك الأخلاقي وكتابة تقارير الثغرات الاحترافية',
        en: 'Rules of Engagement (RoE) & High-Impact Triage Simulator',
      },
      scenario: {
        ckb: 'جیاوازی نێوان تاوانبارێکی سایبەر و پسپۆڕێکی ڕێزلێگیراوی جیهانی یەک هێڵی یاسایی و ئەخلاقییە: **مۆڵەتی فەرمی (Authorization & Scope)**. سێ ڕەفتاری جیاواز هەڵبسەنگێنە:',
        kmr: 'جوداهییا د ناڤبەرا تاوانبارێ سایبەر و پسپۆرێ ئەخلاقی مۆلەتا فەرمییە (Scope). ڤان سێ دۆخان ببینە:',
        ar: 'الحد الفاصل بين الجريمة الإلكترونية والهندسة الأمنية الأخلاقية هو التفويض الرسمي والنطاق (Scope). اختبر الحالات الثلاث:',
        en: 'The dividing line between cybercrime and a lucrative ethical security career is explicit written Authorization & Scope. Evaluate three scenarios:',
      },
      options: [
        {
          id: 'bb-no-auth',
          inputPreview: 'Running vulnerability scanners against a local company website that has NO Bug Bounty / VDP authorization',
          label: {
            ckb: 'تاقیکردنەوەی ماڵپەڕێک بەبێ مۆڵەتی فەرمی نووسراو یان بەرنامەی VDP/Bug Bounty',
            kmr: 'پشکنینا مالپەڕەکی بێ مۆلەتا فەرمی یا نڤیسکی',
            ar: 'فحص موقع شركة بدون تفويض رسمي مكتوب أو برنامج إفصاح معلن',
            en: 'Scanning a website without written authorization or a public VDP/Bounty policy',
          },
          outcome: 'compromised',
          systemResponse: 'ILLEGAL & UNETHICAL -> Violates cybercrime laws worldwide; risks prosecution even if intent was "to help"!',
          analysis: {
            ckb: 'یاسای زێڕینی سایبەر سکیورتی: **هەرگیز و لەژێر هیچ پاساوێکدا** تاقیکردنەوە لەسەر هیچ سیستەمێک مەکە کە مۆڵەتی فەرمی نووسراوت نییە یان لەناو لیستی فەرمی In-Scopeـی Bug Bounty نییە!',
            kmr: 'چ جار بێ مۆلەتا فەرمی یا نڤیسکی تەنانەت ئێک داخازیا تاقیکرنێ ژی بۆ چ مالپەڕان نەهنێرە.',
            ar: 'الفحص بدون إذن رسمي جريمة قانونية حتى لو كانت النية حسنة؛ التزم دائماً بالنطاق المصرح به.',
            en: 'Never test any target without explicit written authorization or an official public In-Scope Bug Bounty/VDP policy.',
          },
        },
        {
          id: 'bb-real-data',
          inputPreview: 'In-scope Bug Bounty found IDOR -> Researcher downloads 5,000 real customer records "as proof"',
          label: {
            ckb: 'لەناو Scopeـی ڕێگەپێدراودا کەلێنێکت دۆزییەوە، بەڵام داتای کڕیاری ڕاستەقینەت دابەزاند وەک بەڵگە!',
            kmr: 'د ناڤ Scope دا تە کەلێن دیت، بەلێ تە داتایێن خەلکێ ڕاستەقینە دابەزاندن!',
            ar: 'اكتشاف ثغرة ضمن النطاق ثم سحب بيانات عملاء حقيقيين كدليل إثبات!',
            en: 'Accessing or downloading real customer records to "prove" an in-scope IDOR',
          },
          outcome: 'warning',
          systemResponse: 'POLICY VIOLATION [Bounty Forfeited / Ban] -> Stop at minimal PoC using ONLY your own two test accounts!',
          analysis: {
            ckb: 'تویژەری پڕۆفیشناڵ تەنها دوو ئەکاونتی تاقیکردنەوەی خۆی دروست دەکات (Test_A و Test_B) و لەسەر داتای خۆی دەیسەلمێنێت؛ هەر کە داتای کەسێکی ڕاستەقینەت بینی، دەستبەجێ دەوەستیت و ڕاپۆرت دەکەیت!',
            kmr: 'بتنێ ل سەر دوو هەژمارێن تاقیکرنێ یێن خۆ بسەلمینە؛ دەست درێژیێ نەکە سەر داتایێن چ کەسێن دی.',
            ar: 'أثبت الثغرة حصراً بين حسابين تجريبيين تملكهما أنت، وتوقف فوراً دون لمس بيانات أي مستخدم حقيقي.',
            en: 'Always prove access-control flaws strictly between two test accounts you own—never pivot, dump, or view real customer PII.',
          },
        },
        {
          id: 'bb-pro-report',
          inputPreview: 'Strict In-Scope Asset + Self-Owned Test Accounts PoC + Root-Cause Analysis + Remediation Code Patch',
          label: {
            ckb: 'پابەندبوون بە Scope + سەلماندن لەسەر دوو هەژماری خۆت + دیاریکردنی کاریگەری و کۆدی چارەسەر',
            kmr: 'پابەندبوون ب Scope + سەلماندنا بێزیان ل سەر هەژمارێن خۆ + نڤیسینا چارەسەریێ',
            ar: 'الالتزام الصارم بالنطاق + إثبات آمن بحساباتك التجريبية + تحليل السبب وكتابة الإصلاح',
            en: 'Strict In-Scope compliance + Safe self-account PoC + CVSS impact & remediation patch',
          },
          outcome: 'blocked',
          systemResponse: 'ACCEPTED & REWARDED [Top 1% Ethical Researcher Standard] -> Fast triage, maximum bounty/reputation, full legal safe-harbor.',
          analysis: {
            ckb: 'ئەو ڕاپۆرتەی لە ٣ خولەکدا تیمی ئەندازیاری تێدەگەیەنێت کە کەلێنەکە لە کوێیە، مەترسییەکەی چییە، و چۆن چاک دەکرێت، زووترین پەسەندکردن و بەرزترین پاداشت و ڕێز وەردەگرێت.',
            kmr: 'ڕاپۆرتا ڕوون، ئەخلاقی و دگەل کۆدێ چارەسەریێ بلندترین ڕێز و پاداشتی وەردگریت.',
            ar: 'التقرير الواضح والأخلاقي المرفق بخطوات إعادة الإنتاج والحل البرمجي يحظى بأعلى تقدير ومكافأة.',
            en: 'Clear impact demonstration on owned test accounts plus actionable remediation advice earns instant respect, safe-harbor protection, and maximum rewards.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'تیمی گەشەپێدانی کۆمپانیایەک دەیەوێت پێش بڵاوکردنەوەی هەر کۆدێک خۆکارانە کەلێنەکان بدۆزێتەوە (Shift-Left DevSecOps). کام تێکەڵە ستانداردی پیشەسازییە؟',
        kmr: 'بۆ پشکنینا خۆکار یا ئەمنی د CI/CD دا (DevSecOps)، کیژان تێکەڵە ستانداردێ جیهانییە؟',
        ar: 'لبناء منظومة فحص أمني مستمر قبل النشر (Shift-Left Security)، ما المزيج الهندسي المتكامل؟',
        en: 'Which combination establishes a complete automated Shift-Left AppSec pipeline alongside manual security reviews?',
      },
      vulnerableSnippet: `// Relying on one annual PDF checklist right after production launch`,
      choices: [
        {
          id: 'bb1',
          code: `// Secret Scanning (Gitleaks) + SAST (Semgrep) + SCA (Lockfile Audit/Trivy) + DAST staging probes + Manual Architecture/Logic Pentest`,
          isCorrect: true,
          feedback: {
            ckb: 'تەواو و بێ کەموکوڕی! ئامرازە خۆکارەکان (Gitleaks, Semgrep, SCA, DAST) هەڵە دووبارەکان دەگرن، و پشکنینی دەستیی مرۆڤیش کەلێنەکانی لۆژیک و BOLA دەدۆزێتەوە.',
            kmr: 'تەمام دروستە! تێکەڵکرنا SAST، SCA، Secret Scanning و پشکنینا دەستی یا لۆژیکێ قەڵغانەکا تەمام چێدکەت.',
            ar: 'تكامل مثالي! الأدوات الآلية تلتقط الأنماط المعروفة والأسرار، والتدقيق البشري يكشف ثغرات المنطق والصلاحيات.',
            en: 'Complete Defense-in-Depth! Automated gates catch secrets, dependency CVEs, and unsafe sinks on every PR, freeing humans to audit business logic and BOLA.',
          },
        },
        {
          id: 'bb2',
          code: `// Install an antivirus on the developer laptop only`,
          isCorrect: false,
          feedback: {
            ckb: 'ئەنتی-ڤایرۆس ناتوانێت کەلێنی IDOR، SQLi یان Race Condition لە کۆدی سێرڤەرەکەتدا بدۆزێتەوە!',
            kmr: 'ئەنتی-ڤایرۆس کەلێنێن کۆدێ وێب و API نابینیت!',
            ar: 'مضاد الفيروسات لا يكتشف ثغرات الصلاحيات أو المنطق البرمجي في كود التطبيق.',
            en: 'Endpoint antivirus does not audit custom application logic, BOLA, or cloud IAM rules.',
          },
        },
        {
          id: 'bb3',
          code: `// Obfuscate frontend JavaScript variable names and skip backend checks`,
          isCorrect: false,
          feedback: {
            ckb: 'تێکدانی ناوی گۆڕاوەکانی JS (Minification/Obfuscation) هیچ کەلێنێکی سێرڤەر و API ناشارێتەوە!',
            kmr: 'شاردنەوەیا ناڤێن JS چ کەلێنێن API چارەسەر ناکەت!',
            ar: 'تشويش كود الواجهة الأمامية لا يوفر أي حماية حقيقية لواجهات الخادم.',
            en: 'Frontend JS obfuscation offers zero backend security.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-16',
      question: {
        ckb: 'جیاوازی نێوان SAST (وەک Semgrep) و DAST (وەک OWASP ZAP) چییە؟',
        kmr: 'جوداهییا د ناڤبەرا SAST و DAST دا چییە؟',
        ar: 'ما الفرق بين فحص SAST وفحص DAST في أمن التطبيقات؟',
        en: 'What is the core distinction between SAST and DAST in Application Security testing?',
      },
      options: [
        { ckb: 'SAST کۆدی سەرچاوە (Source Code) دەپشکنێت پێش کارپێکردن (White-box)، بەڵام DAST ئەپڵیکەیشنەکە لە کاتی کارکردندا لە دەرەوە بە داواکاری HTTP تاقی دەکاتەوە (Black-box)', kmr: 'SAST کۆدێ سەرچاوە دپشکنیت، بەلێ DAST ئەپێ زیندی ژ دەرڤە تاقی دکەت', ar: 'يفحص SAST الكود المصدري ساكناً، بينما يختبر DAST التطبيق أثناء تشغيله عبر طلبات الشبكة', en: 'SAST analyzes source code/AST statically (white-box), whereas DAST probes the running application over HTTP (black-box)' },
        { ckb: 'SAST تەنها بۆ ڕەنگەکانە', kmr: 'بتنێ بۆ ڕەنگانە', ar: 'SAST مخصص للألوان', en: 'SAST only checks CSS contrast' },
        { ckb: 'DAST تەنها بۆ چاپکەرە', kmr: 'بتنێ بۆ پرێنتەرانە', ar: 'DAST خاص بالطابعات', en: 'DAST only audits printers' },
        { ckb: 'هەردووکیان هەمان شتن', kmr: 'هەردوو ئێک تشتن', ar: 'لا فرق بينهما', en: 'They are identical' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'پڕۆژەی پیشەیی هەردووکیان پێکەوە لەگەڵ SCA (پشکنینی پاکێجەکان) و پشکنینی دەستیی مرۆڤ بەکاردەهێنێت.',
        kmr: 'SAST د ناڤ کۆدی دا دگەڕیت و DAST هێدەر و ڕەفتارا سێرڤەرێ زیندی دپشکنیت.',
        ar: 'يكمل SAST و DAST بعضهما: الأول يفحص بنية الكود الداخلي والثاني يفحص سلوك الخادم والترويسات وقت التشغيل.',
        en: 'SAST catches unsafe code sinks directly in pull requests, while DAST validates runtime headers, routing, and server misconfigurations.',
      },
    },
    translations: {
      ckb: {
        title: 'پشکنینی ئەمنی یاسایی، DevSecOps (SAST/DAST) و ڕێبازی Bug Bounty',
        subtitle: 'چۆن زانیارییەکانت بە شێوەیەکی ١٠٠٪ یاسایی، ئەخلاقی و پیشەیی دەگۆڕیت بۆ کارێکی بەرز و داهاتی حەڵاڵ.',
        whyItMatters20x: {
          headline: 'بۆچی ئەخلاق، پابەندبوون بە یاسا و توانای ڕاپۆرتنووسین نیوەی سەرکەوتنی هەر پسپۆڕێکی سایبەرە؟',
          realWorldImpact: 'زۆر گەنجی بەهرەمەند بەهۆی نەزانینی سنووری یاسایی (Rules of Engagement) داهاتووی خۆیان دەخەنە مەترسییەوە، لە کاتێکدا هەمان بەهرە لە چوارچێوەی ڕێگەپێدراوی گرێبەستی Pentest و پلاتفۆرمەکانی HackerOne/Bugcrowd دەتکاتە ئەندازیارێکی جیهانی ڕێزلێگیراو!',
          careerValue: 'فێربوونی هەڵسەنگاندنی CVSS، بەکارهێنانی Semgrep (SAST)، و نووسینی ڕاپۆرتی ئەندازیاری پاک کە Root Cause و کۆدی چارەسەری تێدایە، کلیلی وەرگرتنی کار و خەڵاتی فەرمییە.',
          whoNeedsThis: ['هەموو فێرخوازێکی سایبەر سکیورتی', 'تویژەرانی یاسایی Bug Bounty', 'سەرپەرشتیارانی تیمی گەشەپێدان'],
        },
        deepConcept:
          'پشکنینی ئەمنی پیشەیی لەسەر ٣ پایە وەستاوە:\n1. **مۆڵەت و سنووری یاسایی (Rules of Engagement & Safe Harbor)**: تەنها و تەنها لەسەر ئەو دۆمەین و سیستەمانە کار بکە کە گرێبەستی فەرمی نووسراوت لەگەڵیان هەیە یان بە ڕوونی لە سیاسەتی VDP / Bug Bounty وەک `In-Scope` دیاری کراون. هەرگیز هێرشی پەکخستن (DoS)، فیشینگی کارمەندان، یان دەستکاریکردنی داتای بەکارهێنەرانی تر ئەنجام مەدە.\n2. **ئۆتۆمەیشنی Shift-Left**: بەستنەوەی Gitleaks (نهێنییەکان)، Semgrep (SAST)، Trivy/npm-audit (SCA) و پشکنینی هێدەرەکان (DAST) بە هەموو Pull Requestـێکەوە.\n3. **ڕاپۆرتنووسینی کاریگەر**: ڕاپۆرتێکی نایاب دەبێت لە ٦٠ چرکەدا بە وەرگر بڵێت: کەلێنەکە چییە؟ کاریگەرییە ڕاستەقینەکەی چییە (CVSS)؟ چۆن بە ٣ هەنگاوی سەلامەت دووبارە دەکرێتەوە؟ و کام دێڕە کۆد چاکی دەکات؟',
        attackAnatomy: [
          'پێش هەر پشکنینێک: خوێندنەوەی وردی Scope، دروستکردنی ئەکاونتی تاقیکردنەوەی تایبەت بە خۆت، و تێگەیشتن لە تەلارسازی ئەپەکە.',
          'بەدواکەوتنی لۆژیکی کارکردنی داتا لەبری تەقاندنی کوێرانەی ئامرازی خۆکار کە تەنها ژاوەژاو دروست دەکات.',
        ],
        defenseBlueprint: [
          'بڵاوکردنەوەی فایلی ستانداردی `/.well-known/security.txt` (RFC 9116) لەسەر ماڵپەڕەکەی خۆت تا تویژەرانی دڵسۆز بتوانن بە ڕێگایەکی فەرمی پەیوەندیت پێوە بکەن.',
          'جێگیرکردنی پشکنینی SAST + SCA + Secret Scan لەناو CI/CD.',
        ],
        socDetectionRule: 'جیاکردنەوەی ترافیکی تاقیکردنەوەی فەرمی (Authorized Researcher Header / Dedicated Staging Env) لە هێرشی دەرەکی.',
        commonMistakes: [
          'تاقیکردنەوەی سیستەمی بێ مۆڵەت بە بیانووی «ویستم یارمەتییان بدەم!».',
          'ناردنی ڕاپۆرتی کۆپیکراوی سکانەرەکان بێ سەلماندنی کاریگەری ڕاستەقینە (False Positives / BegBounty).',
        ],
        executiveTakeaway: 'هێزی ڕاستەقینەی سایبەر لە ئەخلاق و مۆڵەتی یاساییدایە: تەنها لەناو Scope کار بکە، هیچ زیانێک مەگەیەنە، و هەمیشە چارەسەری ئەندازیاری پێشکەش بکە.',
      },
      kmr: {
        title: 'پشکنینا ئەمنی یا یاسایی، DevSecOps (SAST/DAST) و ڕێبازا Bug Bounty',
        subtitle: 'چاوا زانینا خۆ ب شێوەیەکێ ١٠٠٪ یاسایی و ئەخلاقی دکەیە پیشەیەکا جیهانی و سەربڵند.',
        whyItMatters20x: {
          headline: 'بۆچی پابەندبوون ب مۆلەتا یاسایی و ڕاپۆرتنڤیسینا زانستی نیڤا سەرکەفتنێ یە؟',
          realWorldImpact: 'کارکرن بێ مۆلەت تاوانەکا یاساییە، بەلێ کارکرن د ناڤ Scope ێ فەرمی یێ Pentest و Bug Bounty دا پیشەیەکا ڕێزلێگرتی و پڕداهاتە.',
          careerValue: 'زانینا CVSS، Semgrep SAST و نڤیسینا ڕاپۆرتا ئەندازیاری دەرگەهێ کارێ فەرمی ل کۆمپانیان ڤەدکەت.',
          whoNeedsThis: ['هەمی فێرخوازێن سایبەر سکیورتی', 'لێکۆلەرێن Bug Bounty', 'سەرپەرشتێن تیمێن پرۆگرامسازیێ'],
        },
        deepConcept:
          'یاسایا ئێکێ: چ جار د دەرڤەی Scope و مۆلەتا نڤیسکی تاقیکرنێ نەکە. یا دووێ: SAST و SCA و Gitleaks د CI/CD دا گرێبدە. یا سێیێ: ڕاپۆرتێ ب کورتی دگەل سەلماندنا بێزیان ل سەر هەژمارا خۆ و کۆدێ چارەسەریێ پێشکێش بکە.',
        attackAnatomy: [
          'خاندنا ورد یا Scope، چێکرنا هەژمارێن تاقیکرنێ یێن خۆ و پشکنینا دەستی یا لۆژیکا ئەپی.',
        ],
        defenseBlueprint: [
          'دانانا فایلا ستاندارد `/.well-known/security.txt` بۆ وەرگرتنا ڕاپۆرتێن بەرپرسیارانە.',
          'پشکنینا خۆکار یا کۆد و پاکێجان د هەمی گوهۆڕینەکا نوی دا.',
        ],
        socDetectionRule: 'دیارکرنا هێدەرێ تایبەت یان ژینگەها Staging بۆ تاقیکرنێن ڕێپێدایی.',
        commonMistakes: ['تاقیکرنا مالپەڕێن بێ مۆلەت.', 'هنارتنا دەرئەنجامێن سکانەران بێ پشتڕاستکرن.'],
        executiveTakeaway: 'ئەخلاق و مۆلەتا یاسایی بنگەهێ پیشەیێ نە: د ناڤ Scope دا بمینە و هەردەم بەشێ چارەسەریێ بە.',
      },
      ar: {
        title: 'اختبار الاختراق المصرح به، أتمتة DevSecOps ومنهجية Bug Bounty',
        subtitle: 'تحويل المهارة التقنية إلى مسيرة مهنية قانونية وأخلاقية عالية القيمة عالمياً.',
        whyItMatters20x: {
          headline: 'لماذا يُعد الالتزام القانوني وجودة التقرير الهندسي مفتاح النجاح المستدام؟',
          realWorldImpact: 'الفحص غير المصرح به يعرّض للمساءلة القانونية، بينما يفتح العمل المنهجي ضمن نطاق التفويض وبرامج المكافآت آفاقاً مهنية ومالية مرموقة.',
          careerValue: 'الجمع بين أدوات SAST/DAST وتقييم CVSS وكتابة تقارير الإصلاح الدقيقة مهارة أساسية لكل مستشار أمني.',
          whoNeedsThis: ['متعلمو الأمن السيبراني', 'باحثو الثغرات الأخلاقيون', 'قادة الفرق الهندسية'],
        },
        deepConcept:
          'يرتكز العمل الاحترافي على ثلاثة أعمدة: التفويض الرسمي الصارم (Rules of Engagement)، دمج فحوصات SAST و SCA والأسرار في CI/CD، وكتابة تقارير تثبت الأثر بأمان عبر حسابات تجريبية مع تقديم الحل الجذري.',
        attackAnatomy: [
          'مراجعة النطاق المسموح بدقة، استخدام حسابات اختبار مملوكة للباحث فقط، والتوقف فوراً عند إثبات الثغرة.',
        ],
        defenseBlueprint: [
          'نشر ملف `/.well-known/security.txt` القياسي لاستقبال البلاغات الأمنية بمسؤولية.',
          'أتمتة فحوصات Semgrep و Gitleaks و SCA مع كل طلب دمج.',
        ],
        socDetectionRule: 'تمييز حركة الفحص المصرح بها عبر ترويسات تعريف الباحث أو بيئات اختبار مخصصة.',
        commonMistakes: ['فحص أنظمة خارج النطاق بحسن نية.', 'إرسال تقارير آلية مضللة دون إثبات حقيقي.'],
        executiveTakeaway: 'التزم بالتفويض القانوني، لا تلمس بيانات المستخدمين الحقيقيين، وقدّم تقارير هندسية تبني الثقة.',
      },
      en: {
        title: 'Authorized Security Testing, Shift-Left DevSecOps & Bug Bounty Methodology',
        subtitle: 'Turn deep technical mastery into an ethical, legally protected, world-class security career.',
        whyItMatters20x: {
          headline: '20x Value Audit: Legal Safe-Harbor, Precision Triage & Engineering Trust',
          realWorldImpact: 'Unauthorized scanning violates cybercrime statutes globally, whereas disciplined in-scope testing, minimal non-destructive PoCs, and crystal-clear remediation reports unlock top salaries, consulting retainers, and bounties.',
          careerValue: 'Teaches SAST/SCA/DAST CI integration, CVSS severity scoring, RFC 9116 `security.txt` disclosure, and executive-ready vulnerability reporting.',
          whoNeedsThis: ['Every Cybersecurity Practitioner', 'Authorized Bug Bounty Researchers', 'Engineering Managers & CTOs'],
        },
        deepConcept:
          'Professional security engineering rests on three pillars: (1) Ironclad Authorization & Rules of Engagement—test strictly within explicit written scope using self-owned test accounts with zero customer data access or DoS; (2) Automated Shift-Left CI pipelines (Gitleaks + Semgrep SAST + SCA + DAST); (3) High-signal reporting pairing accurate CVSS scoring with root-cause code fixes.',
        attackAnatomy: [
          'Verify asset scope & safe-harbor terms, provision two owned test accounts, audit state transitions manually, and halt immediately upon minimal proof.',
        ],
        defenseBlueprint: [
          'Publish `/.well-known/security.txt` (RFC 9116) for coordinated vulnerability disclosure.',
          'Embed SAST, secret scanning, and dependency gates into every pull request alongside periodic manual pentests.',
        ],
        socDetectionRule: 'Coordinate authorized researcher headers/IPs with SOC runbooks to distinguish sanctioned testing from hostile reconnaissance.',
        commonMistakes: ['Probing out-of-scope targets "just to check."', 'Submitting noisy unverified scanner dumps without reproducible impact.'],
        executiveTakeaway: 'Operate strictly under authorization, never touch real user PII, automate CI baselines, and write reports engineers love fixing.',
      },
    },
  },
];
