import type { CyberLesson } from './types';

export const TIER1_FOUNDATION_LESSONS: CyberLesson[] = [
  {
    id: 'cyber-01',
    order: 1,
    tierId: 'tier-1',
    domain: 'foundations',
    difficulty: 'beginner',
    estimatedMinutes: 18,
    xpReward: 120,
    owaspRef: 'OWASP A06 · Insecure Design & STRIDE',
    recommendedTier: 'free',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ VULNERABLE DESIGN: Trusting client-supplied role & price
app.post('/api/checkout', async (req, res) => {
  const { userId, items, totalPriceIqd, isVipDiscount } = req.body;

  // Fatal flaw: Server trusts totalPriceIqd computed in the browser!
  await chargeWallet(userId, totalPriceIqd);
  await fulfillOrder(userId, items, { vip: isVipDiscount });
  res.json({ ok: true });
});`,
    secureCode: `// ✅ SECURE DESIGN (Zero-Trust Boundary + STRIDE Tampering Defense)
app.post('/api/checkout', requireAuthenticatedSession, async (req, res) => {
  const authenticatedUid = req.session.uid; // Prevents Spoofing (S)
  const { itemIds } = CheckoutSchema.parse(req.body);

  // Server recomputes price from authoritative catalog — never trusts client (T)
  const verifiedTotalIqd = await calculateAuthoritativeTotal(itemIds, authenticatedUid);
  const txId = await chargeWalletAtomic(authenticatedUid, verifiedTotalIqd);

  // Immutable audit trail prevents Repudiation (R)
  await writeTamperEvidentAuditLog({ txId, uid: authenticatedUid, amount: verifiedTotalIqd });
  res.json({ ok: true, txId });
});`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی سنووری متمانە (Trust Boundary & STRIDE Simulator)',
        kmr: 'تاقیگەها سنوورێ باوەریێ (Trust Boundary & STRIDE)',
        ar: 'مختبر حدود الثقة ونمذجة التهديدات (STRIDE)',
        en: 'Trust Boundary & STRIDE Threat Simulator',
      },
      scenario: {
        ckb: 'وا دابنێ تۆ ئەندازیاری ئاسایشی فرۆشگایەکی ئۆنلاینی. سێ داواکاری جیاواز دێنە سێرڤەر؛ کامیان نیشانی دەدات دیزاینەکە لە بنەڕەتەوە لاوازە (Insecure Design)؟ تاقیان بکەرەوە:',
        kmr: 'تو ئەندازیارێ ئاسایشا فرۆشگەهەکا ئۆنلاینی. سێ داخازی دهێنە سێرڤەری؛ کیژان لاوازییا دیزاینێ ئاشکرا دکەت؟',
        ar: 'أنت مهندس أمن لمتجر إلكتروني. اختبر الطلبات الثلاثة التالية لاكتشاف خلل التصميم الأمني عند حدود الثقة:',
        en: 'You are auditing an e-commerce checkout API. Test each simulated request against the trust boundary to see how Insecure Design fails vs. Secure-by-Design:',
      },
      options: [
        {
          id: 'opt-tamper-price',
          inputPreview: 'POST /api/checkout {"itemIds":["pro-plan"],"totalPriceIqd":1}',
          label: {
            ckb: 'ناردنی نرخی دەستکاریکراو لە وێبگەڕەوە (totalPriceIqd: 1)',
            kmr: 'هنارتنا بهایێ دەستکاریکری ژ وێبگەڕی (totalPriceIqd: 1)',
            ar: 'إرسال سعر متلاعب به من المتصفح (totalPriceIqd: 1)',
            en: 'Client-side price tampering (totalPriceIqd: 1)',
          },
          outcome: 'compromised',
          systemResponse: 'ALERT [STRIDE: Tampering] -> Vulnerable API charged 1 IQD for a 50,000 IQD plan!',
          analysis: {
            ckb: 'هەر داتایەک لە دەرەوەی سێرڤەرەوە بێت (Browser, Mobile App, Postman) لە دەرەوەی سنووری متمانەیە (Untrusted). ناردنی نرخ لە فرۆنتئێندەوە هەڵەی تەلارسازییە نەک تەنها هەڵەی کۆد.',
            kmr: 'هەر داتایەکا ژ وێبگەڕی بهێت د دەرڤەی سنوورێ باوەریێ یە. حسابکرنا بهایی د فرۆنتئێندێ دا شاشییا تەلارسازییە.',
            ar: 'أي بيانات قادمة من المتصفح تقع خارج حدود الثقة. السماح للعميل بتحديد السعر هو خلل معماري (Tampering).',
            en: 'Anything crossing from client to server crosses a Trust Boundary. Trusting client-computed prices violates Integrity (STRIDE: Tampering).',
          },
        },
        {
          id: 'opt-spoof-uid',
          inputPreview: 'POST /api/checkout {"userId":"victim-ceo-99","itemIds":["gift-card"]}',
          label: {
            ckb: 'گۆڕینی ناسنامەی بەکارهێنەر لەناو JSON Body (Spoofing)',
            kmr: 'گوهۆڕینا ناسنامەیا بکارهێنەری د ناڤ JSON دا',
            ar: 'انتحال معرف مستخدم آخر داخل الطلب (Spoofing)',
            en: 'Identity spoofing via body userId parameter',
          },
          outcome: 'compromised',
          systemResponse: 'ALERT [STRIDE: Spoofing] -> Charged victim-ceo-99 wallet without session ownership!',
          analysis: {
            ckb: 'ناسنامەی بەکارهێنەر هەرگیز نابێت لە `req.body.userId` وەربگیرێت؛ تەنها دەبێت لە Session یان واژۆی پشتڕاستکراوی سێرڤەر وەربگیرێت.',
            kmr: 'ناسنامە نابیت ژ `req.body.userId` بهێتە وەرگرتن؛ بتنێ ژ دانیشتنا پشتڕاستکری یا سێرڤەری.',
            ar: 'هوية المستخدم يجب أن تُستخرج حصراً من الجلسة الموثقة على الخادم وليس من جسم الطلب.',
            en: 'Caller identity must always derive from server-verified session/token state, never from a mutable request body field.',
          },
        },
        {
          id: 'opt-server-recompute',
          inputPreview: 'POST /api/checkout (Session Cookie + {"itemIds":["pro-plan"]}) -> Server DB Lookup',
          label: {
            ckb: 'تەنها ناردنی IDـی کاڵا + هەژمارکردنەوەی نرخ لەناو داتابەیس',
            kmr: 'بتنێ هنارتنا ID یا کاڵایی + حسابکرنا بهایی د سێرڤەری دا',
            ar: 'إرسال معرف المنتج فقط وإعادة حساب السعر داخل الخادم',
            en: 'Send item IDs only + authoritative server recalculation',
          },
          outcome: 'blocked',
          systemResponse: 'SECURE [Zero-Trust Verified] -> UID extracted from session, 50,000 IQD verified from DB, immutable audit logged.',
          analysis: {
            ckb: 'ئەمە بنەمای Secure-by-Designـە: سێرڤەر هیچ متمانەیەک بە ژمارە و ناسنامەی هاتوو لە فرۆنتئێند ناکات و هەموو بڕیارێک لە سەرچاوەی فەرمی داتابەیس دەردەکات.',
            kmr: 'ئەڤە بنەمایێ Secure-by-Design ـە: سێرڤەر هەمی بڕیاران ژ داتابەیسا فەرمی دەردئێخیت.',
            ar: 'هذا هو التصميم الآمن: الخادم يعيد بناء الحقيقة من قاعدة البيانات ويوثق العملية في سجل غير قابل للإنكار.',
            en: 'Secure-by-Design: Identity comes from verified session state, price from authoritative storage, and actions are recorded in tamper-evident logs.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'کام دێڕە کۆد لە لایەنی سێرڤەر بە تەواوی ڕێگری لە دەستکاریکردنی نرخ و ساختەکردنی ناسنامە دەکات؟',
        kmr: 'کیژان دێڕا کۆدی ل سێرڤەری ڕێگریێ ل گوهۆڕینا بهایی و ناسنامەیێ دکەت؟',
        ar: 'أي سطر برمجي يمنع التلاعب بالسعر وانتحال الهوية جذرياً على الخادم؟',
        en: 'Which server-side implementation eliminates both identity spoofing and price tampering?',
      },
      vulnerableSnippet: `const { userId, totalPriceIqd, itemIds } = req.body;\nawait chargeWallet(userId, totalPriceIqd);`,
      choices: [
        {
          id: 'c1',
          code: `if (totalPriceIqd > 0) await chargeWallet(req.body.userId, totalPriceIqd);`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! هێرشبەر دەتوانێت `totalPriceIqd: 1` بنێرێت و هێشتا `userId`ـی کەسێکی تر بەکاربهێنێت.',
            kmr: 'شاشە! هێرشبەر دشێت `1` بنێریت و `userId` یا کەسەکێ دی بکاربینیت.',
            ar: 'خطأ! لا يزال بإمكان المهاجم إرسال سعر 1 وانتحال معرف مستخدم آخر.',
            en: 'Incorrect! An attacker can still send totalPriceIqd = 1 and spoof another userId.',
          },
        },
        {
          id: 'c2',
          code: `const uid = req.session.uid;\nconst verifiedTotal = await calculateAuthoritativeTotal(itemIds, uid);\nawait chargeWalletAtomic(uid, verifiedTotal);`,
          isCorrect: true,
          feedback: {
            ckb: 'تەواو دروستە! ناسنامە لە دانیشتنی سێرڤەر وەرگیراوە و نرخەکەش لە داتابەیسی سێرڤەر هەژمار کراوەتەوە.',
            kmr: 'راستە! ناسنامە ژ سێرڤەری هاتییە وەرگرتن و بەها ژی ل داتابەیسێ هاتییە حسابکرن.',
            ar: 'صحيح تماماً! الهوية من الجلسة الموثقة والسعر يُحسب حصرياً من قاعدة بيانات الخادم.',
            en: 'Spot on! Identity is bound to the authenticated session and pricing is calculated authoritatively on the server.',
          },
        },
        {
          id: 'c3',
          code: `// Encrypt totalPriceIqd in frontend JavaScript using Base64\nawait chargeWallet(userId, Number(atob(req.body.encodedPrice)));`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیەکی باو! Base64 شاردنەوە نییە و هەر کۆدێک لەناو وێبگەڕ بێت بەکارهێنەر دەتوانێت بیگۆڕێت.',
            kmr: 'شاشە! Base64 شفرەکرن نینە و هەر تشتێ ل وێبگەڕی بیت دهێتە گوهۆڕین.',
            ar: 'خطأ شائع! ترميز Base64 ليس تشفيراً وأي منطق في المتصفح يمكن للمهاجم تعديله.',
            en: 'Classic mistake! Base64 is encoding, not security, and client-side secrets/logic are completely visible to attackers.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-01',
      question: {
        ckb: 'لە مۆدێلی هەڕەشەی STRIDE، کاتێک بەکارهێنەرێک حاشا لەوە دەکات کە پارەی گواستبێتەوە و هیچ لۆگێکی واژۆکراو لە سێرڤەر نییە، کام هەڕەشە ڕوویداوە؟',
        kmr: 'د مۆدێلا STRIDE دا، دەمێ بکارهێنەرەک نکۆلیێ ژ کردارەکا خۆ دکەت و چ لۆگێن پاراستی نینن، کیژان هەڕەشە چێبوویە؟',
        ar: 'في نموذج STRIDE، عندما ينكر المستخدم تنفيذ عملية مالية ولا يوجد سجل تدقيق محمي، ما نوع التهديد؟',
        en: 'In the STRIDE threat model, when a user denies performing a wire transfer and the server lacks tamper-evident audit logs, which threat occurred?',
      },
      options: [
        { ckb: 'Spoofing (ساختەکردنی ناسنامە)', kmr: 'Spoofing', ar: 'Spoofing (انتحال الهوية)', en: 'Spoofing' },
        { ckb: 'Repudiation (نکۆڵیکردن لە کردار)', kmr: 'Repudiation (نکۆلیکرن)', ar: 'Repudiation (الإنكار)', en: 'Repudiation' },
        { ckb: 'Denial of Service (پەکخستنی خزمەتگوزاری)', kmr: 'Denial of Service', ar: 'Denial of Service (حجب الخدمة)', en: 'Denial of Service' },
        { ckb: 'Information Disclosure (دزەپێکردنی زانیاری)', kmr: 'Information Disclosure', ar: 'Information Disclosure (كشف المعلومات)', en: 'Information Disclosure' },
      ],
      correctIndex: 1,
      explanation: {
        ckb: 'Repudiation واتە توانای نکۆڵیکردن لە ئەنجامدانی کردارێک؛ چارەسەرەکەی Non-Repudiationـە بە هۆی تۆماری نەگۆڕ (Immutable Audit Logs) و واژۆی کریپتۆگرافی.',
        kmr: 'Repudiation رامانا نکۆلیکرنێ ددەت؛ چارەسەری تۆمارکرنا لۆگێن نەگۆڕ و واژۆیا دیجیتاڵییە.',
        ar: 'الإنكار (Repudiation) يُعالج عبر عدم الإنكار (Non-Repudiation) باستخدام سجلات تدقيق غير قابلة للتعديل.',
        en: 'Repudiation occurs when a system cannot cryptographically or forensically prove who performed an action.',
      },
    },
    translations: {
      ckb: {
        title: 'بیرکردنەوەی ئەمنی، سنووری متمانە و مۆدێلی هەڕەشەی STRIDE',
        subtitle: 'چۆن وەک ئەندازیارێکی سایبەر سکیورتی بیر دەکەیتەوە پێش ئەوەی یەک دێڕ کۆد بنووسیت؟',
        whyItMatters20x: {
          headline: 'بۆچی دوای ٢٠ جار هەڵسەنگاندن ئەمە گرنگترین وانەی دەستپێکە؟',
          realWorldImpact: 'بەپێی ڕاپۆرتی OWASP، زیاتر لە ٥٠٪ی کەلێنە مەترسیدارەکانی بانک و کۆمپانیاکان هەڵەی سینتاکس نین، بەڵکو هەڵەی دیزاین و تێنەگەیشتنن لە «سنووری متمانە» (Trust Boundaries) — کە هیچ فایەروۆڵێک ناتوانێت چاکیان بکات.',
          careerValue: 'لە هەموو چاوپێکەوتنێکی کاری AppSec، Backend و Security Architect داوا دەکرێت سیستەمێک بە مۆدێلی STRIDE شی بکەیتەوە. ئەم کارامەییە لە کەسێکی ئاساییەوە دەتگۆڕێت بۆ ئەندازیارێک کە پێش دروستبوونی کەلێن دەیوەستێنێت.',
          whoNeedsThis: [
            'فێرخوازانی سەرەتایی سایبەر سکیورتی کە بناغەیەکی جیهانییان دەوێت',
            'گەشەپێدەرانی وێب و مۆبایل کە سیستەمی پارەدان و هەژمار دروست دەکەن',
            'تویژەرانی Bug Bounty بۆ دۆزینەوەی کەلێنی لۆژیکی کە سکانەرەکان نایبینن',
          ],
        },
        deepConcept:
          'پرۆگرامسازێکی ئاسایی دەپرسێت: «چۆن وا بکەم ئەم تایبەتمەندییە کار بکات؟»، بەڵام ئەندازیاری سایبەر دەپرسێت: «ئەگەر کەسێکی زیرەک و خراپەکار هەموو داتاکانی دەستکاری بکات، ئەم سیستەمە چۆن دەشکێت؟».\n\nسێکوچکەی کلاسیکی ئاسایش بریتییە لە CIA Triad:\n• Confidentiality (نهێنیپارێزی): تەنها کەسی ڕێگەپێدراو داتاکە ببینێت.\n• Integrity (دروستی و نەگۆڕی): کەس نەتوانێت لە ڕێگەدا یان لە بنکەدراوەدا بڕی پارە یان داتاکە بگۆڕێت.\n• Availability (بەردەستبوون): سیستەمەکە لە کاتی پێویستدا لەکار نەخرێت.\n\nبۆ ئەوەی CIA لەسەر کاغەز نەمێنێتەوە، مایکرۆسۆفت و OWASP مۆدێلی STRIDE بەکاردەهێنن بۆ دۆزینەوەی ٦ جۆر هەڕەشە لە هەر خاڵێکدا کە داتا «سنووری متمانە» (Trust Boundary) دەبەزێنێت:\n1. Spoofing (ساختەکردنی ناسنامە)\n2. Tampering (دەستکاریکردنی داتا)\n3. Repudiation (نکۆڵیکردن لە کردار بێ بوونی لۆگ)\n4. Information Disclosure (دزەپێکردنی زانیاری نهێنی)\n5. Denial of Service (پەکخستنی سێرڤەر)\n6. Elevation of Privilege (بەرزکردنەوەی دەسەڵات لە بەکارهێنەرەوە بۆ ئەدمین).',
        attackAnatomy: [
          'گەشەپێدەر وا دەزانێت تەنها دوگمە و فۆڕمەکەی ناو React/Mobile App داواکاری دەنێرێت بۆ API.',
          'هێرشبەر پڕۆکسییەکی وەک پشکنەری HTTP بەکاردەهێنێت، داواکارییەکە ڕادەگرێت و نرخ یان ڕۆڵی ناو JSON دەگۆڕێت.',
          'سێرڤەرەکە بەبێ دووبارە هەژمارکردنەوە متمانە بە داتای هاتوو دەکات و کردارەکە جێبەجێ دەکات.',
        ],
        defenseBlueprint: [
          'هەموو داتایەکی هاتوو لە بەکارهێنەر، کۆکی، هێدەر، یان APIـی دەرەکی بە Untrusted (جێگەی گومان) دابنێ.',
          'بنەمای Defense-in-Depth (بەرگری چەندچینەیی): ئەگەر چینێک شکا، چینی دووەم و سێیەم هێرشەکە ڕابگرن.',
          'بنەمای Least Privilege (کەمترین دەسەڵاتی پێویست): هیچ بەشێک یان بەکارهێنەرێک دەسەڵاتی زیادەی پێ نادرێت.',
          'هەموو بڕیارێکی هەستیار (نرخ، ڕۆڵ، مۆڵەت) تەنها لەناو سێرڤەر لە سەرچاوەی ڕاستەقینەوە هەژمار بکەرەوە.',
        ],
        socDetectionRule:
          'SIEM Rule: ئاگادارکردنەوەی دەستبەجێ کاتێک کێڵگەی چاوەڕواننەکراو (وەک role, price, balance) لەناو Payloadـی داواکارییەکدا دەنێردرێت یان جیاوازی نێوان نرخی پیشاندراو و نرخی داواکراو هەبێت.',
        commonMistakes: [
          'شاردنەوەی دوگمەی ئەدمین لە CSS یان React (`isAdmin && <AdminButton />`) بێ پشکنینی دەسەڵات لە سێرڤەر!',
          'پشتبەستن بە پشکنینی فۆڕم لە JavaScriptـی وێبگەڕ بەتەنها.',
          'باوەڕکردن بەوەی «ئەپەکەمان ئەپی مۆبایلە، کەس APIـیەکەی نابینێت» (Security by Obscurity هەرگیز ئاسایش نییە).',
        ],
        executiveTakeaway:
          'ئاسایش زیادکراوێک نییە لە کۆتایی پڕۆژەدا پێوەی بلکێنیت؛ هەر پەڕە و APIـیەک دروست دەکەیت، یەکەم پرسیارت ئەوە بێت: «سنووری متمانە لە کوێدایە؟».',
      },
      kmr: {
        title: 'هزرکرنا ئەمنی، سنوورێ باوەریێ و مۆدێلا هەڕەشەیا STRIDE',
        subtitle: 'چاوا وەک ئەندازیارەکێ سایبەر سکیورتی هزر دکەی بەری کۆدی بنڤیسی؟',
        whyItMatters20x: {
          headline: 'بۆچی ئەڤ وانەیە بنگەهێ سەرەکی یێ هەر پسپۆرەکێ ئاسایشێ یە؟',
          realWorldImpact: 'پتر ژ ٥٠٪ ژ کەلێنێن مەزن یێن کۆمپانیان شاشیێن دیزاینێ و سنوورێ باوەریێ نە (Insecure Design) کو ب فایەروۆڵان چارەسەر نابن.',
          careerValue: 'د هەمی چاڤپێکەفتنێن کارێ AppSec و Backend دا مۆدێلا STRIDE و CIA Triad بنەمایێ هەڵسەنگاندنا ئەندازیارانە.',
          whoNeedsThis: ['فێرخوازێن دەستپێکێ یێن سایبەر سکیورتی', 'گەشەپێدەرێن وێب و API', 'لێکۆلەرێن Bug Bounty'],
        },
        deepConcept:
          'ئەندازیارێ ئاسایشێ هەردەم دپرسیت: «ئەگەر کەسەکێ شارەزا هەمی داتایێن هاتی بگوهۆڕیت، سیستەم دێ چاوا شکێت؟».\nسێکوچکا CIA (نهێنیپارێزی، دروستی، بەردەستبوون) ب رێکا مۆدێلا STRIDE دهێتە جێبەجێکرن دا کو ٦ جۆرێن هەڕەشەیان ل سەر سنوورێ باوەریێ بهێنە دیتن و گرتن.',
        attackAnatomy: [
          'سێرڤەر باوەریێ ب داتایێن هاتی ژ وێبگەڕی یان ئەپێ مۆبایلێ دئینیت.',
          'هێرشبەر داخازیێ دڕاوەستینیت و بها یان ناسنامەیا ناڤ JSON دگوهۆڕیت.',
          'سێرڤەر بێ پشکنینا دووبارە کردارێ جێبەجێ دکەت.',
        ],
        defenseBlueprint: [
          'هەمی داتایێن ژ دەرڤە دهێن ب Untrusted هەژمار بکە.',
          'بەرگرییا چەندقات (Defense-in-Depth) و کێمترین دەسەڵات (Least Privilege) بکاربینە.',
          'بها و دەسەڵاتان بتنێ ل ناڤ سێرڤەری حساب بکە.',
        ],
        socDetectionRule: 'SIEM Alert: چاڤدێریکرنا داخازیێن کو کێڵگەیێن نەیاسایی یان دەستکاریکری (وەک role یان price) تێدا بن.',
        commonMistakes: [
          'ڤەشارتنا دوگمەیان ب تنێ د فرۆنتئێندێ دا بێ پشکنینا سێرڤەری.',
          'پشتبەستن ب Security by Obscurity.',
        ],
        executiveTakeaway: 'سنوورێ باوەریێ د ناڤبەرا کڕیار و سێرڤەری دا دیار بکە و چ جار باوەریێ ب داتایێن کڕیاری نەئینە.',
      },
      ar: {
        title: 'العقلية الأمنية، حدود الثقة ونمذجة التهديدات STRIDE',
        subtitle: 'كيف تفكر كمهندس أمن سيبراني محترف قبل كتابة سطر كود واحد؟',
        whyItMatters20x: {
          headline: 'لماذا يُعد هذا الدرس حجر الزاوية بعد ٢٠ مراجعة عملية؟',
          realWorldImpact: 'أكثر من نصف الاختراقات الكبرى ناتجة عن تصميم غير آمن (Insecure Design) وخلط حدود الثقة بين المتصفح والخادم.',
          careerValue: 'نمذجة التهديدات عبر STRIDE مهارة أساسية في مقابلات مهندسي أمن التطبيقات ومعماريي الأنظمة عالمياً.',
          whoNeedsThis: ['مبتدئو الأمن السيبراني', 'مطورو الواجهات الخلفية والدفع الإلكتروني', 'باحثو الثغرات الأخلاقيون'],
        },
        deepConcept:
          'يرتكز الأمن الهندسي على مثلث CIA (السرية، السلامة، التوافر) وتطبيقه عملياً عبر نموذج STRIDE لاكتشاف انتحال الهوية، التلاعب بالبيانات، الإنكار، تسريب المعلومات، حجب الخدمة، ورفع الصلاحيات عند كل حد ثقة (Trust Boundary).',
        attackAnatomy: [
          'افتراض المطور أن الطلبات تأتي فقط من واجهة التطبيق الرسمية.',
          'اعتراض الطلب وتعديل قيم السعر أو المعرف قبل وصوله للخادم.',
          'تنفيذ الخادم للعملية دون إعادة التحقق من المصدر الموثوق.',
        ],
        defenseBlueprint: [
          'اعتبر كل مدخل قادم من العميل غير موثوق مطلقاً.',
          'طبّق مبدأ الدفاع المتعمق (Defense-in-Depth) وأقل الصلاحيات (Least Privilege).',
          'أعد حساب الأسعار والصلاحيات حصرياً على الخادم مع تسجيل تدقيقي غير قابل للتلاعب.',
        ],
        socDetectionRule: 'تنبيه SIEM عند رصد حقول غير متوقعة في الطلبات أو محاولات تعديل المعرفات.',
        commonMistakes: ['إخفاء أزرار الإدارة في الواجهة الأمامية فقط دون حماية الخادم.', 'الاعتماد على الغموض بدلاً من التحقق الأمني.'],
        executiveTakeaway: 'الأمن يبدأ من التصميم: حدد حدود الثقة ولا تثق بأي قيمة يعبرها العميل.',
      },
      en: {
        title: 'Security Mindset, Trust Boundaries & STRIDE Threat Modeling',
        subtitle: 'How elite security engineers find architectural flaws before a single line of code ships.',
        whyItMatters20x: {
          headline: '20x Value Audit: Why Architectural Threat Modeling Comes First',
          realWorldImpact: 'Over 50% of high-severity breaches stem from Insecure Design (OWASP A06)—trusting client-computed prices, roles, or state across trust boundaries where no WAF can save you.',
          careerValue: 'STRIDE threat modeling is tested in virtually every AppSec, Senior Backend, and Security Architect interview worldwide and unlocks logic-bug discovery that automated scanners miss.',
          whoNeedsThis: ['Zero-to-Hero Cybersecurity Learners', 'Full-Stack & Payment Engineers', 'Ethical Bug Bounty Researchers'],
        },
        deepConcept:
          'Standard developers ask "Does this feature work?" Security engineers ask "How can an adversary abuse trust boundaries?" By pairing the CIA Triad (Confidentiality, Integrity, Availability) with Microsoft/OWASP STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege), you systematically neutralize design flaws early.',
        attackAnatomy: [
          'Developer assumes only the React/Mobile UI calls the API endpoint.',
          'Adversary intercepts the HTTP request and alters prices, IDs, or discount flags in JSON.',
          'Server blindly trusts client-supplied state without authoritative recalculation.',
        ],
        defenseBlueprint: [
          'Treat every byte crossing a Trust Boundary from the client as untrusted.',
          'Apply Defense-in-Depth and Least Privilege across every layer.',
          'Derive identity from verified server sessions and recompute financial/authorization values authoritatively.',
        ],
        socDetectionRule: 'SIEM Alert: Flag schema validation rejections containing unexpected privilege/price keys or anomalous value deltas.',
        commonMistakes: ['Hiding admin buttons in frontend UI without backend authorization checks.', 'Assuming mobile app traffic cannot be intercepted (Security by Obscurity).'],
        executiveTakeaway: 'Security is architecture, not magic dust: map every trust boundary and verify authoritatively on the server.',
      },
    },
  },
  {
    id: 'cyber-02',
    order: 2,
    tierId: 'tier-1',
    domain: 'foundations',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    xpReward: 130,
    owaspRef: 'OWASP A02/A04 · Transport, TLS 1.3, DNS & Cookie Security',
    recommendedTier: 'free',
    codeLanguage: 'javascript',
    vulnerableCode: `// ❌ INSECURE TRANSPORT & SESSION COOKIE
app.post('/login', async (req, res) => {
  const token = await issueSession(req.body);
  // Missing Secure, HttpOnly, SameSite, and no HSTS header!
  res.setHeader('Set-Cookie', \`session=\${token}; Path=/\`);
  res.redirect('http://karejan.example/dashboard');
});`,
    secureCode: `// ✅ HARDENED TLS 1.3 + HSTS + STRICT COOKIE ATTRIBUTES
app.use((_req, res, next) => {
  // Force HTTPS for 2 years across all subdomains (prevents SSL Stripping MitM)
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  next();
});

app.post('/login', async (req, res) => {
  const token = await issueSession(req.body);
  res.cookie('__Host-session', token, {
    httpOnly: true,   // Blocks document.cookie theft via XSS
    secure: true,     // Transmitted ONLY over encrypted TLS/HTTPS
    sameSite: 'lax',  // Mitigates cross-site CSRF requests
    path: '/',
    maxAge: 3600_000,
  });
  res.json({ ok: true });
});`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی پشکنینی پاکێتی HTTP و پاراستنی دانیشتن (TLS & Cookie Inspector)',
        kmr: 'تاقیگەها پشکنینا HTTP و پاراستنا کۆکییان',
        ar: 'مختبر فحص حزم HTTP وحماية الجلسات و TLS',
        en: 'HTTP Transport & Cookie Security Inspector',
      },
      scenario: {
        ckb: 'بەکارهێنەرێک لە کافتریایەک بە Wi-Fiـی گشتی دەچێتە ناو بانکەکەی. کام ڕێکخستنی سێرڤەر ڕێگە دەدات هێرشبەری ناو هەمان تۆڕ (MitM) دانیشتنەکەی بدزێت؟',
        kmr: 'بکارهێنەرەک ل سەر Wi-Fi یا گشتی دچیتە ناڤ هەژمارا خۆ. کیژان ڕێکخستن دێ هێلیت هێرشبەر دانیشتنێ بدزیت؟',
        ar: 'مستخدم يتصل بشبكة Wi-Fi عامة. اختبر الإعدادات التالية لمعرفة أيها يسمح بهجوم رجل في المنتصف (MitM):',
        en: 'A user connects over public café Wi-Fi. Test each server response configuration against Man-in-the-Middle (MitM) and script theft:',
      },
      options: [
        {
          id: 'cookie-plain',
          inputPreview: 'Set-Cookie: sid=9f8a7b...; Path=/  (No Secure, No HSTS)',
          label: {
            ckb: 'کۆکی بێ ئاڵای Secure و بێ هێدەری HSTS',
            kmr: 'کۆکی بێ ئالایێ Secure و بێ HSTS',
            ar: 'كوكي بدون علم Secure وبدون ترويسة HSTS',
            en: 'Cookie without Secure flag or HSTS header',
          },
          outcome: 'compromised',
          systemResponse: 'INTERCEPTED [SSL-Strip / HTTP Downgrade] -> Cookie leaked in cleartext over port 80!',
          analysis: {
            ckb: 'تەنانەت ئەگەر سایتەکەت HTTPS هەبێت، کاتێک بەکارهێنەر بۆ یەکەمجار `http://` دەنووسێت و کۆکییەکە ئاڵای `Secure` و `HSTS`ی نەبێت، وێبگەڕ کۆکییەکە بە شێوەی ئاشکرا دەنێرێت!',
            kmr: 'بێ ئالایێ Secure و HSTS، دەمێ داخازیەکا http دهێتە هنارتن کۆکی ب ئاشکرایی دزە دکەت.',
            ar: 'بدون Secure و HSTS يرسل المتصفح الكوكي عبر أول طلب HTTP غير مشفر مما يكشف الجلسة فوراً.',
            en: 'Without `Secure` and HSTS (`Strict-Transport-Security`), a single HTTP request leaks the session cookie in plaintext over local Wi-Fi.',
          },
        },
        {
          id: 'cookie-no-httponly',
          inputPreview: 'Set-Cookie: sid=9f8a7b...; Secure; Path=/  (Missing HttpOnly)',
          label: {
            ckb: 'کۆکی بە Secure بەڵام بێ ئاڵای HttpOnly',
            kmr: 'کۆکی ب Secure بەلێ بێ HttpOnly',
            ar: 'كوكي مع Secure ولكن بدون HttpOnly',
            en: 'HTTPS Secure cookie missing HttpOnly flag',
          },
          outcome: 'warning',
          systemResponse: 'WARNING [DOM Exposure] -> Protected on Wi-Fi, but readable by JavaScript `document.cookie` if XSS occurs!',
          analysis: {
            ckb: 'لە تۆڕدا شفرە کراوە، بەڵام هەر کۆدێکی JavaScript یان پێوەکراوێکی زیانبەخش دەتوانێت بە `document.cookie` توکنەکە بخوێنێتەوە.',
            kmr: 'ل تۆڕێ پاراستییە، بەلێ JavaScript دشێت ب `document.cookie` بخوینیت.',
            ar: 'محمي أثناء النقل لكن أي ثغرة XSS يمكنها قراءة `document.cookie` وسرقة الجلسة.',
            en: 'Encrypted in transit, yet fully exposed to `document.cookie` exfiltration if any script injection occurs.',
          },
        },
        {
          id: 'cookie-host-hardened',
          inputPreview: 'HSTS preload + Set-Cookie: __Host-sid=...; Secure; HttpOnly; SameSite=Lax; Path=/',
          label: {
            ckb: 'پێشگری __Host- لەگەڵ Secure + HttpOnly + SameSite + HSTS',
            kmr: 'پێشگرێ __Host- دگەل Secure + HttpOnly + SameSite + HSTS',
            ar: 'بادئة __Host- مع Secure و HttpOnly و SameSite و HSTS',
            en: '__Host- prefix + Secure + HttpOnly + SameSite + HSTS',
          },
          outcome: 'blocked',
          systemResponse: 'DEFENDED [Transport & Browser Hardened] -> TLS 1.3 enforced, JS blocked from cookie, subdomain cookie tossing prevented.',
          analysis: {
            ckb: 'پێشگری `__Host-` وێبگەڕ ناچار دەکات کە کۆکییەکە تەنها بە HTTPS بێت و هیچ Subdomainـێکی لاواز نەتوانێت کۆکی ساختە دابنێت (Cookie Tossing Defense).',
            kmr: 'پێشگرێ `__Host-` دگەل HSTS و HttpOnly بلندترین ئاستێ پاراستنا دانیشتنێ دابین دکەت.',
            ar: 'بادئة `__Host-` تمنع التلاعب بالكوكي من النطاقات الفرعية مع فرض HTTPS وحجب الوصول البرمجي.',
            en: 'The `__Host-` cookie prefix enforces HTTPS, locks the cookie to the exact host (preventing subdomain cookie tossing), and blocks JS access.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'کام کۆدی ڕێکخستنی کۆکی بە ستانداردی بانکە جیهانییەکان دانیشتنی بەکارهێنەر دەپارێزێت؟',
        kmr: 'کیژان کۆد دانیشتنا بکارهێنەری ب ستانداردێ جیهانی دپارێزیت؟',
        ar: 'أي إعداد كوكي يحمي جلسة المستخدم وفق أعلى المعايير المصرفية؟',
        en: 'Which cookie configuration meets enterprise security standards against MitM, XSS cookie theft, and subdomain tossing?',
      },
      vulnerableSnippet: `res.cookie('session', token, { httpOnly: false, secure: false });`,
      choices: [
        {
          id: 'p1',
          code: `res.cookie('__Host-session', token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' });`,
          isCorrect: true,
          feedback: {
            ckb: 'نایابە! `__Host-` + `httpOnly` + `secure` + `sameSite` هەموو ڕێگاکانی دزینی کۆکی لە تۆڕ و وێبگەڕ دادەخات.',
            kmr: 'زۆر باشە! ئەڤ ڕێکخستنە تۆڕ و وێبگەڕی ب تەمامی دپارێزیت.',
            ar: 'ممتاز! هذا الإعداد يغلق منافذ سرقة الجلسة عبر الشبكة والمتصفح معاً.',
            en: 'Excellent! Enforces TLS, blocks JS `document.cookie`, mitigates CSRF, and prevents subdomain cookie overwrite.',
          },
        },
        {
          id: 'p2',
          code: `localStorage.setItem('session_token', token);`,
          isCorrect: false,
          feedback: {
            ckb: 'وریابە! `localStorage` بە یەک دێڕ کۆدی XSS یان پاکێجێکی npmـی تێکشکاو بە تەواوی دەدزرێت.',
            kmr: 'شاشە! `localStorage` ب هەر کەلێنەکا XSS دهێتە خاندن و دزین.',
            ar: 'خطر! التخزين في `localStorage` مكشوف بالكامل لأي كود JavaScript يعمل في الصفحة.',
            en: 'Risky! Any JavaScript executing on the origin (XSS or compromised 3rd-party script) can read `localStorage` instantly.',
          },
        },
        {
          id: 'p3',
          code: `res.cookie('session', token, { domain: '.example.com', sameSite: 'none' });`,
          isCorrect: false,
          feedback: {
            ckb: 'مەترسیدارە! فراوانکردنی `domain` و `sameSite: none` بێ پاراستن دەرگا بۆ CSRF و Subdomain Takeover دەکاتەوە.',
            kmr: 'مەترسیدارە! ئەڤە دەرگەهی بۆ CSRF و Subdomain Takeover ڤەدکەت.',
            ar: 'خطير! يفتح الباب لهجمات CSRF واستغلال النطاقات الفرعية.',
            en: 'Dangerous! Exposes the cookie across all subdomains and cross-site requests.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-02',
      question: {
        ckb: 'ئەرکی سەرەکی هێدەری `Strict-Transport-Security` (HSTS) چییە؟',
        kmr: 'ئەرکێ سەرەکی یێ هێدەرێ `Strict-Transport-Security` (HSTS) چییە؟',
        ar: 'ما الوظيفة الأساسية لترويسة `Strict-Transport-Security` (HSTS)؟',
        en: 'What is the primary security guarantee provided by the `Strict-Transport-Security` (HSTS) header?',
      },
      options: [
        { ckb: 'خێراکردنی کردنەوەی وێنەکانی ماڵپەڕ', kmr: 'بلەزکرنا وێنەیان', ar: 'تسريع تحميل الصور', en: 'Compressing images faster' },
        { ckb: 'ناچارکردنی وێبگەڕ کە تەنها بە HTTPS پەیوەندی بگرێت و ڕێگری لە SSL Stripping بکات', kmr: 'نەچارکرنا وێبگەڕی بۆ بکارئینانا HTTPS ب تنێ', ar: 'إجبار المتصفح على الاتصال عبر HTTPS حصراً ومنع هجمات خفض التشفير', en: 'Forcing browsers to connect strictly over HTTPS and preventing SSL-stripping downgrade attacks' },
        { ckb: 'شفرەکردنی وشەی نهێنی لەناو داتابەیس', kmr: 'شفرەکرنا داتابەیسێ', ar: 'تشفير كلمات المرور في قاعدة البيانات', en: 'Hashing passwords inside SQL databases' },
        { ckb: 'شاردنەوەی ناونیشانی IPـی سێرڤەر', kmr: 'ڤەشارتنا IP یا سێرڤەری', ar: 'إخفاء عنوان IP للخادم', en: 'Masking the server IP address' },
      ],
      correctIndex: 1,
      explanation: {
        ckb: 'HSTS بە وێبگەڕ دەڵێت هەرگیز بە HTTPـی بێ شفرە پەیوەندی بەم دۆمەینەوە مەکە، تەنانەت ئەگەر بەکارهێنەر لینکێکی `http://`ـیشی کلیک کرد.',
        kmr: 'HSTS وێبگەڕی نەچار دکەت هەمی داخازییان ب شێوەیێ خۆکار بگوهۆڕیت بۆ HTTPS.',
        ar: 'تمنع HSTS المتصفح من إرسال أي طلب غير مشفر عبر HTTP، مما يحبط هجمات SSL Stripping.',
        en: 'HSTS instructs the browser to automatically upgrade all HTTP requests internally to HTTPS and refuse invalid TLS certificates.',
      },
    },
    translations: {
      ckb: {
        title: 'تۆڕەکان بۆ سایبەر سکیورتی: HTTP، DNS، TLS 1.3 و نهێنییەکانی دانیشتن',
        subtitle: 'تێگەیشتنی قووڵ لەوەی چۆن پاکێتێک لە وێبگەڕەوە دەگاتە سێرڤەر و لە کوێدا ڕاو دەکرێت.',
        whyItMatters20x: {
          headline: 'بۆچی بەبێ تێگەیشتن لە HTTP و TLS هیچ کەسێک نابێتە پسپۆڕی سایبەر؟',
          realWorldImpact: 'زۆربەی دزینی هەژمارەکان (Session Hijacking) بەهۆی شکاندنی ئەلگۆریتمی بیرکارییەوە ڕوونادەن، بەڵکو بەهۆی هەڵەیەکی بچووک لە ڕێکخستنی کۆکی، نەبوونی HSTS، یان تێکەڵکردنی HTTP و HTTPS ڕوودەدەن.',
          careerValue: 'لە هەموو کارێکی Pentesting، SOC Analysis و Web Security پێویستە بتوانیت هێدەرەکانی HTTP و دەستگوشینی TLS و تۆمارەکانی DNS وەک کتێبێکی کراوە بخوێنیتەوە.',
          whoNeedsThis: ['هەموو فێرخوازانی سایبەر و تۆڕەکان', 'گەشەپێدەرانی وێب و API', 'ئەندازیارانی سیستەم و DevOps'],
        },
        deepConcept:
          'پرۆتۆکۆلی HTTP لە بنەڕەتدا بێ یادگەیە (Stateless)؛ واتە سێرڤەر لە نێوان دوو کلیکدا ناتناسێتەوە مەگەر «لیتێک یان توکنێک» (Cookie / Bearer Token) لەگەڵ هەر داواکارییەکدا بنێردرێت.\n\nکاتێک تۆ لە وێبگەڕ دەتەوێت بچیتە ماڵپەڕێک:\n1. DNS Resolution: ناوی دۆمەین دەگۆڕێت بۆ IP (ئەگەر DNS ساختە بکرێت بەبێ TLS، دەبرێیتە سێرڤەری هێرشبەر).\n2. TCP & TLS 1.3 Handshake: وێبگەڕ بڕوانامەی دیجیتاڵی (X.509 Certificate) سێرڤەرەکە دەپشکنێت و کلیلی کاتیی هاوبەش بە ECDHE دروست دەکات (Forward Secrecy — تەنانەت ئەگەر کلیلی سێرڤەر دوای ساڵێک بدزرێت، ترافیکی ئەمڕۆ ناخوێنرێتەوە!).\n3. HTTP Headers & Cookies: پاش دروستبوونی تونێلی شفرەکراو، ئاسایشی دانیشتن دەکەوێتە سەر ٤ ئاڵای زێڕین: `Secure`، `HttpOnly`، `SameSite` و پێشگری `__Host-`.',
        attackAnatomy: [
          'هێرشبەر لە هەمان تۆڕی Wi-Fi یان ڕاوتەری نێواندایە و چاوەڕێی یەکەم داواکاری `http://` دەکات.',
          'بە تەکنیکی SSL Stripping ڕێگری دەکات لە گواستنەوە بۆ HTTPS ئەگەر دۆمەینەکە لە لیستی HSTS نەبێت.',
          'یان ئەگەر کۆکییەکە `HttpOnly` نەبێت، لە ڕێگەی سکریپتێکەوە توکنی دانیشتنەکە دەخوێنێتەوە.',
        ],
        defenseBlueprint: [
          'چالاککردنی TLS 1.3 و داخستنی پرۆتۆکۆلە کۆنەکانی TLS 1.0/1.1.',
          'ناردنی هێدەری `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.',
          'بەکارهێنانی کۆکی `__Host-` بە ئاڵاکانی `HttpOnly; Secure; SameSite=Lax`.',
          'بەکارهێنانی تۆمارەکانی CAA لە DNS بۆ دیاریکردنی ئەوەی کام دەزگا مافی دەرکردنی بڕوانامەی SSLی هەیە.',
        ],
        socDetectionRule: 'پشکنینی خۆکاری ڕۆژانە بۆ ماوەی بەسەرچوونی بڕوانامەی TLS، هێدەری HSTS و هەر وەڵامێکی سێرڤەر کە Set-Cookie بێ HttpOnly/Secure بنێرێت.',
        commonMistakes: [
          'پاشەکەوتکردنی توکنی هەستیاری بانکی لەناو `localStorage` لەبری `HttpOnly Cookie`.',
          'دانانی HTTPS بەڵام لەبیرکردنی هێدەری HSTS.',
          'ناردنی API Key یان Password لەناو بەستەری URL (`?token=secret`) کە لەناو مێژووی وێبگەڕ و لۆگی سێرڤەرەکاندا بە ئاشکرا تۆمار دەبێت!',
        ],
        executiveTakeaway: 'هەرگیز نهێنی لە URL یان localStorage دامەنێ؛ تونێلی TLS 1.3 بە HSTS قفڵ بکە و دانیشتنەکان لەناو کۆکی `__Host-` بپارێزە.',
      },
      kmr: {
        title: 'تۆڕ بۆ سایبەر سکیورتی: HTTP، DNS، TLS 1.3 و پاراستنا دانیشتنێ',
        subtitle: 'چاوا پاکێت ژ وێبگەڕی دگەهنە سێرڤەری و چاوا ژ هێرشێن MitM دهێنە پاراستن.',
        whyItMatters20x: {
          headline: 'بۆچی تێگەهشتنا پرۆتۆکۆلێن تۆڕێ کلیلا هەمی بەشێن سایبەر سکیورتییە؟',
          realWorldImpact: 'پتریا دزینا هەژماران ژ بەر کێماسیێن HSTS و ئالایێن کۆکی (`Secure`, `HttpOnly`) چێدبن.',
          careerValue: 'خاندنا هێدەرێن HTTP و TLS کارامەییەکا بنەڕەتییە بۆ هەر پشکنەرەکێ ئەمنی و ئەندازیارێ SOC.',
          whoNeedsThis: ['فێرخوازێن سایبەر و تۆڕان', 'گەشەپێدەرێن وێبێ', 'ئەندازیارێن کڵاود و DevOps'],
        },
        deepConcept:
          'HTTP پرۆتۆکۆلەکا بێ یادگەیە (Stateless)، لەورا کۆکی و توکن ناسنامەیێ دپارێزن. TLS 1.3 ب تایبەتمەندیا Forward Secrecy ترافیکی شفرە دکەت، و HSTS دگەل ئالایێن `__Host-`, `HttpOnly`, `Secure`, `SameSite` ڕێگریێ ل دزینا دانیشتنێ دکەن.',
        attackAnatomy: [
          'چاڤەڕێکرنا ئێکەم داخازییا HTTP یا بێ شفرە ل سەر تۆڕا گشتی.',
          'بکارئینانا SSL Stripping ئەگەر HSTS چالاک نەبیت.',
          'خاندنا کۆکی ب JavaScript ئەگەر HttpOnly نەبیت.',
        ],
        defenseBlueprint: [
          'بتنێ TLS 1.2/1.3 چالاک بکە و HSTS preload بنێرە.',
          'کۆکیێن دانیشتنێ ب `__Host-` و `HttpOnly; Secure; SameSite=Lax` قایم بکە.',
          'چ جار توکنان د ناڤ URL (`?token=...`) دا نەهنێرە.',
        ],
        socDetectionRule: 'پشکنینا بەردەوام یا هێدەرێن ئەمنی و بڕوانامەیێن TLS د CI/CD دا.',
        commonMistakes: ['دانانا توکنێن هەستیار د `localStorage` دا.', 'هنارتنا توکنان د ناڤ Query String یا بەستەری دا.'],
        executiveTakeaway: 'ترافیکی ب TLS 1.3 و HSTS قفڵ بکە و کۆکیێن دانیشتنێ ب HttpOnly و Secure بپارێزە.',
      },
      ar: {
        title: 'الشبكات للأمن السيبراني: تشريح HTTP، DNS، TLS 1.3 وحماية الجلسات',
        subtitle: 'فهم رحلة الحزمة من المتصفح إلى الخادم وكيف تُمنع هجمات التنصت وسرقة الجلسات.',
        whyItMatters20x: {
          headline: 'لماذا لا يمكن احتراف الأمن السيبراني دون إتقان بروتوكولات الشبكة؟',
          realWorldImpact: 'تحدث معظم سرقات الجلسات بسبب غياب HSTS أو إهمال خصائص الكوكيز الأمنية وليس بسبب كسر خوارزميات التشفير.',
          careerValue: 'تحليل ترويسات HTTP ومصافحة TLS مهارة يومية لمختبري الاختراق ومحللي SOC.',
          whoNeedsThis: ['متعلمو الأمن والشبكات', 'مطورو الويب', 'مهندسو البنية التحتية'],
        },
        deepConcept:
          'بروتوكول HTTP عديم الحالة (Stateless)، لذا تعتمد الهوية على الكوكيز والتوكنات. يوفر TLS 1.3 سرية أمامية تامة (Forward Secrecy)، بينما تمنع ترويسة HSTS وخصائص `__Host-` و `HttpOnly` و `Secure` سرقة الجلسات عبر الشبكة أو المتصفح.',
        attackAnatomy: [
          'اعتراض أول اتصال HTTP غير مشفر على الشبكة المحلية.',
          'تنفيذ SSL Stripping عند غياب HSTS.',
          'قراءة الكوكي عبر `document.cookie` عند غياب `HttpOnly`.',
        ],
        defenseBlueprint: [
          'فرض TLS 1.3 وتفعيل ترويسة HSTS مع preload.',
          'ضبط كوكيز الجلسة ببادئة `__Host-` مع `HttpOnly` و `Secure` و `SameSite`.',
          'عدم تمرير أي مفاتيح أو رموز سرية في روابط URL مطلقاً.',
        ],
        socDetectionRule: 'مراقبة انتهاء شهادات TLS وفحص غياب خصائص الكوكيز الأمنية آلياً.',
        commonMistakes: ['تخزين رموز الجلسات الحساسة في `localStorage`.', 'إرسال الرموز السرية في معاملات الرابط URL.'],
        executiveTakeaway: 'احمِ النقل بـ TLS 1.3 و HSTS، واحمِ الجلسة بكوكيز HttpOnly و Secure.',
      },
      en: {
        title: 'Networking for Security: HTTP Anatomy, DNS, TLS 1.3 & Session Hardening',
        subtitle: 'Master packet flow, forward-secret TLS handshakes, and browser session defenses.',
        whyItMatters20x: {
          headline: '20x Value Audit: Mastering the Wire Before Auditing the App',
          realWorldImpact: 'Real-world session hijacking rarely breaks math—it exploits missing HSTS headers, omitted `Secure`/`HttpOnly` cookie flags, or tokens leaked in URL query strings.',
          careerValue: 'Every penetration test, bug bounty triage, and SOC investigation begins with reading raw HTTP headers, DNS records, and TLS configurations.',
          whoNeedsThis: ['Aspiring Security Engineers', 'Backend & Frontend Developers', 'Cloud & Network Administrators'],
        },
        deepConcept:
          'Because HTTP is stateless, session tokens are the keys to user accounts. TLS 1.3 guarantees encrypted transport with Ephemeral Diffie-Hellman Forward Secrecy, while HSTS (`Strict-Transport-Security`) closes the first-request HTTP downgrade window and `__Host-` cookies lock session integrity inside the browser.',
        attackAnatomy: [
          'Attacker intercepts initial plaintext `http://` navigation on shared networks.',
          'Without HSTS, SSL-stripping proxies downgrade links and capture credentials/cookies.',
          'Without `HttpOnly`, any script execution exfiltrates `document.cookie`.',
        ],
        defenseBlueprint: [
          'Enforce TLS 1.3 and deploy HSTS with `includeSubDomains; preload`.',
          'Use `__Host-` prefixed cookies with `HttpOnly`, `Secure`, and `SameSite=Lax/Strict`.',
          'Never place session tokens or API keys inside URL query parameters (logged in proxies, Referer headers, and browser history).',
        ],
        socDetectionRule: 'Automated DAST check flagging any `Set-Cookie` header lacking `Secure` or `HttpOnly` or missing HSTS.',
        commonMistakes: ['Storing high-value session tokens in `localStorage`.', 'Passing secrets in URL query parameters (`?api_key=...`).'],
        executiveTakeaway: 'Lock the transport tunnel with TLS 1.3 + HSTS, and armor browser sessions with `__Host-` HttpOnly cookies.',
      },
    },
  },
  {
    id: 'cyber-03',
    order: 3,
    tierId: 'tier-1',
    domain: 'foundations',
    difficulty: 'beginner',
    estimatedMinutes: 22,
    xpReward: 140,
    owaspRef: 'OWASP A02 · Linux Server Hardening, Permissions & SSH',
    recommendedTier: 'free',
    codeLanguage: 'bash',
    vulnerableCode: `# ❌ DANGEROUS LINUX & SSH SERVER SETUP
chmod -R 777 /var/www/karejan-api
# .env readable by every user/process on the machine!
ls -la /var/www/karejan-api/.env  # -rwxrwxrwx 1 root root

# /etc/ssh/sshd_config
PermitRootLogin yes
PasswordAuthentication yes`,
    secureCode: `# ✅ HARDENED LINUX PERMISSIONS & SSHD CONFIGURATION
# Dedicated non-root service account with zero interactive shell
useradd --system --no-create-home --shell /usr/sbin/nologin appuser

chown -R root:appuser /var/www/karejan-api
chmod 750 /var/www/karejan-api
chmod 600 /var/www/karejan-api/.env && chown appuser:appuser /var/www/karejan-api/.env

# /etc/ssh/sshd_config — Ed25519 cryptographic keys only, no root login
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AllowUsers deployadmin`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی پشکنینی سێرڤەری Linux و SSH (Linux Hardening Auditor)',
        kmr: 'تاقیگەها قایمکرنا سێرڤەرێ Linux و SSH',
        ar: 'مختبر تحصين خوادم Linux وصلاحيات الملفات و SSH',
        en: 'Linux Permissions & SSH Hardening Simulator',
      },
      scenario: {
        ckb: 'سێرڤەرێکی کڵاودت بەکرێ گرتووە بۆ بڵاوکردنەوەی پڕۆژەکەت. کام فەرمان یان ڕێکخستن وا دەکات سێرڤەرەکەت لە ماوەی چەند کاتژمێرێکدا لەلایەن بۆتەکانی ئینتەرنێتەوە داگیر بکرێت؟',
        kmr: 'تە سێرڤەرەکێ Linux دانایە. کیژان ڕێکخستن دێ هێلیت بۆتێن ئینتەرنێتێ سێرڤەری داگیر بکەن؟',
        ar: 'قمت بإعداد خادم Linux سحابي. اختبر الأوامر التالية لمعرفة أيها يعرّض الخادم للاختراق الفوري:',
        en: 'You just provisioned a Linux VPS. Test each configuration decision to see how automated internet bots and local privilege escalation react:',
      },
      options: [
        {
          id: 'chmod-777',
          inputPreview: 'chmod -R 777 /var/www/app  (fixing "Permission Denied" the lazy way)',
          label: {
            ckb: 'بەکارهێنانی chmod 777 بۆ چارەسەرکردنی خێرای کێشەی Permission',
            kmr: 'بکارئینانا chmod 777 بۆ چارەسەرکرنا بلەز یا Permission',
            ar: 'استخدام chmod 777 لحل مشكلة الصلاحيات بسرعة',
            en: 'Running chmod -R 777 to bypass permission errors',
          },
          outcome: 'compromised',
          systemResponse: 'CRITICAL [World-Writable Code & Secrets] -> Any low-privilege process can read `.env` and overwrite `server.js` for RCE!',
          analysis: {
            ckb: '`777` واتە هەموو کەس و پرۆسێسێک لەسەر سێرڤەرەکە مافی خوێندنەوە، گۆڕین و جێبەجێکردنی فایلەکانی هەیە (`rwxrwxrwx`). فایلی نهێنی `.env` هەمیشە دەبێت `600` بێت.',
            kmr: '`777` مافێ خاندن و گوهۆڕینێ ددەتە هەمی پرۆسێسان. فایلێن نهێنی دڤێت `600` بن.',
            ar: 'الصلاحية 777 تسمح لأي عملية بقراءة الأسرار وتعديل الكود التنفيذي. ملفات الأسرار يجب أن تكون `600`.',
            en: 'Mode 777 grants read/write/execute to every local user and compromised process. Secrets files require `chmod 600`.',
          },
        },
        {
          id: 'ssh-root-pass',
          inputPreview: 'sshd_config: PermitRootLogin yes + PasswordAuthentication yes',
          label: {
            ckb: 'هێشتنەوەی چوونەژوورەوەی SSH بە وشەی نهێنی بۆ ئەکاونتی root',
            kmr: 'هێلانا SSH ب پەیڤا نهێنی بۆ root',
            ar: 'ترك دخول root عبر SSH مفعّلاً بكلمة مرور',
            en: 'Leaving SSH root login & password auth enabled',
          },
          outcome: 'compromised',
          systemResponse: 'BREACH [Automated SSH Brute-Force] -> 48,000 bot attempts/hour on port 22 compromised root account!',
          analysis: {
            ckb: 'هەر سێرڤەرێکی نوێ لە ئینتەرنێت لە خولەکی یەکەمەوە لەلایەن هەزاران بۆتەوە هێرشی Brute-Force دەکرێتە سەر پۆرتی 22. کوشتنی PasswordAuth و بەکارهێنانی کلیلی Ed25519 ئەم دەرگایە ١٠٠٪ دادەخات.',
            kmr: 'بۆتێن ئینتەرنێتێ هەردەم هێرشی پۆرتێ 22 دکەن. گرتنا PasswordAuthentication و بکارئینانا کلیلێن Ed25519 چارەسەرییە.',
            ar: 'تتعرض الخوادم لآلاف محاولات التخمين الآلي على المنفذ 22؛ تعطيل كلمات المرور وفرض مفاتيح Ed25519 يغلق هذا الهجوم تماماً.',
            en: 'Public IPv4 addresses receive thousands of SSH brute-force attempts daily. Enforcing Ed25519 SSH keys and disabling `PermitRootLogin` eliminates credential guessing.',
          },
        },
        {
          id: 'least-priv-systemd',
          inputPreview: 'Non-root `appuser` (nologin) + chmod 600 .env + Ed25519 SSH Keys + UFW Firewall',
          label: {
            ckb: 'بەکارهێنەری بێ-root + کلیلی Ed25519 + chmod 600 + فایەروۆڵی UFW',
            kmr: 'بکارهێنەرێ نە-root + کلیلێن Ed25519 + chmod 600 + UFW',
            ar: 'مستخدم خدمة غير جذري + مفاتيح Ed25519 + صلاحية 600 + جدار ناري',
            en: 'Dedicated non-root service user + Ed25519 SSH + chmod 600 + UFW',
          },
          outcome: 'blocked',
          systemResponse: 'HARDENED [CIS Benchmark Compliant] -> Brute-force rejected at handshake; app isolated from OS root.',
          analysis: {
            ckb: 'ئەگەر تەنانەت کەلێنێکیش لە ئەپڵیکەیشنەکەدا بدۆزرێتەوە، هێرشبەر تەنها دەسەڵاتی `appuser`ی سنوورداری دەست دەکەوێت نەک دەسەڵاتی `root`ی تەواوی سێرڤەرەکە!',
            kmr: 'ئەڤە ب تەمامی ل دویڤ ستانداردێ CIS Benchmark سێرڤەری دپارێزیت و زەرەرێ سنووردار دکەت.',
            ar: 'يتوافق هذا مع معايير CIS: حتى لو حدث خلل في التطبيق فلن يمتلك المهاجم صلاحيات الجذر root.',
            en: 'Follows CIS Linux Hardening Benchmarks: cryptographic SSH login only, minimal open ports, and strict blast-radius containment.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'بۆ فایلی `.env` کە کلیلی داتابەیس و Stripeـی تێدایە، کام مۆڵەتی Linux (octal permission) تەنها ڕێگە بە خاوەنی فایلەکە دەدات بیخوێنێتەوە و بینووسێت؟',
        kmr: 'بۆ فایلا `.env` کیژان مۆلەتا Linux بتنێ ڕێکێ ددەتە خودانێ فایلێ بخوینیت و بنڤیسیت؟',
        ar: 'ما الصلاحية الصحيحة لملف `.env` بحيث يُسمح لمالك الملف فقط بقراءته وتعديله دون أي مستخدم آخر؟',
        en: 'Which Linux permission ensures ONLY the file owner can read and write `.env`, denying group and others completely?',
      },
      vulnerableSnippet: `chmod 777 /var/www/app/.env`,
      choices: [
        {
          id: 'l1',
          code: `chmod 644 /var/www/app/.env`,
          isCorrect: false,
          feedback: {
            ckb: 'نەخێر! `644` (`rw-r--r--`) واتە هەموو بەکارهێنەر و پرۆسێسێکی تری سەر سێرڤەرەکە هێشتا دەتوانن نهێنییەکان بخوێننەوە!',
            kmr: 'نەخێر! `644` هێشتا ڕێکێ ب خاندنێ ددەتە هەمی بکارهێنەرێن سێرڤەری.',
            ar: 'خطأ! الصلاحية 644 تسمح لجميع المستخدمين الآخرين على الخادم بقراءة الملف.',
            en: 'Incorrect! 644 (`rw-r--r--`) still makes your secrets world-readable to every other user/process on the host.',
          },
        },
        {
          id: 'l2',
          code: `chmod 600 /var/www/app/.env`,
          isCorrect: true,
          feedback: {
            ckb: 'ڕاستە! `600` (`rw-------`) واتە تەنها خاوەنەکەی (`4+2=6`) دەتوانێت بیخوێنێتەوە، و سفر دەداتە گروپ و ئەوانی تر.',
            kmr: 'راستە! `600` (`rw-------`) بتنێ مافێ خاندن و نڤیسینێ ددەتە خودانێ فایلێ.',
            ar: 'صحيح! `600` (`rw-------`) تحصر القراءة والكتابة بمالك الملف فقط وتمنع البقية تماماً.',
            en: 'Correct! `600` (`rw-------`) restricts read/write strictly to the owner and grants zero permissions to group or others.',
          },
        },
        {
          id: 'l3',
          code: `chmod +s /var/www/app/.env`,
          isCorrect: false,
          feedback: {
            ckb: 'زۆر مەترسیدارە! `+s` بیتەکەی SUID چالاک دەکات کە لەسەر بەرنامەکان دەبێتە هۆی Privilege Escalation بۆ root!',
            kmr: 'زۆر مەترسیدارە! SUID دەرگەهێ بەرزکرنا دەسەڵاتێ ڤەدکەت.',
            ar: 'خطير جداً! بت SUID يُستغل في رفع الصلاحيات (Privilege Escalation).',
            en: 'Dangerous! Setting the SUID bit on executables is a classic Linux Privilege Escalation vector.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-03',
      question: {
        ckb: 'لە پشکنینی ئەمنی Linux دا، بۆچی هەبوونی بیتەکەی `SUID` لەسەر بەرنامەیەکی وەک `/usr/bin/python3` یان `/usr/bin/find` کارەساتە؟',
        kmr: 'بۆچی هەبوونا بیتا `SUID` ل سەر بەرنامەیەکێ وەک `python3` یان `find` مەترسییەکا مەزنە؟',
        ar: 'لماذا يُعد وجود بت `SUID` مملوك لـ root على برنامج مثل `python3` أو `find` كارثة أمنية؟',
        en: 'Why is a root-owned `SUID` bit on a binary like `/usr/bin/python3` or `/usr/bin/find` a critical security vulnerability?',
      },
      options: [
        { ckb: 'چونکە بەرنامەکە خاو دەکاتەوە', kmr: 'بەرنامەی خاڤ دکەت', ar: 'لأنه يبطئ المعالج', en: 'It slows down CPU execution' },
        { ckb: 'چونکە هەر بەکارهێنەرێکی ئاسایی دەتوانێت لە ڕێگەیەوە فەرمان بە دەسەڵاتی تەواوی root جێبەجێ بکات', kmr: 'هەر بکارهێنەرەک دشێت دەسەڵاتا root پێ وەربگریت', ar: 'لأن أي مستخدم عادي يمكنه تشغيل أوامر بصلاحيات الجذر root فوراً', en: 'Any unprivileged user can spawn a root shell or execute arbitrary commands with root privileges' },
        { ckb: 'چونکە پۆرتی 80 دادەخات', kmr: 'پۆرتێ 80 دگریت', ar: 'لأنه يغلق المنفذ 80', en: 'It blocks port 80' },
        { ckb: 'چونکە فایلەکە دەسڕێتەوە', kmr: 'فایلێ ژێدبەت', ar: 'لأنه يحذف الملف تلقائياً', en: 'It deletes the binary on reboot' },
      ],
      correctIndex: 1,
      explanation: {
        ckb: 'بەرنامەی هەڵگری SUID بە دەسەڵاتی خاوەنی فایلەکە (root) کار دەکات نەک ئەو کەسەی دەیخاتە کار؛ بۆیە هێرشبەر یەکسەر دەبێت بە root (پێی دەوترێت GTFOBins Privilege Escalation).',
        kmr: 'SUID وا دکەت بەرنامە ب دەسەڵاتا خودانێ خۆ (root) کار بکەت، کو ڕێکێ ب Privilege Escalation ددەت.',
        ar: 'يجعل بت SUID البرنامج يعمل بصلاحية مالكه (root)، مما يمنح أي مستخدم محلي صلاحيات الجذر الكاملة.',
        en: 'SUID binaries execute with the file owner’s privileges (root), enabling instant local privilege escalation (documented in GTFOBins).',
      },
    },
    translations: {
      ckb: {
        title: 'ئاسایشی سیستەمی Linux، دەسەڵاتی فایلەکان و قایمکردنی SSH',
        subtitle: 'پاراستنی دڵی سێرڤەرەکانی جیهان لە Brute-Force و بەرزکردنەوەی نایاسایی دەسەڵات (Privilege Escalation).',
        whyItMatters20x: {
          headline: 'بۆچی شارەزابوون لە ئاسایشی Linux دەرگای هەموو بوارەکانی سایبەرت بۆ دەکاتەوە؟',
          realWorldImpact: 'زیاتر لە ٩٢٪ی سێرڤەرەکانی کڵاود، کۆنتەینەرەکانی Docker و ئامێرەکانی ئاسایش لەسەر Linux کار دەکەن. یەک فەرمانی هەڵەی `chmod 777` یان هێشتنەوەی وشەی نهێنی SSH بەسە بۆ ئەوەی ڕانسۆموێر تەواوی داتای کۆمپانیایەک قفڵ بکات.',
          careerValue: 'بێ زانینی مۆدێلی مۆڵەتەکانی Linux (rwx, SUID, capabilities)، systemd و SSH Hardening ناتوانیت لە هیچ تاقیکردنەوەیەکی کرداری وەک OSCP، Linux Security یان Cloud DevSecOps دەربچیت.',
          whoNeedsThis: ['ئەندازیارانی کڵاود و سێرڤەر', 'تاقیکەرەوانی دزەکردن (Pentesters)', 'پەرەپێدەرانی Backend کە ئەپ بڵاودەکەنەوە'],
        },
        deepConcept:
          'لە سیستەمی Linux دا هەموو شتێک فایلە و هەموو پرۆسێسێک بە ناسنامەی بەکارهێنەرێک (UID/GID) کار دەکات.\n\nسێ ژمارەی مۆڵەتەکان (بۆ نموونە `750` یان `600`) بەم شێوەیە دەخوێنرێنەوە:\n• ژمارەی یەکەم: خاوەن (Owner) — خوێندنەوە `r=4`، نووسین `w=2`، جێبەجێکردن `x=1`.\n• ژمارەی دووەم: گروپ (Group).\n• ژمارەی سێیەم: هەموو ئەوانی تر (Others).\n\nهەروەها مەترسیدارترین ڕێگای Privilege Escalation (خۆگەیاندن بە root) بریتییە لە هەڵە بەکارهێنانی `sudo` و بیتەکەی `SUID` (`4000`) کە وا دەکات بەرنامەیەک بە دەسەڵاتی `root` کار بکات تەنانەت کاتێک بەکارهێنەرێکی ئاسایی دەیخاتە کار!',
        attackAnatomy: [
          'سکانەری خۆکار پۆرتی 22 دەدۆزێتەوە و هەزاران وشەی نهێنی باو لەسەر ئەکاونتی `root` تاقی دەکاتەوە.',
          'یان هێرشبەر لە ڕێگەی کەلێنێکی بچووکی وێبەوە دەچێتە ناو سێرڤەر و بە فەرمانی `find / -perm -4000 2>/dev/null` دەگەڕێت بۆ بەرنامەی SUID یان فایلی `.env`ـی کراوە.',
          'بەهۆی ئەوەی وێب سێرڤەرەکە بە ئەکاونتی `root` کار دەکات، هێرشبەر کۆنترۆڵی ١٠٠٪ی سیستمەکە وەردەگرێت.',
        ],
        defenseBlueprint: [
          'هەرگیز ئەپڵیکەیشنی Node/Python/Docker بە ئەکاونتی `root` مەخە کار؛ ئەکاونتی تایبەت بە `/usr/sbin/nologin` دروست بکە.',
          'لە `/etc/ssh/sshd_config`دا `PermitRootLogin no` و `PasswordAuthentication no` جێگیر بکە و تەنها کلیلی `ssh-keygen -t ed25519` بەکاربهێنە.',
          'فایەروۆڵی UFW یان Security Group بەکاربهێنە تا تەنها پۆرتی پێویست (443) بۆ جیهان کراوە بێت و Fail2ban/WireGuard بۆ بەڕێوەبردن دابنێ.',
          'مۆڵەتی `600` بدە بە هەموو فایلێکی نهێنی و کلیلی تایبەت.',
        ],
        socDetectionRule: 'چاودێریکردنی `/var/log/auth.log` بۆ شکستی بەردەوامی SSH، بەکارهێنانی گوماناوی `sudo`، یان دروستکردنی بەکارهێنەری نوێ لە `/etc/passwd`.',
        commonMistakes: [
          'بەکارهێنانی `chmod 777` کاتێک تووشی هەڵەی `EACCES: permission denied` دەبیت!',
          'بەجێهێشتنی پۆرتی داتابەیس (PostgreSQL 5432, MongoDB 27017, Redis 6379) کراوە بە ڕووی ئینتەرنێتدا (`0.0.0.0`).',
          'ئەنجامنەدانی نوێکردنەوەی ئەمنی خۆکار (`unattended-upgrades`) بۆ پینەکردنی کەلێنەکانی ناووکی Linux.',
        ],
        executiveTakeaway: 'هیچ خزمەتگوزارییەک بە root مەخە کار، دەرگای وشەی نهێنی SSH دابخە، و تەنها پۆرتی 443 بە ڕووی جیهاندا بهێڵەرەوە.',
      },
      kmr: {
        title: 'ئاسایشا سیستەمێ Linux، دەسەڵاتێن فایلان و قایمکرنا SSH',
        subtitle: 'پاراستنا سێرڤەران ژ هێرشێن Brute-Force و بلندکرنا نەیاسایی یا دەسەڵاتێ.',
        whyItMatters20x: {
          headline: 'بۆچی Linux بنگەهێ ئاسایشا هەمی سێرڤەر و کڵاودێن جیهانێ یە؟',
          realWorldImpact: 'پتر ژ ٩٠٪ ژ سێرڤەرێن جیهانێ Linux بکاردهینن؛ شاشییەکا وەک `chmod 777` یان SSH ب پەیڤا نهێنی دشێت کۆمپانییەکێ تێکبشکینیت.',
          careerValue: 'بۆ OSCP، DevSecOps و Cloud Security تێگەهشتنا مۆلەتێن Linux و SUID مەرجێ ئێکێ یە.',
          whoNeedsThis: ['ئەندازیارێن سێرڤەر و کڵاودێ', 'Pentesters', 'گەشەپێدەرێن Backend'],
        },
        deepConcept:
          'د Linux دا مۆلەت ب ژمارەیێن Octal (`r=4, w=2, x=1`) بۆ خودان، گروپ و کەسێن دی دهێنە دیارکرن. بکارئینانا ئەکاونتێن بێ-root، گرتنا SSH PasswordAuth ب کلیلێن Ed25519 و پشکنینا بیتێن SUID ڕێگریێ ل داگیرکرنا سێرڤەری دکەن.',
        attackAnatomy: [
          'تاقیکرنا هزاران پەیڤێن نهێنی ل سەر پۆرتێ 22 ب رێکا بۆتان.',
          'لێگەڕیان ل فایلێن `.env` یێن کراوە یان بەرنامەیێن SUID بۆ گەهشتن ب root.',
        ],
        defenseBlueprint: [
          'ئەپان ب ئەکاونتا بێ-root بخە کاری.',
          '`PermitRootLogin no` و `PasswordAuthentication no` د SSH دا چەسپینە.',
          'فایلێن نهێنی ب `chmod 600` بپارێزە و پۆرتێن داتابەیسێ ب فایەروۆڵی بگرە.',
        ],
        socDetectionRule: 'چاڤدێریکرنا `/var/log/auth.log` و گوهۆڕینێن `/etc/passwd` و فرمانێن `sudo`.',
        commonMistakes: ['بکارئینانا `chmod 777`.', 'هێلانا پۆرتێن Redis/Postgres کراوە ل سەر `0.0.0.0`.'],
        executiveTakeaway: 'چ خزمەتگوزاریان ب root نەخە کاری و SSH ب تنێ ب کلیلێن Ed25519 بهێلە.',
      },
      ar: {
        title: 'أمن أنظمة Linux، صلاحيات الملفات وتحصين خوادم SSH',
        subtitle: 'حماية البنية التحتية من هجمات التخمين ورفع الصلاحيات (Privilege Escalation).',
        whyItMatters20x: {
          headline: 'لماذا يُعد إتقان أمن Linux مهارة لا غنى عنها لكل مختص أمني؟',
          realWorldImpact: 'أكثر من ٩٠٪ من الخوادم السحابية والحاويات تعمل بنظام Linux؛ خطأ واحد مثل `chmod 777` أو ترك SSH بكلمة مرور يؤدي لاختراق الخادم بالكامل.',
          careerValue: 'مهارة جوهرية لشهادات OSCP ومقابلات مهندسي DevSecOps وأمن السحابة.',
          whoNeedsThis: ['مهندسو السحابة والخوادم', 'مختبرو الاختراق', 'مطورو الخلفية'],
        },
        deepConcept:
          'يدير Linux الصلاحيات عبر نظام المالك والمجموعة والآخرين (`r=4, w=2, x=1`)، بالإضافة إلى بتات خاصة مثل SUID التي قد تسمح برفع الصلاحيات إلى الجذر root إذا أسيء ضبطها.',
        attackAnatomy: [
          'هجمات تخمين آلية مستمرة على منفذ SSH 22 لحساب root.',
          'استغلال ملفات الأسرار المكشوفة أو برامج SUID للوصول إلى صلاحية الجذر.',
        ],
        defenseBlueprint: [
          'تشغيل التطبيقات بحساب خدمة محدود بدون صلاحيات الجذر.',
          'تعطيل دخول root وكلمات المرور في SSH والاقتصار على مفاتيح Ed25519.',
          'حماية ملفات الأسرار بصلاحية `600` وإغلاق منافذ قواعد البيانات جدارياً.',
        ],
        socDetectionRule: 'مراقبة سجلات `/var/log/auth.log` وأحداث `sudo` غير المعتادة.',
        commonMistakes: ['تنفيذ `chmod 777` لحل أخطاء الصلاحيات.', 'كشف منافذ قواعد البيانات للإنترنت العام.'],
        executiveTakeaway: 'لا تشغّل تطبيقاتك بصلاحية root أبداً، وأغلق مصادقة كلمات المرور في SSH.',
      },
      en: {
        title: 'Linux Security, File Permissions, SUID & SSH Server Hardening',
        subtitle: 'Lock down cloud hosts against brute-force bots and local privilege escalation.',
        whyItMatters20x: {
          headline: '20x Value Audit: Over 90% of Production Servers Run Linux',
          realWorldImpact: 'A single lazy `chmod -R 777`, an exposed Redis/Postgres port, or password-enabled `root` SSH turns a minor bug into complete company-wide ransomware.',
          careerValue: 'Core practical requirement for OSCP, CIS Linux Benchmarks, Cloud Security Engineering, and production DevOps.',
          whoNeedsThis: ['Cloud & Infrastructure Engineers', 'Penetration Testers', 'Backend Developers Deploying to VPS/Docker'],
        },
        deepConcept:
          'Linux enforces isolation via UIDs/GIDs, octal permissions (`r=4, w=2, x=1`), and special bits like SUID (`4000`). True server hardening combines dedicated non-root service accounts, cryptographic Ed25519 SSH authentication, host firewalls (UFW/nftables), and minimal attack surface.',
        attackAnatomy: [
          'Internet-wide bots brute-force port 22 `root` passwords within minutes of server boot.',
          'Post-exploitation scripts scan for world-readable `.env` files (`644`/`777`) and misconfigured SUID binaries (GTFOBins) to escalate to `root`.',
        ],
        defenseBlueprint: [
          'Run every web/API process under a dedicated non-root user with `/usr/sbin/nologin`.',
          'Set `PermitRootLogin no` and `PasswordAuthentication no` in `sshd_config`; use Ed25519 keys.',
          'Restrict `.env` and private keys to `chmod 600` and bind databases strictly to `127.0.0.1` or private VPC subnets.',
        ],
        socDetectionRule: 'Monitor `/var/log/auth.log` (or auditd) for SSH auth bursts, unexpected `sudo` invocations, and SUID binary execution.',
        commonMistakes: ['Using `chmod 777` to silence permission errors.', 'Exposing database ports (5432, 6379, 27017) on `0.0.0.0`.'],
        executiveTakeaway: 'Never run apps as root, enforce key-only SSH, and lock secrets down to `chmod 600`.',
      },
    },
  },
  {
    id: 'cyber-04',
    order: 4,
    tierId: 'tier-1',
    domain: 'foundations',
    difficulty: 'beginner',
    estimatedMinutes: 24,
    xpReward: 150,
    owaspRef: 'OWASP A04 · Cryptographic Failures (Argon2id, AES-GCM & HMAC)',
    recommendedTier: 'free',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ CRYPTOGRAPHIC CATASTROPHE: Unsalted fast MD5/SHA256 & Base64 "encryption"
import crypto from 'node:crypto';

export function storePasswordBadly(password: string) {
  // GPU clusters compute 100+ BILLION MD5/SHA-256 hashes per second!
  return crypto.createHash('md5').update(password).digest('hex');
}

export function hideNationalIdBadly(nationalId: string) {
  // Base64 is reversible encoding, NOT encryption!
  return Buffer.from(nationalId).toString('base64');
}`,
    secureCode: `// ✅ MODERN APPLIED CRYPTOGRAPHY: Argon2id + AES-256-GCM Authenticated Encryption
import argon2 from 'argon2';
import crypto from 'node:crypto';

export async function hashPasswordSecurely(password: string): Promise<string> {
  // Memory-hard + unique random salt per user (resists GPU/ASIC cracking)
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MiB per hash
    timeCost: 3,
    parallelism: 1,
  });
}

export function encryptSensitivePii(plaintext: string, masterKey32Bytes: Buffer) {
  const iv = crypto.randomBytes(12); // Unique 96-bit nonce per encryption!
  const cipher = crypto.createCipheriv('aes-256-gcm', masterKey32Bytes, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag(); // Detects any ciphertext tampering!
  return { iv: iv.toString('hex'), data: encrypted.toString('hex'), tag: authTag.toString('hex') };
}`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی کریپتۆگرافی: هەڵبژاردنی ئەلگۆریتمی دروست لە کاتی دزەکردنی داتابەیسدا',
        kmr: 'تاقیگەها کریپتۆگرافی: هەلبژارتنا ئەلگۆریتما دروست',
        ar: 'مختبر التشفير التطبيقي: اختبار صمود البيانات عند تسرب قاعدة البيانات',
        en: 'Applied Cryptography Breach-Resilience Simulator',
      },
      scenario: {
        ckb: 'وا دابنێ هێرشبەرێک کۆپییەکی خشتەی `users`ـی داتابەیسەکەتی دەستکەوتووە. تاقیبکەرەوە کام شێوازی پاشەکەوتکردنی تێپەڕەوشە لە ماوەی ٢ چرکەدا دەشکێت و کامیان بەرگە دەگرێت:',
        kmr: 'هێرشبەرەکی خشتەیا `users` بدەستڤە ئینایە. ببینە کیژان شێواز د ٢ چرکان دا دشکێت و کیژان خۆڕاگرە:',
        ar: 'افترض تسرب جدول المستخدمين. اختبر كيف يصمد كل أسلوب لحفظ كلمات المرور أمام أجهزة GPU الحديثة:',
        en: 'Assume an attacker dumped your `users` table backup. Simulate offline GPU cracking against three storage schemes:',
      },
      options: [
        {
          id: 'crypto-md5-sha',
          inputPreview: 'SHA-256(password) without salt -> e.g. 5e884898da28047151d0e56f8dc62927...',
          label: {
            ckb: 'هاشکردنی خێرا بە MD5 یان SHA-256 بەبێ خوێ (Salt)',
            kmr: 'هاشکرنا بلەز ب MD5 یان SHA-256 بێ Salt',
            ar: 'تجزئة سريعة بـ MD5 أو SHA-256 بدون Salt',
            en: 'Fast unsalted MD5 / SHA-256 hash',
          },
          outcome: 'compromised',
          systemResponse: 'CRACKED IN 0.4s [Rainbow Table + 4x RTX 4090 @ 85 GH/s] -> 94% of user passwords recovered!',
          analysis: {
            ckb: 'SHA-256 بۆ پشکنینی دروستی فایل دروست کراوە تا زۆر خێرا بێت، نەک بۆ تێپەڕەوشە! خێرایی لە تێپەڕەوشەدا دوژمنی تۆیە چونکە کارتی شاشەی هێرشبەر ملیارەها وشە لە چرکەیەکدا تاقی دەکاتەوە.',
            kmr: 'SHA-256 زۆر یا بلەزە، لەورا کارتێن گرافیکی دشێن ملیاران پەیڤان د چرکەیەکێ دا تاقی بکەن.',
            ar: 'خوارزمية SHA-256 مصممة لتكون سريعة جداً، مما يسمح بكسـر مليارات الاحتمالات في الثانية عبر بطاقات GPU.',
            en: 'General-purpose hashes like SHA-256 are designed for speed—letting modern GPUs test tens of billions of guesses per second.',
          },
        },
        {
          id: 'crypto-ecb',
          inputPreview: 'AES-256-ECB encryption with static hardcoded key in source code',
          label: {
            ckb: 'شفرەکردن بە دۆخی کۆنی AES-ECB و دانانی کلیل لەناو کۆددا',
            kmr: 'شفرەکرن ب AES-ECB و دانانا کلیلی د ناڤ کۆدی دا',
            ar: 'تشفير AES-ECB مع مفتاح ثابت داخل الكود المصدري',
            en: 'AES-ECB mode with hardcoded key in Git repo',
          },
          outcome: 'compromised',
          systemResponse: 'BROKEN [Pattern Leakage & Hardcoded Key] -> Identical plaintexts produce identical blocks; no tamper authentication!',
          analysis: {
            ckb: 'دۆخی ECB هەمان بلۆکی دەق دەکاتە هەمان شفرە (نەخشەکە دەردەکەوێت) و هیچ پاراستنێکی دژی دەستکاریکردن (Integrity Auth Tag) نییە.',
            kmr: 'AES-ECB نەخشەیێ داتایان ئاشکرا دکەت و چ پشکنینا دەستکاریکرنێ نینە.',
            ar: 'يكشف نمط ECB أنماط البيانات المتكررة ولا يتحقق من سلامة النص المشفر ضد التلاعب.',
            en: 'ECB leaks data patterns and lacks ciphertext integrity verification, while hardcoded keys fail immediately on source leak.',
          },
        },
        {
          id: 'crypto-argon2-gcm',
          inputPreview: 'Argon2id (64MB RAM, unique random salt) for passwords + AES-256-GCM (KMS key + unique IV) for PII',
          label: {
            ckb: 'Argon2id بۆ تێپەڕەوشە + AES-256-GCM بە کلیلی KMS بۆ داتای هەستیار',
            kmr: 'Argon2id بۆ پەیڤا نهێنی + AES-256-GCM ب کلیلا KMS',
            ar: 'Argon2id لكلمات المرور + AES-256-GCM للبيانات الحساسة',
            en: 'Argon2id for passwords + AES-256-GCM with KMS keys for PII',
          },
          outcome: 'blocked',
          systemResponse: 'RESILIENT [OWASP Top Recommendation] -> Memory-hard Argon2id throttles GPU cracking to centuries; GCM guarantees confidentiality + integrity.',
          analysis: {
            ckb: 'Argon2id بڕێکی دیاریکراو لە میمۆری RAM داگیر دەکات بۆ هەر هاشێک، ئەمەش هێزی GPUـی هێرشبەر ئیفلیج دەکات. هەروەها AES-256-GCM هەم داتاکە دەشارێتەوە و هەم دەستکاریکردنیش ئاشکرا دەکات.',
            kmr: 'Argon2id میمۆرییا GPU پڕ دکەت و شکاندنێ مەحاڵ دکەت، و AES-GCM نهێنی و دروستیێ پێکڤە دپارێزیت.',
            ar: 'تستهلك Argon2id الذاكرة مما يشل تسريع GPU، بينما توفر AES-256-GCM تشفيراً موثقاً يحمي السرية والسلامة معاً.',
            en: 'Memory-hard Argon2id defeats parallel GPU/ASIC attacks, and AES-256-GCM provides Authenticated Encryption (AEAD).',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'کام شێواز بە ستانداردی OWASP دروستە بۆ پشکنینی واژۆی Webhook (بۆ نموونە لە سیستەمی پارەدانەوە) دژی هێرشی کات (Timing Attack)؟',
        kmr: 'کیژان کۆد ب شێوەیێ ئەمنی واژۆیا Webhook دپشکنیت دژی Timing Attack؟',
        ar: 'أي كود يتحقق من توقيع Webhook بأمان ويمنع هجمات التوقيت (Timing Attacks)؟',
        en: 'Which snippet securely verifies an HMAC webhook signature without leaking byte-by-byte timing side-channels?',
      },
      vulnerableSnippet: `if (computedHmacHex === req.headers['x-signature']) { processPayment(); }`,
      choices: [
        {
          id: 'cr1',
          code: `if (req.headers['x-signature']?.startsWith(computedHmacHex.slice(0, 8))) { processPayment(); }`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیەکی کوشندە! تەنها پشکنینی ٨ پیتی یەکەم پانتایی هێرشەکە مليۆنان جار ئاسانتر دەکات.',
            kmr: 'شاشە! پشکنینا ٨ پیتان ب تنێ تەناهیێ دهاڕیت.',
            ar: 'خطأ فادح! التحقق الجزئي يسهّل تزوير التوقيع.',
            en: 'Fatal truncation flaw! Checking only a prefix drastically reduces brute-force entropy.',
          },
        },
        {
          id: 'cr2',
          code: `const a = Buffer.from(computedHmacHex, 'hex');\nconst b = Buffer.from(String(req.headers['x-signature'] || ''), 'hex');\nif (a.length === b.length && crypto.timingSafeEqual(a, b)) { processPayment(); }`,
          isCorrect: true,
          feedback: {
            ckb: 'ئافەرین! `crypto.timingSafeEqual` هەموو بایتەکان لە کاتی جێگیردا بەراورد دەکات تا هێرشبەر بە پێوانی مایکرۆچرکەکان نەتوانێت پیت بە پیت واژۆکە بدۆزێتەوە.',
            kmr: 'راستە! `crypto.timingSafeEqual` د دەمەکێ نەگۆڕ دا بەراورد دکەت و ڕێگریێ ل Timing Attack دکەت.',
            ar: 'أحسنت! `crypto.timingSafeEqual` تقارن التوقيع بزمن ثابت لمنع استنتاج البايتات عبر فروق التوقيت.',
            en: 'Exact match! `crypto.timingSafeEqual` compares equal-length buffers in constant time, closing timing side-channels.',
          },
        },
        {
          id: 'cr3',
          code: `if (btoa(secret) === req.headers['x-signature']) { processPayment(); }`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! ناردنی خودی کلیلە نهێنییەکە بە Base64 کلیلەکە ئاشکرا دەکات؛ دەبێت HMAC-SHA256 لەسەر ناوەڕۆکی پەیامەکە دروست بکرێت.',
            kmr: 'شاشە! چ جار کلیلا نهێنی ب Base64 نەهنێرە؛ HMAC بکاربینە.',
            ar: 'خطأ! إرسال السر بـ Base64 يكشفه فوراً؛ يجب استخدام توقيع HMAC.',
            en: 'Wrong! Never transmit a raw Base64 secret; compute an HMAC over the payload body.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-04',
      question: {
        ckb: 'جیاوازی بنەڕەتی نێوان Hashing (وەک Argon2id) و Encryption (وەک AES-256-GCM) چییە؟',
        kmr: 'جوداهییا سەرەکی د ناڤبەرا Hashing و Encryption دا چییە؟',
        ar: 'ما الفرق الجوهري بين التجزئة (Hashing) والتشفير (Encryption)؟',
        en: 'What is the fundamental architectural difference between Hashing (Argon2id) and Encryption (AES-256-GCM)?',
      },
      options: [
        { ckb: 'هیچ جیاوازییەکیان نییە، هەردووکیان پێچەوانە دەکرێنەوە', kmr: 'چ جوداهی نینن', ar: 'لا فرق بينهما', en: 'No difference; both are reversible with a key' },
        { ckb: 'Hashing یەک-ئاراستەیە (بۆ تێپەڕەوشە کە هەرگیز نابێت بگەڕێنرێتەوە)، بەڵام Encryption دوو-ئاراستەیە بە کلیل (بۆ داتایەک کە دەبێت دواتر بخوێنرێتەوە)', kmr: 'Hashing ئێک-ئاراستەیە بۆ پەیڤێن نهێنی، بەلێ Encryption دوو-ئاراستەیە ب کلیل', ar: 'التجزئة ذات اتجاه واحد لا رجعة فيها (لكلمات المرور)، بينما التشفير ثنائي الاتجاه بمفتاح سري', en: 'Hashing is strictly one-way (for password verification), whereas Encryption is reversible only with the decryption key' },
        { ckb: 'Base64 بەهێزترین جۆری Encryptionـە', kmr: 'Base64 باشترین شفرەکرنە', ar: 'Base64 هو أقوى أنواع التشفير', en: 'Base64 is the strongest form of encryption' },
        { ckb: 'Hashing پێویستی بە ئینتەرنێت هەیە', kmr: 'Hashing پێدڤی ب ئینتەرنێتێ هەیە', ar: 'التجزئة تتطلب اتصال إنترنت', en: 'Hashing requires an active network connection' },
      ],
      correctIndex: 1,
      explanation: {
        ckb: 'تێپەڕەوشە هەرگیز نابێت Encrypt بکرێت (چونکە ئەگەر کلیلەکە دزرا هەموو وشە نهێنییەکان دەگەڕێنەوە)؛ دەبێت بە Argon2id هاش بکرێت. بەڵام ژمارەی ناسنامە یان نامەی تایبەت کە سیستەمەکە دواتر پێویستی پێیەتی بە AES-256-GCM شفرە دەکرێت.',
        kmr: 'پەیڤا نهێنی بتنێ دهێتە هاشکرن (ئێک-ئاراستە)، و داتایێن کو پێدڤی ب زڤڕاندنێ هەنە ب AES-GCM دهێنە شفرەکرن.',
        ar: 'كلمات المرور تُجزّأ دائماً باتجاه واحد، أما البيانات التي نحتاج لاسترجاعها فتُشفّر بـ AES-256-GCM.',
        en: 'Passwords must never be decryptable—even by admins—so use one-way memory-hard hashing (Argon2id). Data needing retrieval uses AEAD encryption (AES-256-GCM).',
      },
    },
    translations: {
      ckb: {
        title: 'کریپتۆگرافی کرداری: Argon2id، AES-256-GCM، HMAC و واژۆی دیجیتاڵی',
        subtitle: 'لە جیاکردنەوەی Encoding و Hashingـەوە تا پاراستنی داتابەیس لە دزەکردن.',
        whyItMatters20x: {
          headline: 'بۆچی تێکەڵکردنی Base64 و MD5 لەگەڵ شفرەکردنی ڕاستەقینە گەورەترین هەڵەی گەشەپێدەرانە؟',
          realWorldImpact: 'کاتێک داتابەیسێک دزە دەکات، ئەگەر تێپەڕەوشەکان بە MD5 یان SHA-256 هەڵگیرابن، هێرشبەر لە چەند خولەکێکدا ملیۆنان وشەی نهێنی دەشکێنێت و بە هێرشی Credential Stuffing هەژماری بانکی و ئیمێلی بەکارهێنەران داگیر دەکات.',
          careerValue: 'زانینی کەی Argon2id، کەی AES-256-GCM، کەی HMAC-SHA256 و کەی Ed25519/RSA بەکاردەهێنیت، نیشانەی ئەندازیارێکی پێگەیشتووە و یەکێکە لە چوار ستوونە سەرەکییەکەی OWASP (A04).',
          whoNeedsThis: ['گەشەپێدەرانی Backend و سیستەمی چوونەژوورەوە', 'ئەندازیارانی ئاسایشی زانیاری', 'پشکنەرانی کۆد (Code Auditors)'],
        },
        deepConcept:
          'چوار چەمک هەن کە هەرگیز نابێت تێکەڵ بکرێن:\n1. Encoding (وەک Base64, URL-encode, Hex): هیچ ئاسایشێکی تێدا نییە! تەنها گۆڕینی فۆرماتی داتایە و هەموو کەس دەتوانێت لە چرکەیەکدا بیگەڕێنێتەوە.\n2. Hashing (وەک SHA-256 بۆ فایل، و Argon2id / bcrypt / scrypt بۆ تێپەڕەوشە): کردارێکی یەک-ئاراستەیە. بۆ تێپەڕەوشە پێویستمان بە ئەلگۆریتمێکی خاو و میمۆری-قورس (Memory-Hard) وەک Argon2id هەیە لەگەڵ خوێی هەڕەمەکی (Unique Salt) بۆ هەر بەکارهێنەرێک.\n3. Symmetric Encryption (وەک AES-256-GCM یان ChaCha20-Poly1305): یەک کلیل داتا شفرە دەکات و هەمان کلیل دەیگەڕێنێتەوە، لەگەڵ Auth Tag بۆ دڵنیابوون لەوەی کەس دەستکاری شفرەکەی نەکردووە (AEAD) و IV/Nonceـی نوێ بۆ هەر پەیامێک.\n4. Asymmetric Crypto & Digital Signatures (وەک Ed25519 / ECDSA): دوو کلیل (تایبەت و گشتی) بۆ سەلماندنی ناسنامەی نێرەر بەبێ هاوبەشکردنی کلیلی نهێنی.',
        attackAnatomy: [
          'دزەکردنی بەکاپ یان SQL Injection خشتەی هاشی وشە نهێنییەکان دەخاتە بەردەست هێرشبەر.',
          'ئەگەر خوێ (Salt) نەبێت، دوو بەکارهێنەر کە هەمان تێپەڕەوشەیان هەیە هەمان هاشیان دەبێت و بە خشتەی ئامادەکراو (Rainbow Tables) یەکسەر دەردەکەون.',
          'ئەگەر ئەلگۆریتمەکە خێرا بێت (SHA-256)، کۆمەڵەیەک کارتی GPU ملیارەها وشە لە چرکەیەکدا تاقی دەکەنەوە.',
        ],
        defenseBlueprint: [
          'تێپەڕەوشەکان تەنها بە Argon2id (یان bcrypt بە cost >= 12) هاش بکە.',
          'بۆ شفرەکردنی داتای هەستیار (PII, API Tokens) تەنها AES-256-GCM بەکاربهێنە و کلیلەکە لە KMS/Vault دابنێ نەک لەناو کۆدی Git.',
          'هەرگیز هەمان IV / Nonce دووبارە بەکارمەهێنەرەوە لەگەڵ هەمان کلیلی AES-GCM.',
          'بۆ بەراوردکردنی توکن و HMAC هەمیشە `crypto.timingSafeEqual` و `crypto.randomBytes` (نەک `Math.random()`) بەکاربهێنە!',
        ],
        socDetectionRule: 'پشکنینی کۆد بە SAST (Semgrep) بۆ قەدەغەکردنی `createHash("md5")`, `Math.random()` لە توکنی ئەمنی، و دۆخی `aes-*-ecb`.',
        commonMistakes: [
          'دروستکردنی کۆدی OTP یان لینکی گۆڕینی تێپەڕەوشە بە `Math.random()` (کە پێشبینیکراوە، دەبێت `crypto.randomInt` یان `crypto.randomBytes` بێت!).',
          'داهێنانی ئەلگۆریتمی شفرەکردنی دەستکرد لەلایەن خۆتەوە ("Don’t Roll Your Own Crypto").',
          'دووبارە بەکارهێنانی هەمان IV لە AES-GCM کە دەبێتە هۆی شکاندنی تەواوی شفرەکە.',
        ],
        executiveTakeaway: 'تێپەڕەوشە بە Argon2id هاش بکە، داتا بە AES-256-GCM شفرە بکە، و هەرگیز `Math.random()` بۆ ئاسایش بەکارمەهێنە.',
      },
      kmr: {
        title: 'کریپتۆگرافییا کرداری: Argon2id، AES-256-GCM، HMAC و واژۆیا دیجیتاڵی',
        subtitle: 'جوداهییا د ناڤبەرا Encoding، Hashing و Encryption و پاراستنا داتابەیسێ.',
        whyItMatters20x: {
          headline: 'بۆچی هەلبژارتنا شاش یا ئەلگۆریتما کریپتۆگرافی هەمی داتایان دئێخیتە مەترسیێ؟',
          realWorldImpact: 'هاشکرنا پەیڤێن نهێنی ب MD5 یان SHA-256 د چەند چرکان دا ل سەر GPU دشکێت دەمێ داتابەیس دزە دکەت.',
          careerValue: 'شارەزایی د Argon2id و AES-GCM و HMAC دا ستوونەکا سەرەکی یا OWASP Top 10 (A04) ـە.',
          whoNeedsThis: ['گەشەپێدەرێن Backend', 'ئەندازیارێن ئاسایشێ', 'پشکنەرێن کۆدی'],
        },
        deepConcept:
          'Base64 بتنێ گوهۆڕینا فۆرماتێ یە نەک شفرەکرن. پەیڤێن نهێنی دڤێت ب ئەلگۆریتمەکا میمۆری-گران وەک Argon2id دگەل Salt یا جودا بهێنە هاشکرن، و داتایێن هەستیار ب AES-256-GCM دگەل IV یا نوی بۆ هەر جارەکێ بهێنە شفرەکرن.',
        attackAnatomy: [
          'دەستکەفتنا خشتەیا هاشان و شکاندنا وان ب Rainbow Tables یان GPU.',
          'پێشبینیکرنا توکنێن کو ب `Math.random()` هاتینە چێکرن.',
        ],
        defenseBlueprint: [
          'Argon2id بۆ پەیڤێن نهێنی و AES-256-GCM بۆ داتایێن هەستیار بکاربینە.',
          'کلیلان د KMS یان Vault دا بپارێزە نەک د کۆدی دا.',
          '`crypto.randomBytes` و `crypto.timingSafeEqual` بکاربینە.',
        ],
        socDetectionRule: 'پشکنینا کۆدی ب Semgrep بۆ گرتنا `md5`، `ecb` و `Math.random()` د بەشێن ئەمنی دا.',
        commonMistakes: ['بکارئینانا `Math.random()` بۆ OTP و توکنان.', 'تێکەڵکرنا Base64 دگەل شفرەکرنێ.'],
        executiveTakeaway: 'Argon2id بۆ پەیڤێن نهێنی، AES-256-GCM بۆ داتایان، و CSPRNG بۆ هەمی توکنان بکاربینە.',
      },
      ar: {
        title: 'التشفير التطبيقي: Argon2id، AES-256-GCM، HMAC والتوقيع الرقمي',
        subtitle: 'إتقان الفروق الهندسية بين الترميز والتجزئة والتشفير الموثق لحماية قواعد البيانات.',
        whyItMatters20x: {
          headline: 'لماذا تُصنّف إخفاقات التشفير ضمن أخطر مخاطر OWASP عالمياً؟',
          realWorldImpact: 'استخدام خوارزميات سريعة مثل MD5 أو SHA-256 لكلمات المرور يسمح بكسر ملايين الحسابات خلال دقائق عند أي تسريب.',
          careerValue: 'معرفة متى تستخدم Argon2id و AES-256-GCM و HMAC معيار أساسي لمهندسي الأمن والخلفية.',
          whoNeedsThis: ['مطورو الأنظمة والمصادقة', 'مهندسو أمن المعلومات', 'مدققو الكود المصدري'],
        },
        deepConcept:
          'ترميز Base64 ليس تشفيراً. كلمات المرور تتطلب تجزئة بطيئة كثيفة الذاكرة مثل Argon2id مع ملح عشوائي فريد، بينما البيانات الحساسة تتطلب تشفيراً موثقاً AEAD مثل AES-256-GCM مع IV فريد لكل عملية.',
        attackAnatomy: [
          'كسر التجزئات السريعة غير المملحة عبر مصفوفات GPU وجداول قوس قزح.',
          'توقع رموز التحقق المولدة عبر `Math.random()` غير الآمنة تشفيرياً.',
        ],
        defenseBlueprint: [
          'اعتمد Argon2id لكلمات المرور و AES-256-GCM لتشفير البيانات الحساسة.',
          'استخدم `crypto.randomBytes` لتوليد الرموز و `crypto.timingSafeEqual` لمقارنة التواقيع.',
          'أدر المفاتيح عبر KMS/Vault ولا تضعها في الكود المصدري.',
        ],
        socDetectionRule: 'قواعد SAST لمنع استدعاء MD5 و AES-ECB و Math.random في مسارات المصادقة.',
        commonMistakes: ['استخدام `Math.random()` لرموز استعادة الحساب.', 'إعادة استخدام نفس الـ IV مع نفس المفتاح في AES-GCM.'],
        executiveTakeaway: 'لا تبتكر تشفيراً خاصاً بك؛ استخدم Argon2id لكلمات المرور و AES-256-GCM للبيانات السرية.',
      },
      en: {
        title: 'Applied Cryptography: Argon2id, AES-256-GCM, HMAC & CSPRNGs',
        subtitle: 'Eliminate cryptographic failures by mastering encoding vs. memory-hard hashing vs. AEAD encryption.',
        whyItMatters20x: {
          headline: '20x Value Audit: Protecting User Data Even When the Database Leaks',
          realWorldImpact: 'When backups leak, fast unsalted hashes (MD5/SHA-256) crack at tens of billions per second on consumer GPUs, fueling mass account takeovers.',
          careerValue: 'Directly addresses OWASP A04 and equips you to architect password storage, PII encryption, webhook HMACs, and token generation safely.',
          whoNeedsThis: ['Backend & Auth Engineers', 'Application Security Auditors', 'Fintech & Healthcare Developers'],
        },
        deepConcept:
          'Never confuse Encoding (Base64—zero secrecy), Hashing (one-way verification; must be memory-hard Argon2id with per-user random salt for passwords), Symmetric AEAD Encryption (AES-256-GCM with unique 96-bit IV + auth tag for confidentiality & integrity), and Asymmetric Signatures (Ed25519).',
        attackAnatomy: [
          'Offline GPU rigs crack fast hashes and unsalted rainbow tables within seconds.',
          'Attackers predict password-reset tokens generated with non-cryptographic `Math.random()`.',
        ],
        defenseBlueprint: [
          'Hash passwords exclusively with Argon2id (or bcrypt cost >= 12).',
          'Encrypt reversible PII with AES-256-GCM using KMS-managed keys and unique nonces.',
          'Generate tokens via `crypto.randomBytes` and verify HMACs via `crypto.timingSafeEqual`.',
        ],
        socDetectionRule: 'Enforce Semgrep CI rules blocking MD5/SHA1 password hashing, ECB cipher modes, and `Math.random()` in auth modules.',
        commonMistakes: ['Using `Math.random()` for OTPs or reset tokens.', 'Reusing an IV/nonce under the same AES-GCM key.'],
        executiveTakeaway: 'Hash passwords with Argon2id, encrypt secrets with AES-256-GCM, and never roll your own crypto.',
      },
    },
  },
];
