import type { CyberLesson } from './types';

export const TIER3_API_LOGIC_LESSONS: CyberLesson[] = [
  {
    id: 'cyber-09',
    order: 9,
    tierId: 'tier-3',
    domain: 'api-auth',
    difficulty: 'intermediate',
    estimatedMinutes: 26,
    xpReward: 190,
    owaspRef: 'OWASP A07 · JWT Pitfalls, OAuth2 PKCE & Phishing-Resistant Passkeys',
    recommendedTier: 'pro',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ THREE CRITICAL JWT & OAUTH VULNERABILITIES
import jwt from 'jsonwebtoken';

export function verifyBadly(token: string) {
  // 1. jwt.decode() DOES NOT VERIFY THE SIGNATURE AT ALL!
  const unverified = jwt.decode(token);
  // 2. Weak guessable secret + no algorithm pinning + no exp/aud check!
  return jwt.verify(token, 'secret123');
}`,
    secureCode: `// ✅ ENTERPRISE JWT & TOKEN VERIFICATION (Asymmetric EdDSA/RS256 + Strict Claims)
import { jwtVerify, importSPKI } from 'jose';

export async function verifyAccessToken(token: string, publicKeyPem: string) {
  const publicKey = await importSPKI(publicKeyPem, 'EdDSA');
  const { payload } = await jwtVerify(token, publicKey, {
    algorithms: ['EdDSA'],            // Blocks alg:none & RS256->HS256 confusion!
    issuer: 'https://auth.karejan.com',
    audience: 'karejan-core-api',
    clockTolerance: 5,
  });
  return payload; // Short-lived (10-15m) + rotated HttpOnly Refresh Token
}`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی پشکنینی توکنی JWT و هێرشەکانی ناسینەوە (JWT & Auth Forgery Lab)',
        kmr: 'تاقیگەها پشکنینا JWT و پاراستنا چووناژوورێ',
        ar: 'مختبر تدقيق توكنات JWT ومصادقة OAuth2 الحديثة',
        en: 'JWT Forgery & Authentication Architecture Simulator',
      },
      scenario: {
        ckb: 'هێرشبەرێک دەیەوێت توکنی JWTـی خۆی دەستکاری بکات و `role: "user"` بگۆڕێت بۆ `role: "admin"`. بزانە لە کام کۆدی سێرڤەردا توکنە ساختەکەی قبوڵ دەکرێت:',
        kmr: 'هێرشبەر دڤێت `role` د ناڤ JWT دا بگوهۆڕیت بۆ `admin`. ببینە کیژان سێرڤەر دێ خاپێت:',
        ar: 'يحاول مهاجم تعديل `role` داخل JWT إلى `admin`. اختبر سلوك الخادم في الحالات الثلاث:',
        en: 'An attacker modifies their JWT payload from `{"role":"user"}` to `{"role":"admin"}`. Test three backend verification implementations:',
      },
      options: [
        {
          id: 'jwt-decode-trap',
          inputPreview: 'Backend calls jwt.decode(token) instead of jwt.verify(token, key, { algorithms })',
          label: {
            ckb: 'بەکارهێنانی `jwt.decode()` لەبری `jwt.verify()` لە لایەنی سێرڤەر',
            kmr: 'بکارئینانا `jwt.decode()` ل شوینا `jwt.verify()`',
            ar: 'استدعاء `jwt.decode()` بدلاً من `jwt.verify()` على الخادم',
            en: 'Calling `jwt.decode(token)` instead of cryptographic `verify()`',
          },
          outcome: 'compromised',
          systemResponse: 'CRITICAL BREACH [Zero Signature Check] -> Forged Base64 payload accepted; instant super_admin takeover!',
          analysis: {
            ckb: '`jwt.decode()` تەنها بەشی ناوەڕۆکی Base64URL دەخوێنێتەوە و هەرگیز سەیری واژۆی کریپتۆگرافی ناکات! هەموو کەسێک دەتوانێت لە ١٠ چرکەدا توکنی ئەدمین دروست بکات.',
            kmr: '`jwt.decode()` بتنێ Base64 دخوینیت و چ جار واژۆیێ ناپشکنیت!',
            ar: 'دالة `decode` تفك ترميز Base64 فقط وتتجاهل التوقيع الرقمي بالكامل!',
            en: '`jwt.decode()` merely Base64-decodes the payload without checking the cryptographic signature at all.',
          },
        },
        {
          id: 'jwt-weak-secret',
          inputPreview: 'HS256 signed with weak secret ("karejan2026") + 30-day non-revocable expiration',
          label: {
            ckb: 'واژۆکردنی HS256 بە وشەیەکی نهێنی کورت و ماوەی ٣٠ ڕۆژ بێ توانای هەڵوەشاندنەوە',
            kmr: 'واژۆیا HS256 ب کلیلا لاواز و دەمێ ٣٠ ڕۆژان',
            ar: 'توقيع HS256 بسر قصير قابل للتخمين وصلاحية ٣٠ يوماً',
            en: 'HS256 with weak dictionary secret & 30-day lifespan',
          },
          outcome: 'compromised',
          systemResponse: 'CRACKED OFFLINE [hashcat -m 16500] -> Weak HMAC secret recovered in 2.1s without sending a single packet to server!',
          analysis: {
            ckb: 'چونکە JWT خۆی لە لای بەکارهێنەرە، هێرشبەر دەتوانێت لەسەر کۆمپیوتەری خۆی بە بێدەنگی ملیارەها کلیل بە Hashcat تاقی بکاتەوە؛ ئەگەر کلیلەکە کەمتر بێت لە 256-bit هەڕەمەکی، دەیدۆزێتەوە و توکنی هەموو کەسێک واژۆ دەکات!',
            kmr: 'هێرشبەر ب بێدەنگی ل سەر ئامێرێ خۆ ب Hashcat کلیلا لاواز یا HS256 دشکینیت.',
            ar: 'يمكن كسر أسرار HS256 الضعيفة محلياً دون إرسال أي طلب للخادم ثم تزوير توكنات لأي مستخدم.',
            en: 'JWTs can be brute-forced 100% offline with `hashcat -m 16500`—no rate limiter can stop weak HS256 secrets!',
          },
        },
        {
          id: 'jwt-eddsa-short',
          inputPreview: 'Asymmetric EdDSA/RS256 pinned in `algorithms` + aud/iss checks + 10m TTL + Rotated Refresh Token',
          label: {
            ckb: 'کلیلی Asymmetric (EdDSA) بە جێگیرکردنی `algorithms` + تەمەنی ١٠ خولەک + Refresh Rotation',
            kmr: 'کلیلا EdDSA دگەل دیارکرنا `algorithms` و دەمێ ١٠ خولەکان',
            ar: 'توقيع غير متماثل EdDSA مع تثبيت الخوارزمية وصلاحية ١٠ دقائق وتدوير التحديث',
            en: 'Pinned EdDSA/RS256 + strict `iss`/`aud`/`exp` + 10m TTL & Refresh Rotation',
          },
          outcome: 'blocked',
          systemResponse: 'SECURE [Zero Forgery & Instant Revocation] -> Signature tamper rejected; replay window minimized.',
          analysis: {
            ckb: 'لە EdDSA/RS256 تەنها سێرڤەری Auth کلیلی تایبەتی هەیە، هەموو سێرڤەرەکانی تر تەنها کلیلی گشتییان هەیە، و جێگیرکردنی `algorithms` هەموو فێڵەکانی گۆڕینی ئەلگۆریتم پووچەڵ دەکاتەوە.',
            kmr: 'جێگیرکرنا `algorithms: ["EdDSA"]` دگەل پشکنینا `aud` و `iss` بلندترین ئاستێ پاراستنا توکنێ ددەت.',
            ar: 'تثبيت الخوارزمية غير المتماثلة وفحص `iss` و `aud` مع قصر عمر التوكن يحقق أعلى معايير أمن الهوية.',
            en: 'Pinning asymmetric algorithms prevents `alg:none` and key-confusion attacks, while short TTLs + refresh token rotation enable revocation.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'لە چوونەژوورەوە بە Google/GitHub (OAuth 2.0)، کام دوو میکانیزم ڕێگری دەکەن لە Login CSRF و دزینی کۆدی گەڕاوە (`Authorization Code Interception`)؟',
        kmr: 'د OAuth 2.0 دا کیژان دوو میکانیزم ڕێگریێ ل Login CSRF و دزینا کۆدی دکەن؟',
        ar: 'في تدفق OAuth 2.0، ما الآليتان الضروريتان لمنع Login CSRF واعتراض رمز التفويض؟',
        en: 'In an OAuth 2.0 / OIDC login flow, which implementation prevents both Login CSRF and authorization code interception?',
      },
      vulnerableSnippet: `const authUrl = \`https://idp.example/authorize?client_id=\${ID}&redirect_uri=\${URI}&response_type=code\`;`,
      choices: [
        {
          id: 'jw1',
          code: `// Enforce exact redirect_uri + cryptographic per-session 'state' + PKCE (code_challenge S256)`,
          isCorrect: true,
          feedback: {
            ckb: 'تەواو ڕاستە! پارامێتەری `state`ـی هەڕەمەکی دژی Login CSRF دەتپارێزێت، و `PKCE (S256)` دڵنیا دەبێتەوە تەنانەت ئەگەر `code` بدزرێت کەس ناتوانێت بێ `code_verifier` بیگۆڕێتەوە بە توکن!',
            kmr: 'راستە! `state` دژی CSRF و `PKCE (S256)` دژی دزینا کۆدێ چووناژوورێ دپارێزیت.',
            ar: 'صحيح! معامل `state` يمنع تزوير تسجيل الدخول، و `PKCE (S256)` يمنع استبدال الرمز المسروق.',
            en: 'Correct! Per-request `state` binds the flow against Login CSRF, and `PKCE (S256)` prevents stolen authorization codes from being exchanged.',
          },
        },
        {
          id: 'jw2',
          code: `// Use response_type=token (Implicit Flow) and allow wildcard redirect_uri=*.karejan.com`,
          isCorrect: false,
          feedback: {
            ckb: 'هەردووکیان مەترسیدارن! Implicit Flow توکنەکە دەخاتە ناو URL، و Wildcard `redirect_uri` ڕێگە دەدات کۆدەکە بنێردرێت بۆ Subdomainـێکی شکاو!',
            kmr: 'شاشە! Implicit Flow کەڤن و لاوازە و Wildcard `redirect_uri` توکنان ددزیت.',
            ar: 'خطر مضاعف! التدفق الضمني مهمل أمنياً، والسماح بنطاقات فرعية مفتوحة يسرّب رمز التفويض.',
            en: 'Deprecated & dangerous! OAuth 2.1 removes Implicit Flow entirely, and wildcard `redirect_uri` leaks codes via open redirects.',
          },
        },
        {
          id: 'jw3',
          code: `// Store sensitive National ID and phone number inside the JWT payload so backend avoids DB queries`,
          isCorrect: false,
          feedback: {
            ckb: 'وریابە! JWT شفرەکراو نییە (تەنها واژۆکراوە بە Base64) — هەر کەس توکنەکە ببینێت هەموو داتای ناوی دەخوێنێتەوە!',
            kmr: 'شاشە! JWT یا شفرەکری نینە؛ هەمی داتایێن ناڤ Payload ب Base64 دهێنە خاندن.',
            ar: 'تنبيه! الـ JWT القياسي موقّع وليس مشفراً؛ أي بيانات حساسة داخله مقروءة بسهولة.',
            en: 'Signed JWTs (JWS) are Base64URL-encoded, NOT encrypted—never store sensitive PII inside JWT payloads!',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-09',
      question: {
        ckb: 'بۆچی تەکنەلۆژیای Passkeys (FIDO2 / WebAuthn) بە «دژە-فیشینگ» (Phishing-Resistant) دادەنرێت بە بەراورد بە کۆدی ٦ ژمارەیی SMS/OTP؟',
        kmr: 'بۆچی Passkeys (WebAuthn) ب دژە-فیشینگ دهێتە نیاسین هەڤبەری کۆدێ SMS؟',
        ar: 'لماذا تُعد تقنية Passkeys (WebAuthn/FIDO2) مقاومة للتصيد الاحتيالي مقارنة برموز SMS OTP؟',
        en: 'Why are FIDO2 / WebAuthn Passkeys cryptographically phishing-resistant compared to 6-digit SMS or TOTP codes?',
      },
      options: [
        { ckb: 'چونکە وێبگەڕ واژۆی کلیلی تایبەت بەستراو بە دۆمەینی ڕاستەقینە (`Origin`) دروست دەکات؛ ماڵپەڕی ساختەی فیشینگ هەرگیز ناتوانێت واژۆ بۆ دۆمەینی ئەسڵی وەربگرێت', kmr: 'چونکی واژۆ ب دۆمەینێ ڕاستەقینە ڤە گرێداییە و ل سەر مالپەڕێ ساختە کار ناکەت', ar: 'لأن المتصفح يربط التوقيع الرقمي بالنطاق الحقيقي للموقع يستحيل استخدامه على موقع تصيد مزيف', en: 'The authenticator cryptographically binds the challenge signature to the exact browser origin—a lookalike phishing domain cannot obtain a valid signature' },
        { ckb: 'چونکە Passkey لە ١٢ ژمارە پێکدێت', kmr: 'ژ ١٢ ژمارەیان پێکدهێت', ar: 'لأنه يتكون من ١٢ رقماً', en: 'Because Passkeys use 12 digits instead of 6' },
        { ckb: 'چونکە بە ئیمێل دەنێردرێت', kmr: 'ب ئیمێلێ دهێت', ar: 'لأنه يُرسل عبر البريد', en: 'Because it is emailed over SMTP' },
        { ckb: 'چونکە پێویستی بە تۆڕ نییە', kmr: 'پێدڤی ب تۆڕێ نینە', ar: 'لأنه لا يستخدم الإنترنت', en: 'Because it disables TLS' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'مرۆڤ دەکرێت بخەڵەتێنرێت و کۆدی ٦ ژمارەیی بنووسێت لە ماڵپەڕی ساختەی `karejann-login.com`، بەڵام Passkey لە ئاستی پرۆتۆکۆلدا ناوی دۆمەینەکە دەپشکنێت و بە هیچ شێوەیەک واژۆ ناداتە دۆمەینی ساختە!',
        kmr: 'مرۆڤ دشێت کۆدێ SMS بدەتە مالپەڕێ ساختە، بەلێ WebAuthn ب شێوەیێ کریپتۆگرافی دۆمەینێ دپشکنیت.',
        ar: 'يمكن خداع المستخدم لإدخال رمز OTP في صفحة مزيفة، أما WebAuthn فيتحقق من النطاق تشفيرياً ويرفض التوقيع للمواقع المنتحلة.',
        en: 'Users can be tricked into typing OTP codes into real-time phishing proxies (Evilginx), whereas WebAuthn binds signatures strictly to the legitimate RP ID / Origin.',
      },
    },
    translations: {
      ckb: {
        title: 'ناسینەوەی مۆدێرن: کەلێنەکانی JWT، OAuth 2.0 PKCE و Passkeys',
        subtitle: 'دروستکردنی سیستەمی چوونەژوورەوەی نەشکێنراو و پاراستنی لە دزینی توکن و فیشینگ.',
        whyItMatters20x: {
          headline: 'بۆچی یەک هەڵە لە سیستەمی Authentication واتە کلیلی ماڵی هەموو بەکارهێنەران لە دەستی هێرشبەرە؟',
          realWorldImpact: 'هەڵەی `jwt.decode`، کلیلی لاوازی HS256، نەبوونی پشکنینی `aud`/`iss`، و هەڵەی `redirect_uri` لە OAuth بوونەتە هۆی داگیرکردنی یەک-کلیکی (1-Click Account Takeover) ملیۆنان هەژمار.',
          careerValue: 'لە هەموو ئەپێکی مۆدێرندا JWT، OAuth2/OIDC و MFA بەکاردێن؛ تێگەیشتن لە Refresh Token Rotation و WebAuthn Passkeys تۆ دەخاتە ئاستی Senior Auth Architect.',
          whoNeedsThis: ['ئەندازیارانی Backend و Mobile Auth', 'تویژەرانی Bug Bounty (Account Takeover)', 'داڕێژەرانی سیستەمی بانکی'],
        },
        deepConcept:
          'توکنی **JWT (JSON Web Token)** لە سێ بەشی جیاکراوە بە خاڵ پێکدێت: `Header.Payload.Signature`.\n• یەکەم ڕاستی زێڕین: Payload شفرەکراو نییە! تەنها Base64URLـە؛ هەرگیز زانیاری نهێنی تێدا هەڵمەگرە.\n• دووەم: هەرگیز پشت بە هێدەری ناو خودی توکنەکە مەبەستە بۆ دیاریکردنی ئەلگۆریتم! هەمیشە لە سێرڤەر `algorithms: ["EdDSA"]` یان `["RS256"]` جێگیر بکە تا هێرشی `alg: none` و تێکەڵکردنی کلیلی گشتی و تایبەت (Key Confusion) ڕوونەدات.\n• سێیەم: کێشەی هەڵوەشاندنەوە (Revocation): توکنی Access کورتخایەن بکە (٥–١٥ خولەک) لەگەڵ Refresh Token لەناو کۆکی `HttpOnly` کە لە هەر بەکارهێنانێکدا دەگۆڕێت (Refresh Token Rotation + Reuse Detection).\n• چوارەم: لە OAuth 2.1 هەمیشە **PKCE (`S256`)** و **`state`** و بەراوردی تەواوی `redirect_uri` بسەپێنە، و بۆ پاراستنی ئەدمین و بەکارهێنەران لە فیشینگی مۆدێرن (AiTM)، پشتگیری **Passkeys (WebAuthn)** زیاد بکە.',
        attackAnatomy: [
          'دەرهێنانی توکنی JWT و شکاندنی کلیلی HS256 بە ئۆفلاین بە ئامرازی `hashcat` ئەگەر کلیلەکە کورت بێت.',
          'تاقیکردنەوەی توکنی دروستکراو لە خزمەتگوزاری A لەسەر خزمەتگوزاری B ئەگەر سێرڤەرەکە `aud` (Audience) نەپشکنێت!',
          'لە OAuth دا، دەستکاریکردنی `redirect_uri` بۆ دزینی `code`ـی چوونەژوورەوەی قوربانی.',
        ],
        defenseBlueprint: [
          'بۆ واژۆکردنی JWT کلیلی ناهاوتای EdDSA/ES256 یان کلیلی هەڕەمەکی ٢٥٦-بیتی ڕاستەقینە بەکاربهێنە.',
          'لە `jwtVerify` بە ناچاری `algorithms`, `issuer`, `audience` دیاری بکە.',
          'ڕێگری لە Brute-Force و Credential Stuffing بکە بە Rate Limiting، دواخستنی پلەبەندی، و ئاگادارکردنەوەی چوونەژوورەوەی نامۆ.',
          'بۆ هەژمارە هەستیارەکان MFAـی دژە-فیشینگ (WebAuthn / Hardware Security Keys) چالاک بکە.',
        ],
        socDetectionRule: 'ئاگادارکردنەوەی دەستبەجێ (CRITICAL) کاتێک هەمان Refresh Tokenـی بەکارهاتوو دووبارە بەکاردەهێنرێتەوە (نیشانەی ڕوونی دزرانی توکن — هەموو خێزانی توکنەکە هەڵبوەشێنەرەوە!).',
        commonMistakes: [
          'بەکارهێنانی `jwt.decode()` لەناو Middlewareـی پاراستندا!',
          'پێدانی تەمەنی ٣٠ یان ٣٦٥ ڕۆژ بە Access Token بێ هیچ ڕێگایەکی وەستاندن کاتێک مۆبایلی بەکارهێنەر دەدزرێت.',
          'بەکارهێنانی هەمان توکنی گۆڕینی تێپەڕەوشە زیاتر لە جارێک یان نەبەستنەوەی بە کاتی کورت (١٥ خولەک).',
        ],
        executiveTakeaway: 'هەرگیز متمانە بە JWT مەکە بێ پشکنینی واژۆ، ئەلگۆریتمی جێگیر، `iss` و `aud`؛ تەمەنی کورت بکەرەوە و OAuth بە PKCE قفڵ بکە.',
      },
      kmr: {
        title: 'ناسینەوەیا مۆدێرن: کەلێنێن JWT، OAuth 2.0 PKCE و Passkeys',
        subtitle: 'ئاڤاکرنا سیستەمێ چووناژوورێ یێ پۆڵایین دژی ساختەکرنا توکنان و فیشینگێ.',
        whyItMatters20x: {
          headline: 'بۆچی کەلێنەکا بچویک د Authentication دا دگەهیتە داگیرکرنا تەمام یا هەژماران؟',
          realWorldImpact: 'بکارئینانا `jwt.decode`، کلیلێن لاواز یێن HS256 و شاشیێن OAuth `redirect_uri` ملیۆنان هەژمار ئێخستینە مەترسیێ.',
          careerValue: 'تێگەهشتنا EdDSA، Refresh Token Rotation و WebAuthn Passkeys تە دگەهینیتە ئاستێ ئەندازیارێن پێشکەفتی.',
          whoNeedsThis: ['گەشەپێدەرێن Backend و مۆبایلێ', 'لێکۆلەرێن Bug Bounty', 'ئەندازیارێن سیستەمێن بانکی'],
        },
        deepConcept:
          'JWT یا ئاسایی شفرەکری نینە بەلکو بتنێ واژۆکرییە. دڤێت ل سێرڤەری `algorithms`، `issuer` و `audience` بهێنە چەسپاندن، دەمێ Access Token کورت بیت (١٠ خولەک) و OAuth ب `state` و `PKCE (S256)` بهێتە پاراستن.',
        attackAnatomy: [
          'شکاندنا کلیلا لاواز یا HS256 ب ئۆفلاین ب رێکا Hashcat.',
          'دزینا کۆدێ OAuth ب گوهۆڕینا `redirect_uri`.',
        ],
        defenseBlueprint: [
          'واژۆیا EdDSA/RS256 دگەل دیارکرنا `algorithms` و `aud`/`iss` بکاربینە.',
          'Refresh Token Rotation دگەل Passkeys (WebAuthn) بۆ پاراستنا دژی فیشینگێ چالاک بکە.',
        ],
        socDetectionRule: 'هەلوەشاندنا تەڤایا دانیشتنێ دەمێ Refresh Token ـەکا بکارهاتی جارەکا دی دهێتە هنارتن (Token Theft Detection).',
        commonMistakes: ['بکارئینانا `jwt.decode()` ل شوینا `jwtVerify()`.', 'دانانا داتایێن نهێنی د ناڤ Payload یا JWT دا.'],
        executiveTakeaway: 'واژۆ، ئەلگۆریتم، `iss` و `aud` د هەمی توکنان دا بپشکنە و OAuth ب PKCE قایم بکە.',
      },
      ar: {
        title: 'المصادقة الحديثة: ثغرات JWT، OAuth 2.0 PKCE ومفاتيح Passkeys',
        subtitle: 'تصميم أنظمة هوية عصيّة على التزوير، سرقة الرموز، والتصيد الاحتيالي المتقدم.',
        whyItMatters20x: {
          headline: 'لماذا تُعد أخطاء المصادقة البوابة الأسرع للاستيلاء الكامل على الحسابات؟',
          realWorldImpact: 'أخطاء مثل `jwt.decode` وأسرار HS256 الضعيفة وثغرات `redirect_uri` في OAuth تسببت في اختراق حسابات بنقرة واحدة.',
          careerValue: 'إتقان تدوير رموز التحديث، تثبيت خوارزميات التوقيع، و WebAuthn مهارة أساسية لمعماريي الأمن والواجهات الخلفية.',
          whoNeedsThis: ['مهندسو الخلفية وتطبيقات الجوال', 'صائدو ثغرات الاستيلاء على الحسابات', 'مطورو الأنظمة المالية'],
        },
        deepConcept:
          'رموز JWT القياسية موقعة وليست مشفرة. يجب تثبيت الخوارزمية المسموحة (`EdDSA`/`RS256`) والتحقق من `iss` و `aud` و `exp`، مع استخدام رموز وصول قصيرة العمر وتفعيل PKCE و `state` في OAuth 2.1.',
        attackAnatomy: [
          'كسر سر HS256 الضعيف محلياً عبر Hashcat وتزوير رموز المدير.',
          'التلاعب بـ `redirect_uri` لسرقة رمز التفويض في OAuth.',
        ],
        defenseBlueprint: [
          'استخدام مفاتيح غير متماثلة مع تثبيت `algorithms` وفحص المطالبات الصارم.',
          'تدوير رموز التحديث (Refresh Token Rotation) ودعم Passkeys المقاومة للتصيد.',
        ],
        socDetectionRule: 'إبطال عائلة الجلسة بالكامل فوراً عند رصد إعادة استخدام رمز تحديث مستهلك سابقاً.',
        commonMistakes: ['استخدام `jwt.decode()` دون التحقق من التوقيع.', 'إصدار رموز وصول صالحة لعدة أشهر دون آلية إبطال.'],
        executiveTakeaway: 'ثبّت خوارزمية التحقق في JWT، قلّل عمر التوكن، وحصّن OAuth بـ PKCE ومفاتيح Passkeys.',
      },
      en: {
        title: 'Modern Authentication: JWT Pitfalls, OAuth 2.1 PKCE & Passkeys (WebAuthn)',
        subtitle: 'Architect account systems immune to token forgery, OAuth code theft, and real-time phishing.',
        whyItMatters20x: {
          headline: '20x Value Audit: One Auth Bug Hands Over Every Account in Your System',
          realWorldImpact: 'Misusing `jwt.decode()`, weak HS256 secrets cracked offline, unvalidated `aud` claims across microservices, and lax OAuth `redirect_uri` rules cause devastating 1-click Account Takeovers (ATO).',
          careerValue: 'Mastering asymmetric JWT verification, Refresh Token Rotation with reuse detection, OAuth2 PKCE, and FIDO2 Passkeys places you in the top tier of auth engineers.',
          whoNeedsThis: ['Backend & Identity Engineers', 'ATO Bug Bounty Researchers', 'Fintech & Enterprise SaaS Builders'],
        },
        deepConcept:
          'Standard JWTs (JWS) are signed, NOT encrypted. Secure verification pins `algorithms` explicitly (blocking `alg:none` and RS256-to-HS256 key confusion), validates `iss`, `aud`, and `exp`, pairs 10-minute access tokens with rotated `HttpOnly` refresh tokens, enforces PKCE (`S256`) + `state` in OAuth, and offers origin-bound WebAuthn Passkeys.',
        attackAnatomy: [
          'Offline GPU cracking (`hashcat -m 16500`) of low-entropy HS256 secrets.',
          'Cross-service token replay when `aud` is unchecked, or OAuth code theft via open `redirect_uri` matching.',
        ],
        defenseBlueprint: [
          'Sign tokens with asymmetric EdDSA/ES256 keys and pin `algorithms`, `issuer`, and `audience` during verification.',
          'Implement Refresh Token Rotation with family revocation on reuse, plus phishing-resistant WebAuthn MFA.',
        ],
        socDetectionRule: 'Trigger high-priority ATO alert and revoke entire token family whenever an already-rotated refresh token is replayed.',
        commonMistakes: ['Calling `jwt.decode()` in auth middleware.', 'Issuing 30-day stateless JWTs with zero revocation mechanism.'],
        executiveTakeaway: 'Pin asymmetric JWT algorithms, verify `iss`/`aud`/`exp`, rotate short-lived sessions, and adopt PKCE + Passkeys.',
      },
    },
  },
  {
    id: 'cyber-10',
    order: 10,
    tierId: 'tier-3',
    domain: 'business-logic',
    difficulty: 'intermediate',
    estimatedMinutes: 27,
    xpReward: 200,
    owaspRef: 'OWASP A06 · Business Logic Flaws & Concurrency Race Conditions',
    recommendedTier: 'pro',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ CLASSIC FINTECH RACE CONDITION (TOCTOU Double-Spend!)
app.post('/api/wallet/withdraw', requireAuth, async (req, res) => {
  const amount = Number(req.body.amount); // Also missing amount <= 0 check!
  const wallet = await db.wallets.findUnique({ where: { uid: req.user.uid } });

  // Time-of-Check (10 parallel requests ALL read balance = 100,000 IQD at the exact same millisecond!)
  if (wallet.balance < amount) return res.status(400).json({ error: 'Insufficient funds' });

  // Time-of-Use: All 10 requests pass the check and withdraw 1,000,000 IQD from a 100,000 IQD wallet!
  await sendPayoutToBank(req.user.uid, amount);
  await db.wallets.update({ where: { uid: req.user.uid }, data: { balance: wallet.balance - amount } });
  res.json({ ok: true });
});`,
    secureCode: `// ✅ ATOMIC TRANSACTION + ROW LOCKING + IDEMPOTENCY KEY + POSITIVE INTEGER CHECK
app.post('/api/wallet/withdraw', requireAuth, async (req, res) => {
  const { amountIqd, idempotencyKey } = WithdrawSchema.parse(req.body); // z.number().int().positive()

  const result = await db.$transaction(async (tx) => {
    // 1. Idempotency guard prevents duplicate execution
    await tx.idempotencyKeys.create({ data: { key: idempotencyKey, uid: req.user.uid } });

    // 2. Atomic conditional decrement inside DB engine (single indivisible operation!)
    const updated = await tx.$executeRaw\`
      UPDATE wallets
      SET balance = balance - \${amountIqd}
      WHERE uid = \${req.user.uid} AND balance >= \${amountIqd}
    \`;
    if (updated !== 1) throw new Error('INSUFFICIENT_FUNDS');

    return tx.payoutOutbox.create({ data: { uid: req.user.uid, amountIqd } });
  });

  res.json({ ok: true, payoutId: result.id });
});`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی هێرشی هاوکاتی بانکی (Race Condition / Double-Spend Simulator)',
        kmr: 'تاقیگەها هێرشا هەڤدەم د سیستەمێ پارەدانێ دا (Race Condition)',
        ar: 'مختبر محاكاة حالات السباق المالي (Race Condition / Double-Spend)',
        en: 'Fintech Concurrency Race Condition & Business Logic Simulator',
      },
      scenario: {
        ckb: 'باڵانسی جزدانێک تەنها `50,000 IQD`ـە. هێرشبەرێک بە HTTP/2 لە یەک میلیچرکەدا ١٠ داواکاری ڕاکێشانی `50,000 IQD` یان بڕی نێگەتیڤ دەنێرێت. ئەنجامەکە ببینە:',
        kmr: 'باڵانسا جزدانێ `50,000 IQD` ـە. هێرشبەر ١٠ داخازییان د هەمان میلیچرکە دا دهنێریت:',
        ar: 'رصيد المحفظة `50,000 IQD`. يرسل المهاجم ١٠ طلبات سحب متزامنة في نفس اللحظة أو قيمة سالبة. اختبر النتيجة:',
        en: 'A wallet holds `50,000 IQD`. Simulate parallel HTTP/2 single-packet bursts and negative-amount transfers against three backend designs:',
      },
      options: [
        {
          id: 'race-toctou',
          inputPreview: '10 parallel HTTP/2 requests: POST /withdraw {"amount": 50000} -> Read-then-Write in JS',
          label: {
            ckb: 'ناردنی ١٠ داواکاری هاوکات کاتێک کۆدەکە سەرەتا `SELECT` دەکات و دواتر `UPDATE`',
            kmr: '١٠ داخازیێن هەڤدەم ل سەر کۆدێ Read-then-Write',
            ar: '١٠ طلبات متزامنة على كود يقرأ الرصيد بـ SELECT ثم يحدثه بـ UPDATE منفصل',
            en: '10 parallel requests against non-atomic Read-then-Write check',
          },
          outcome: 'compromised',
          systemResponse: 'CRITICAL LOSS [TOCTOU Double-Spend] -> All 10 threads read 50,000 before update; attacker withdrew 500,000 IQD!',
          analysis: {
            ckb: 'لە نێوان خوێندنەوەی باڵانس و کەمکردنەوەیدا چەند میلیچرکەیەک هەیە؛ ١٠ داواکاری هاوکات هەموویان پێکەوە باڵانسی ٥٠ هەزارەکە دەبینن و هەموویان مەرجی `if` تێدەپەڕێنن!',
            kmr: 'د ناڤبەرا خاندن و نویکرنێ دا هەمی ١٠ داخازی پێکڤە مەرجی دەرباز دکەن و ١٠ جاران پارەی رادکێشن!',
            ar: 'الفجوة الزمنية بين فحص الرصيد وتحديثه (TOCTOU) تسمح لجميع الطلبات المتوازية بتجاوز الشرط وسحب الرصيد ١٠ مرات!',
            en: 'Time-of-Check to Time-of-Use (TOCTOU): concurrent threads all observe the pre-debit balance before any write commits.',
          },
        },
        {
          id: 'logic-negative',
          inputPreview: 'POST /transfer {"to":"friend","amount": -100000}',
          label: {
            ckb: 'ناردنی ژمارەی سالب (`amount: -100000`) لە گواستنەوەی پارەدا!',
            kmr: 'هنارتنا ژمارەیا سالب (`-100000`) د ڤەگوهاستنا پارەی دا',
            ar: 'إرسال مبلغ سالب (`-100000`) في عملية تحويل رصيد',
            en: 'Negative transfer amount (`amount: -100000`)',
          },
          outcome: 'compromised',
          systemResponse: 'BREACH [Signed Math Inversion] -> `sender - (-100000)` ADDED 100,000 IQD to sender and drained recipient!',
          analysis: {
            ckb: 'کەمکردنەوەی ژمارەی سالب لە بیرکاریدا دەبێتە کۆکردنەوە! هەرگیز بڕی پارە، ژمارەی کاڵا، یان خاڵ بێ مەرجی `z.number().int().positive()` وەرمەگرە و فلووس/دینار بە ژمارەی تەواو (Integer) هەڵبگرە نەک Float!',
            kmr: 'کێمکرنا ژمارەیا سالب دبیتە کۆمکرن! هەردەم مەرجێ ژمارەیا تەواو و پۆزەتیڤ (`int().positive()`) دابنێ.',
            ar: 'طرح رقم سالب يتحول رياضياً إلى جمع! يجب دائماً فرض الأعداد الصحيحة الموجبة في أي عملية مالية.',
            en: 'Subtracting a negative adds money! Always enforce `positive()` integer minor units (never floating-point math) for currency.',
          },
        },
        {
          id: 'race-atomic',
          inputPreview: 'Positive int schema + Idempotency-Key + Atomic `UPDATE wallets SET balance = balance - $1 WHERE uid = $2 AND balance >= $1`',
          label: {
            ckb: 'ترازاکشنی ئەتۆمی داتابەیس (`WHERE balance >= amount`) + Idempotency Key + ژمارەی تەواوی پۆزەتیڤ',
            kmr: 'ترازاکشنا ئەتۆمی یا داتابەیسێ + Idempotency Key + ژمارەیا پۆزەتیڤ',
            ar: 'تحديث ذري مشروط في قاعدة البيانات + مفتاح عدم التكرار (Idempotency)',
            en: 'Atomic conditional SQL decrement + Idempotency Key + positive integer schema',
          },
          outcome: 'blocked',
          systemResponse: 'SAFE [Serialized by DB Lock] -> Exactly 1 request succeeded (50,000 IQD); remaining 9 rejected with INSUFFICIENT_FUNDS.',
          analysis: {
            ckb: 'بزوێنەری داتابەیس (PostgreSQL/MySQL) لە کاتی جێبەجێکردنی `UPDATE` ڕیزەکە قفڵ دەکات (Row-Level Lock)؛ داواکارییەکانی تر ناچارن لە ڕیز بوەستن و باڵانسی نوێی `0` دەبینن!',
            kmr: 'داتابەیس ب شێوەیێ خۆکار ڕیزێ قفڵ دکەت (Row Lock) و بتنێ ڕێکێ ب ئێک داخازیا دروست ددەت.',
            ar: 'يقوم محرك قاعدة البيانات بقفل الصف ذرياً أثناء التحديث، مما يمنع السحب المزدوج بنسبة 100%.',
            en: 'The database acquires an exclusive row lock during `UPDATE ... WHERE balance >= $1`, serializing concurrent debits atomically.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'کۆپۆنێکی داشکاندن (`WELCOME50`) تەنها دەبێت یەک جار بۆ هەر بەکارهێنەرێک کار بکات. کام دیزاین ڕێگری دەکات لەوەی بەکارهێنەر بە ٢٠ داواکاری هاوکات ٢٠ جار بەکاری بهێنێت؟',
        kmr: 'کۆپۆنەک دڤێت بتنێ ئێک جار بۆ هەر بکارهێنەرەکی کار بکەت. کیژان دیزاین ڕێگریێ ل ٢٠ داخازیێن هەڤدەم دکەت؟',
        ar: 'قسيمة خصم يجب أن تُستخدم مرة واحدة فقط لكل مستخدم. أي حل يمنع استغلالها ٢٠ مرة عبر طلبات متزامنة؟',
        en: 'A promo coupon may only be redeemed once per user. Which implementation defeats parallel single-packet race conditions?',
      },
      vulnerableSnippet: `const used = await db.redemptions.findFirst({ where: { uid, code } });\nif (!used) { await applyCoupon(uid, code); await db.redemptions.create({ data: { uid, code } }); }`,
      choices: [
        {
          id: 'rc1',
          code: `// Disable the "Apply Coupon" button in React after first click`,
          isCorrect: false,
          feedback: {
            ckb: 'بێسوودە! هێرشبەر دوگمەی React بەکارناهێنێت؛ ٢٠ داواکاری HTTP لە یەک چرکەدا بە سکریپت دەنێرێت.',
            kmr: 'بێ مفایە! هێرشبەر ب سکریپتێ ٢٠ داخازییان پێکڤە دهنێریت.',
            ar: 'غير مجدٍ إطلاقاً! المهاجم يرسل حزمة طلبات متوازية مباشرة إلى الـ API.',
            en: 'Ineffective! Attackers bypass the UI and send parallel HTTP/2 requests directly.',
          },
        },
        {
          id: 'rc2',
          code: `// Unique DB constraint UNIQUE(uid, code) + insert redemption INSIDE the same atomic DB transaction before crediting`,
          isCorrect: true,
          feedback: {
            ckb: 'ئەندازیاری ڕاستەقینە! دانانی `UNIQUE(uid, code)` لەسەر ئاستی خشتەی داتابەیس لەناو هەمان Transaction وا دەکات تەنها ١ داواکاری سەربکەوێت و ١٩ـەکەی تر دەستبەجێ شکست بهێنن.',
            kmr: 'زۆر نایابە! مەرجێ `UNIQUE(uid, code)` د ناڤ داتابەیسێ و Transaction دا ب تەمامی Race Condition دگریت.',
            ar: 'حل هندسي محكم! قيد التفرد `UNIQUE(uid, code)` في قاعدة البيانات داخل معاملة ذرية يضمن نجاح طلب واحد فقط.',
            en: 'Textbook engineering! A database-enforced `UNIQUE(uid, code)` constraint inside an atomic transaction guarantees single redemption.',
          },
        },
        {
          id: 'rc3',
          code: `await new Promise((r) => setTimeout(r, 500)); // Wait 500ms before checking`,
          isCorrect: false,
          feedback: {
            ckb: 'هەڵەیە! دواخستن بە `setTimeout` پەنجەرەی هێرشی هاوکات فراوانتر دەکات نەک دایبخات!',
            kmr: 'شاشە! `setTimeout` پەنجەرا هێرشێ مەزنتر لێ دکەت!',
            ar: 'خطأ! إضافة تأخير زمني يوسّع نافذة السباق ويزيد احتمالية نجاح الهجوم!',
            en: 'Backwards! Adding artificial sleep widens the race window rather than serializing access.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-10',
      question: {
        ckb: 'بۆچی لە سیستەمی دارایی و جزدانە ئەلیکترۆنییەکاندا نابێت بڕی پارە بە ژمارەی دەیی JavaScript (`float` وەک `0.1 + 0.2`) هەژمار بکرێت؟',
        kmr: 'بۆچی د سیستەمێن پارەدانێ دا نابیت ژمارەیێن `float` یێن JavaScript بهێنە بکارئینان؟',
        ar: 'لماذا يُمنع استخدام الأعداد العشرية العائمة (`float`) لحساب الأرصدة المالية؟',
        en: 'Why must financial systems store and compute balances using integer minor units (e.g., cents/fils/IQD integers) or `DECIMAL` rather than IEEE-754 floats?',
      },
      options: [
        { ckb: 'چونکە ژمارەی Float هەڵەی خڕکردنەوەی دووانی هەیە (`0.1 + 0.2 === 0.30000000000000004`) کە دەکرێت بۆ دزینی وردەپارە لە هەزاران کرداردا (Salami Slicing) بقۆزرێتەوە', kmr: 'ژ بەر شاشیێن وردبینیا دووانی د Float دا کو دبنە ئەگەرێ شاشیا باڵانسێ', ar: 'لأن الأعداد العائمة تعاني من أخطاء التقريب الثنائي التي تُستغل في التلاعب بالأرصدة', en: 'IEEE-754 floats suffer binary rounding drift that breaks ledger invariants and enables rounding/overflow exploits' },
        { ckb: 'چونکە داتابەیس پشتگیری ژمارە ناکات', kmr: 'داتابەیس ژماران ناخوینیت', ar: 'لأن قواعد البيانات لا تقبل الأرقام', en: 'Databases cannot index numeric columns' },
        { ckb: 'چونکە تەنها بۆ CSS دروست کراوە', kmr: 'بتنێ بۆ CSS ـە', ar: 'لأنها مخصصة للتصميم فقط', en: 'Floats only work inside CSS stylesheets' },
        { ckb: 'هیچ جیاوازییەکی نییە', kmr: 'چ جوداهی نینە', ar: 'لا يوجد أي فرق', en: 'There is no difference in practice' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'هەمیشە پارە بە بچووکترین یەکەی تەواو (`Integer` / `BigInt` یان جۆری `NUMERIC/DECIMAL` لە PostgreSQL) لەگەڵ تۆماری Double-Entry Ledger هەڵبگرە.',
        kmr: 'هەردەم بڕێ پارەی ب ژمارەیا تەواو (`BigInt` / `INTEGER`) یان `DECIMAL` دگەل Ledger هەڵبگرە.',
        ar: 'تُخزن المبالغ المالية دائماً كأعداد صحيحة بأصغر وحدة نقدية أو بنوع `DECIMAL` مع دفتر أستاذ مزدوج القيد.',
        en: 'Store currency in integer minor units or fixed-precision `NUMERIC`/`DECIMAL` backed by an append-only ledger.',
      },
    },
    translations: {
      ckb: {
        title: 'کەلێنەکانی لۆژیکی بازرگانی و Race Conditions لە سیستەمی پارەداندا',
        subtitle: 'ئەو کەلێنانەی هیچ سکانەرێکی جیهان نایانبینێت و کۆمپانیا داراییەکان تووشی مایەپووچبوون دەکەن.',
        whyItMatters20x: {
          headline: 'بۆچی دوای ٢٠ جار بیرکردنەوە، ئەم وانەیە جیاوازی نێوان هاکەرێکی ئامراز-بەکارهێنەر و ئەندازیارێکی جیهانییە؟',
          realWorldImpact: 'زۆرێک لە بانکە دیجیتاڵییەکان، ماڵپەڕەکانی دراوی دیجیتاڵی و کارتی دیاری ملیۆنان دۆلاریان لەدەستداوە تەنها لەبەر ئەوەی بەکارهێنەرێک ٢٠ داواکاری ڕاکێشانی پارە یان کۆپۆنی لە یەک چرکەدا ناردووە (Double-Spend Race Condition)!',
          careerValue: 'سکانەرەکانی وەک Nessus یان Nuclei هەرگیز نازانن لۆژیکی کۆمپانیاکەت چییە؛ بۆیە ئەو کەسانەی کەلێنی Race Condition، بازدانی قۆناغەکانی پارەدان (Workflow Bypass) و ژمارەی سالب دەدۆزنەوە و چارەسەر دەکەن، بەرزترین مووچە و خەڵات وەردەگرن.',
          whoNeedsThis: ['ئەندازیارانی سیستەمی پارەدان (FIB, ZainCash, Stripe)', 'پشکنەرانی باڵای ئاسایش', 'داڕێژەرانی E-Commerce و SaaS'],
        },
        deepConcept:
          'کەلێنی لۆژیکی بازرگانی (Business Logic Vulnerability) کاتێک ڕوودەدات کە کۆدەکە لە ڕووی سینتاکسەوە بێ کێشەیە، بەڵام یاسای بازرگانییەکە دەکرێت فێڵی لێ بکرێت:\n1. **TOCTOU Race Conditions**: کاتێک سێرڤەر بە `SELECT` باڵانس دەپشکنێت و دواتر بە `UPDATE` کەمی دەکاتەوە. بە تەکنیکی **HTTP/2 Single-Packet Attack** دەتوانرێت ٢٠–٣٠ داواکاری لە هەمان مایکرۆچرکەدا بگەیەنرێتە سێرڤەر پێش ئەوەی داتابەیس فریای نوێکردنەوە بکەوێت!\n2. **State Machine / Workflow Bypass**: بازدان لە هەنگاوی ١ (سەبەتەی کڕین) ڕاستەوخۆ بۆ هەنگاوی ٤ (`/api/order/confirm`) بێ تێپەڕین بە هەنگاوی ٣ (پشتڕاستکردنەوەی پارەدان).\n3. **Signed / Boundary Math**: ناردنی ژمارەی `0`، سالب `-5`، یان `NaN` و `Infinity` لە بڕی کاڵا و گواستنەوەی باڵانسدا.',
        attackAnatomy: [
          'دەستنیشانکردنی هەموو کردارێکی سنووردار: ڕاکێشانی باڵانس، بەکارهێنانی کۆپۆن، دەنگدان، یان وەرگرتنی خەڵاتی ڕۆژانە.',
          'ئامادەکردنی ٢٠ داواکاری هاوتا و ناردنیان لە یەک کاتدا (Parallel Burst) بۆ شکاندنی پشکنینی Read-then-Write.',
          'تاقیکردنەوەی گۆڕینی دراو (Currency Confusion — پارەدان بە دینار بۆ داواکارییەکی دۆلار!).',
        ],
        defenseBlueprint: [
          'هەرگیز لۆژیکی باڵانس بە `SELECT` پاشان `UPDATE` لە کۆدی JS مەنووسە؛ هەمیشە `UPDATE ... SET balance = balance - $1 WHERE uid = $2 AND balance >= $1` یان `SELECT ... FOR UPDATE` لەناو Database Transaction بەکاربهێنە.',
          'بەکارهێنانی مەرجی `UNIQUE` لەسەر ئاستی خشتەی داتابەیس لەگەڵ **Idempotency-Key** بۆ هەموو کردارێکی دارایی.',
          'پشتڕاستکردنەوەی پارەدان تەنها لە ڕێگەی Webhookـی واژۆکراوی لایەنی سێرڤەرەوە ئەنجام بدە (بە بڕ و جۆری دراوی هاوتا)، نەک گەڕانەوەی بەکارهێنەر بۆ پەڕەی `/payment-success`!',
          'پشکنینی توندی هەموو ژمارەیەک بە `z.number().int().positive().max(MAX_LIMIT)`.',
        ],
        socDetectionRule: 'ئاگادارکردنەوەی دەستبەجێ کاتێک چەندین داواکاری POSTـی هاوشێوە لە ماوەی < 50ms لە هەمان بەکارهێنەرەوە دەگەن، یان کاتێک کۆی Ledger لەگەڵ باڵانسی خشتەکە یەک ناگرێتەوە (Reconciliation Alert).',
        commonMistakes: [
          'چالاککردنی پلانی Pro تەنها لەبەر ئەوەی بەکارهێنەر گەڕاوەتەوە بۆ بەستەری `https://site.com/checkout/success?order=123`!',
          'بەکارهێنانی قفڵی ناو میمۆری (`let isLocked = true` لەناو Node.js) کە کاتێک ٢ یان ٤ دانە Instance/Serverless Function هەبێت بە تەواوی شکست دەهێنێت!',
        ],
        executiveTakeaway: 'قفڵی ڕاستەقینەی دارایی تەنها لەناو داتابەیسە (`Atomic Conditional Update` + `UNIQUE Constraint` + `Idempotency Key`)، هەرگیز لە میمۆری فرۆنتئێند یان Node نییە.',
      },
      kmr: {
        title: 'کەلێنێن لۆژیکا بازرگانی و Race Conditions د سیستەمێ پارەدانێ دا',
        subtitle: 'پاراستنا جزدان، کۆپۆن و سیستەمێن کڕینێ ژ هێرشێن هەڤدەم و فێلێن بیرکاری.',
        whyItMatters20x: {
          headline: 'بۆچی چ سکانەرێن ئۆتۆماتیکی نەشێن ڤان کەلێنێن مەترسیدار ببینن؟',
          realWorldImpact: 'هێرشێن هەڤدەم (Double-Spend Race Conditions) ملیۆنان دۆلار ژ بانکێن دیجیتاڵی و مالپەڕێن کڕینێ بردینە.',
          careerValue: 'دۆزینەوە و گرتنا کەلێنێن لۆژیکی بلندترین خەڵات و مووچە د جیهانا سایبەر سکیورتی دا هەیە.',
          whoNeedsThis: ['ئەندازیارێن سیستەمێن پارەدانێ', 'پشکنەرێن باڵا یێن ئاسایشێ', 'گەشەپێدەرێن E-Commerce'],
        },
        deepConcept:
          'دەمێ سێرڤەر باڵانسێ ب `SELECT` دخوینیت و پاشی ب `UPDATE` کێم دکەت، ٢٠ داخازیێن هەڤدەم دشێن ٢٠ جاران پارەی راکێشن. چارەسەری بکارئینانا Atomic Conditional Update، قفڵا ڕیزا داتابەیسێ، مەرجێ `UNIQUE` و Idempotency Key ـە.',
        attackAnatomy: [
          'هنارتنا ٢٠ داخازیێن هەڤدەم ب HTTP/2 بۆ شکاندنا پشکنینا باڵانس یان کۆپۆنێ.',
          'تاقیکرنا ژمارەیێن سالب و بازدانا قۆناغێن پارەدانێ.',
        ],
        defenseBlueprint: [
          'کێمکرنا باڵانسێ ب ئێک فەرمانا ئەتۆمی (`WHERE balance >= amount`) د ناڤ Transaction دا ئەنجام بدە.',
          '`UNIQUE` constraints و Idempotency Keys و پشکنینا ژمارەیێن تەواو یێن پۆزەتیڤ بکاربینە.',
        ],
        socDetectionRule: 'چاڤدێریکرنا کۆمەڵە داخازیێن هەڤدەم (< 50ms) و بەراوردکرنا بەردەوام یا Ledger دگەل باڵانسێ.',
        commonMistakes: ['قفڵکرنا د ناڤ میمۆرییا Node دا ل سەر سیستەمێن Serverless.', 'چالاککرنا کاڵایی ب تنێ ب زڤڕینا بکارهێنەری بۆ بەستەرێ `/success`.'],
        executiveTakeaway: 'هەمی کردارێن دارایی د ناڤ ترازاکشنێن ئەتۆمی یێن داتابەیسێ دا ب Idempotency Key قفڵ بکە.',
      },
      ar: {
        title: 'ثغرات منطق الأعمال وحالات السباق المالي (Business Logic & Race Conditions)',
        subtitle: 'إغلاق ثغرات السحب المزدوج، التلاعب بالقيم السالبة، وتجاوز خطوات الدفع التي تعجز الماسحات عن رؤيتها.',
        whyItMatters20x: {
          headline: 'لماذا تُعد هذه المهارة الفارق الحقيقي بين الفحص الآلي وهندسة الأمن النخبوية؟',
          realWorldImpact: 'تسببت هجمات السباق (TOCTOU Double-Spend) في خسائر بملايين الدولارات لمنصات الدفع والمتاجر الإلكترونية خلال ثوانٍ.',
          careerValue: 'أعلى الثغرات قيمة في سوق العمل وبرامج المكافآت لأن اكتشافها وإصلاحها يتطلب فهماً هندسياً عميقاً للتزامن.',
          whoNeedsThis: ['مهندسو أنظمة الدفع والمحافظ', 'مختبرو الاختراق المتقدمون', 'معماريو التجارة الإلكترونية'],
        },
        deepConcept:
          'فصل قراءة الرصيد عن تحديثه يفتح نافذة سباق للطلبات المتوازية عبر HTTP/2. الحل الهندسي يعتمد على التحديث الذري المشروط داخل قاعدة البيانات، قيود التفرد `UNIQUE`، مفاتيح عدم التكرار `Idempotency-Key`، والتحقق من الأعداد الصحيحة الموجبة.',
        attackAnatomy: [
          'إرسال حزمة طلبات متزامنة في نفس اللحظة لاستغلال الفجوة بين الفحص والتحديث.',
          'اختبار القيم السالبة أو تخطي خطوة تأكيد الدفع.',
        ],
        defenseBlueprint: [
          'تنفيذ الخصم المالي ذرياً بشرط `WHERE balance >= amount` داخل معاملة قاعدة البيانات.',
          'فرض قيود `UNIQUE` ومفاتيح Idempotency والتحقق من الدفع عبر Webhook موقّع فقط.',
        ],
        socDetectionRule: 'التنبيه عند رصد دفعات طلبات متطابقة خلال أجزاء من الثانية أو أي انحراف في مطابقة دفتر الأستاذ.',
        commonMistakes: ['استخدام متغيرات قفل في ذاكرة التطبيق لا تعمل عبر عدة خوادم.', 'تفعيل الاشتراك بمجرد زيارة رابط `/success`.'],
        executiveTakeaway: 'اعتمد التحديثات الذرية وقيود قاعدة البيانات ومفاتيح Idempotency لحماية كل عملية مالية.',
      },
      en: {
        title: 'Business Logic Flaws & Concurrency Race Conditions (Double-Spend Defense)',
        subtitle: 'Defeat HTTP/2 single-packet race conditions, workflow bypasses, and ledger manipulation.',
        whyItMatters20x: {
          headline: '20x Value Audit: Where Automated Scanners Are Blind and Financial Losses Are Instant',
          realWorldImpact: 'Non-atomic Read-then-Write balance/coupon checks allow attackers using HTTP/2 single-packet bursts to withdraw funds or redeem credits 10–30x simultaneously.',
          careerValue: 'Auditing and architecting atomic financial state machines is one of the highest-paid specializations in fintech engineering and elite bug bounty hunting.',
          whoNeedsThis: ['Fintech & Payment Engineers', 'Senior Backend Architects', 'Advanced AppSec Auditors'],
        },
        deepConcept:
          'TOCTOU (Time-of-Check to Time-of-Use) flaws arise whenever application code reads state (`SELECT`), branches in memory (`if`), and writes later (`UPDATE`). True concurrency safety delegates serialization to the database via atomic conditional updates (`WHERE balance >= $1`), `SELECT ... FOR UPDATE`, `UNIQUE` constraints, and mandatory `Idempotency-Key` ledgers.',
        attackAnatomy: [
          'Synchronizing 20+ HTTP/2 requests in a single TCP packet to win the Read-then-Write race window on withdrawals, coupons, or invites.',
          'Submitting negative integers, currency mismatches, or skipping checkout state transitions.',
        ],
        defenseBlueprint: [
          'Execute balance debits as atomic conditional database statements inside transactions.',
          'Enforce database-level `UNIQUE` constraints and `Idempotency-Key` records.',
          'Fulfill orders strictly from verified server-to-server webhook signatures matching exact amount and currency.',
        ],
        socDetectionRule: 'Alert on sub-50ms parallel mutation bursts per user and run continuous automated double-entry ledger reconciliation.',
        commonMistakes: ['Using in-memory JS mutexes across horizontally scaled / serverless instances.', 'Trusting client redirects to `/payment/success` as proof of payment.'],
        executiveTakeaway: 'Never check-then-act in application memory for money or quotas—enforce atomicity, uniqueness, and idempotency inside the database.',
      },
    },
  },
  {
    id: 'cyber-11',
    order: 11,
    tierId: 'tier-3',
    domain: 'api-auth',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    xpReward: 195,
    owaspRef: 'OWASP A10 · Server-Side Request Forgery (SSRF) & Cloud IMDSv2',
    recommendedTier: 'pro',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ CRITICAL SSRF: Server fetches arbitrary user-controlled URL!
app.post('/api/import-avatar', requireAuth, async (req, res) => {
  // Attacker sends: {"imageUrl": "http://169.254.169.254/latest/meta-data/iam/security-credentials/prod-role"}
  const response = await fetch(req.body.imageUrl);
  const data = await response.text();
  res.send(data); // Leaks AWS/Cloud temporary root IAM keys straight to attacker!
});`,
    secureCode: `// ✅ HARDENED SSRF DEFENSE: HTTPS Only + DNS Resolution IP Check + Redirect Block + IMDSv2
import dns from 'node:dns/promises';
import net from 'node:net';

function isPrivateOrLinkLocalIp(ip: string): boolean {
  // Blocks loopback (127.x, ::1), RFC1918 (10.x, 172.16-31.x, 192.168.x), and Cloud Metadata (169.254.x.x)!
  return (
    ip === '::1' || ip.startsWith('fe80:') || ip.startsWith('fc') || ip.startsWith('fd') ||
    /^(127\\.|10\\.|192\\.168\\.|169\\.254\\.|0\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(ip)
  );
}

export async function safeExternalImageFetch(rawUrl: string) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' || parsed.port) throw new Error('HTTPS port 443 required');

  const records = await dns.lookup(parsed.hostname, { all: true });
  if (records.length === 0 || records.some((r) => !net.isIP(r.address) || isPrivateOrLinkLocalIp(r.address))) {
    throw new Error('Blocked internal/private network destination');
  }

  // redirect: 'error' prevents 302 redirect bypasses to http://169.254.169.254!
  return fetch(parsed.toString(), { redirect: 'error', signal: AbortSignal.timeout(4000) });
}`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی فایەروۆڵی دەرچوون و ڕێگری لە SSRF (Cloud Metadata & Egress Guard)',
        kmr: 'تاقیگەها گرتنا هێرشا SSRF و پاراستنا Cloud Metadata',
        ar: 'مختبر الحماية من تزوير الطلبات من جانب الخادم (SSRF) وبيانات السحابة',
        en: 'SSRF Cloud Metadata & DNS/Redirect Bypass Simulator',
      },
      scenario: {
        ckb: 'ئەپڵیکەیشنەکەت تایبەتمەندی «هێنانی وێنە لە لینکەوە» یان «تاقیکردنەوەی Webhook»ـی هەیە. سێ فێڵی بەناوبانگی SSRF تاقیبکەرەوە بۆ ئەوەی ببینیت بۆچی فلتەری سادە دەشکێت:',
        kmr: 'ئەپێ تە وێنەیان ژ بەستەری دئینیت. سێ فێلێن بەناڤبانگ یێن SSRF تاقی بکە:',
        ar: 'يوفر تطبيقك ميزة جلب صورة عبر رابط. اختبر ثلاث تقنيات شهيرة لاستغلال SSRF وكيف يتم صدّها:',
        en: 'Your app fetches user-supplied webhook/avatar URLs. Test three real-world SSRF vectors against server egress defenses:',
      },
      options: [
        {
          id: 'ssrf-imds',
          inputPreview: 'url = "http://169.254.169.254/latest/meta-data/iam/security-credentials/"',
          label: {
            ckb: 'داواکردنی ناونیشانی تایبەتی Cloud Metadata (`169.254.169.254`) لەسەر کڵاود',
            kmr: 'داخازکرنا ناڤنیشانا Cloud Metadata (`169.254.169.254`)',
            ar: 'طلب عنوان خدمة البيانات الوصفية للسحابة (`169.254.169.254`)',
            en: 'Direct Cloud Instance Metadata Service (`169.254.169.254`) request',
          },
          outcome: 'compromised',
          systemResponse: 'CLOUD BREACH [IMDSv1 Credential Theft] -> Server fetched internal AWS/GCP IAM role credentials and returned them!',
          analysis: {
            ckb: 'لەسەر AWS، GCP و Azure ناونیشانی `169.254.169.254` تەنها لەناو خودی سێرڤەرەکەوە دەبینرێت؛ بەهۆی SSRF هێرشبەر سێرڤەرەکەت دەکاتە پرد بۆ دزینی کلیلی کڵاودەکەت (هەمان میکانزمی هاککردنی بەناوبانگی Capital One)!',
            kmr: 'ناڤنیشانا `169.254.169.254` کلیلێن کڵاودێ تێدا نە؛ ب رێکا SSRF سێرڤەر ب خۆ وان کلیلان ددەتە هێرشبەری!',
            ar: 'العنوان `169.254.169.254` متاح من داخل الخادم السحابي فقط؛ عبر SSRF يُجبر الخادم على تسريب مفاتيح IAM الخاصة به.',
            en: 'Cloud instances expose temporary IAM credentials at link-local `169.254.169.254`. Unfiltered `fetch()` leaks cloud keys directly.',
          },
        },
        {
          id: 'ssrf-302-bypass',
          inputPreview: 'url = "https://attacker.example/pic.png" -> Returns HTTP 302 Location: http://127.0.0.1:6379/',
          label: {
            ckb: 'تێپەڕاندنی فلتەری سەرەتایی بە وەڵامی `HTTP 302 Redirect` بەرەو `127.0.0.1`',
            kmr: 'دەربازکرنا فلتەری ب رێکا `302 Redirect` بەرەڤ تۆڕا ناڤخۆیی',
            ar: 'تجاوز فحص الرابط الأولي عبر إعادة توجيه `HTTP 302` إلى `127.0.0.1`',
            en: 'Bypassing naive URL check via `HTTP 302 Redirect` to `127.0.0.1`',
          },
          outcome: 'compromised',
          systemResponse: 'BYPASSED [Open Redirect Follow] -> Initial URL looked public, but `fetch` silently followed 302 redirect into internal Redis!',
          analysis: {
            ckb: 'ئەگەر تەنها لینکی یەکەم بپشکنیت و `redirect: "follow"` چالاک بێت، ماڵپەڕی هێرشبەر سەرەتا دۆمەینێکی ئاسایی پیشان دەدات و پاشان بە `302` سێرڤەرەکەت دەنێرێتە ناو تۆڕی ناوخۆیی!',
            kmr: 'ئەگەر `redirect: "error"` دانەنی، سێرڤەرێ هێرشبەری دێ ب `302` سێرڤەرێ تە بەتە ناڤ `127.0.0.1`!',
            ar: 'فحص الرابط الأول لا يكفي إذا كان العميل يتبع تحويلات 302 تلقائياً نحو الشبكة الداخلية!',
            en: 'Checking only the initial URL fails when the HTTP client automatically follows a `302` redirect to an internal IP!',
          },
        },
        {
          id: 'ssrf-egress-imdsv2',
          inputPreview: 'HTTPS-only + Resolved IP private-range block + `redirect: "error"` + Dedicated Egress Proxy + Cloud IMDSv2',
          label: {
            ckb: 'پشکنینی IP دوای DNS + کوشتنی Redirect + فایەروۆڵی Egress + ناچارکردنی IMDSv2',
            kmr: 'پشکنینا IP پشتی DNS + گرتنا Redirect + IMDSv2',
            ar: 'فحص IP المحلل + تعطيل التحويلات + عزل الشبكة الخارجة + فرض IMDSv2',
            en: 'Resolved-IP CIDR block + `redirect: "error"` + Egress VPC Isolation + IMDSv2',
          },
          outcome: 'blocked',
          systemResponse: 'DEFENDED [Multi-Layer SSRF Shield] -> Private CIDR blocked, redirects denied, and IMDSv2 rejects PUT-less metadata reads.',
          analysis: {
            ckb: 'بە ناچارکردنی IMDSv2 لەسەر کڵاود (کە پێویستی بە داواکاری `PUT` و هێدەری تایبەت هەیە) تەنانەت ئەگەر SSRFـی سادەی `GET` ڕووش بدات، کلیلی کڵاود هەرگیز نادزرێت!',
            kmr: 'تێکەڵکرنا پشکنینا IP، گرتنا Redirect و IMDSv2 هەمی ڕێکێن SSRF ب تەمامی دگریت.',
            ar: 'الجمع بين حظر عناوين الشبكة الخاصة وتعطيل التحويلات وفرض IMDSv2 يحصّن السحابة بعمق.',
            en: 'Blocking private resolved IPs + disabling redirects + enforcing Cloud IMDSv2 (`PUT` session token required) neutralizes cloud SSRF.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'بۆچی پشکنینی `if (url.includes("127.0.0.1") || url.includes("localhost"))` بە تەنها ناتوانێت ڕێگری لە SSRF بکات؟ کام چارەسەر دروستە؟',
        kmr: 'بۆچی بلۆککرنا پەیڤا `localhost` و `127.0.0.1` ب تنێ تێر ناکەت؟ کیژان چارەسەری دروستە؟',
        ar: 'لماذا يفشل حظر النص `127.0.0.1` و `localhost` في منع SSRF، وما الحل الصحيح؟',
        en: 'Why does string-blacklisting `"localhost"` and `"127.0.0.1"` fail miserably against SSRF, and which fix is sound?',
      },
      vulnerableSnippet: `if (url.includes('127.0.0.1') || url.includes('localhost')) throw new Error('Blocked');\nawait fetch(url);`,
      choices: [
        {
          id: 'ss1',
          code: `// Attackers use http://2130706433, http://[::1], http://127.1, or DNS A-record -> Resolve DNS first, verify all IPs are public, pin socket IP, and set redirect: 'error'`,
          isCorrect: true,
          feedback: {
            ckb: 'زیرەکانەیە! ناونیشانی IP دەکرێت بە ژمارەی تەواو (`2130706433`)، هێکس، IPv6 (`[::1]`)، یان دۆمەینێکی وەک `localtest.me` کە ئاماژە بە `127.0.0.1` دەکات بنووسرێت! دەبێت IPـی دوای شیکردنەوەی DNS بپشکنرێت.',
            kmr: 'راستە! هێرشبەر دشێت `127.1`، `[::1]` یان تۆمارا DNS بکاربینیت؛ دڤێت IP یا ڕاستەقینە پشتی DNS بهێتە پشکنین.',
            ar: 'صحيح تماماً! يمكن تمثيل العنوان المحلي عشرياً أو بـ IPv6 أو عبر سجل DNS؛ يجب فحص عنوان IP الفعلي وتثبيته مع منع التحويلات.',
            en: 'Spot on! Decimal IPs (`2130706433`), `127.1`, IPv6 `[::1]`, and custom DNS `A` records all bypass string checks—you must validate the resolved socket IP and disable redirects.',
          },
        },
        {
          id: 'ss2',
          code: `if (url.toLowerCase().includes('169.254')) throw new Error('Blocked');`,
          isCorrect: false,
          feedback: {
            ckb: 'دەبەزێنرێت بە فۆرماتی Octal/Hex یان بە دۆمەینێکی DNS (`ssrf.attacker.com -> 169.254.169.254`) یان `302 Redirect`!',
            kmr: 'شاشە! ب تۆمارەکا DNS یان `302 Redirect` ب ساناهی دهێتە دەربازکرن.',
            ar: 'يفشل أمام سجلات DNS المخصصة وإعادة التوجيه 302 والترميز البديل للعناوين.',
            en: 'Easily bypassed via custom DNS A-records resolving to `169.254.169.254` or HTTP 302 redirects.',
          },
        },
        {
          id: 'ss3',
          code: `await fetch(url, { headers: { 'X-No-SSRF': 'true' } });`,
          isCorrect: false,
          feedback: {
            ckb: 'هیچ هێدەرێکی ستاندارد بە ناوی `X-No-SSRF` بوونی نییە!',
            kmr: 'چ هێدەرەک ب ڤی ناڤی نینە!',
            ar: 'لا توجد ترويسة قياسية بهذا الاسم.',
            en: 'No such HTTP header exists; egress validation must be enforced on the server/network layer.',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-11',
      question: {
        ckb: 'کام تەکنیکی پێشکەوتوو وا دەکات دۆمەینێک لە کاتی پشکنینی یەکەمدا IPـیەکی گشتی بدات، بەڵام چرکەیەک دواتر لە کاتی `fetch`دا IPـی ناوخۆیی `127.0.0.1` بدات؟',
        kmr: 'کیژان تەکنیک د پشکنینا ئێکێ دا IP یا گشتی ددەت و چرکەیەکێ پاشتر دگوهۆڕیت بۆ `127.0.0.1`؟',
        ar: 'ما الهجوم الذي يعيد فيه خادم DNS عنوان IP عاماً أثناء الفحص ثم يعيد `127.0.0.1` عند الاتصال الفعلي؟',
        en: 'Which attack returns a public IP during initial `dns.lookup()` validation, then flips to `127.0.0.1` with `TTL=0` during the subsequent `fetch()`?',
      },
      options: [
        { ckb: 'DNS Rebinding (پێویستە هەمان IPـی پشکنراو ڕاستەوخۆ بە Socketـەکەوە ببەسترێتەوە یان Egress Proxy بەکاربهێنرێت)', kmr: 'DNS Rebinding', ar: 'DNS Rebinding (إعادة ربط DNS)', en: 'DNS Rebinding (mitigated by pinning the validated IP in a custom HTTP Agent or isolated egress proxy)' },
        { ckb: 'SQL Injection', kmr: 'SQL Injection', ar: 'SQL Injection', en: 'SQL Injection' },
        { ckb: 'Clickjacking', kmr: 'Clickjacking', ar: 'Clickjacking', en: 'Clickjacking' },
        { ckb: 'Tabnabbing', kmr: 'Tabnabbing', ar: 'Tabnabbing', en: 'Reverse Tabnabbing' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'لە DNS Rebinding دا `TTL=0` دادەنرێت؛ بۆیە ئەگەر دوو جار DNS پرسیار بکرێت (جارێک بۆ پشکنین و جارێک لەناو `fetch`)، جاری دووەم دەگۆڕێت! چارەسەر: بەستنەوەی هەمان IP لەناو Custom Lookup Agent یان Egress Firewall.',
        kmr: 'DNS Rebinding ب `TTL=0` دۆمەینی د ناڤبەرا دوو پرسیاران دا دگوهۆڕیت؛ گرێدانا IP د ناڤ Agent دا چارەسەرییە.',
        ar: 'يستغل DNS Rebinding انتهاء TTL الصفري بين الفحص والاتصال؛ والحل هو تثبيت الـ IP المعتمد في طبقة المقابس أو جدار خروج معزول.',
        en: 'DNS Rebinding abuses `TTL=0` between check and connect (another TOCTOU!). Pin the validated IP in the socket lookup callback or route through an isolated egress proxy.',
      },
    },
    translations: {
      ckb: {
        title: 'ساختەکاری داواکاری سێرڤەر (SSRF) و پاراستنی ژێرخانی کڵاود',
        subtitle: 'چۆن ڕێگری دەکەیت لەوەی هێرشبەر سێرڤەرەکەت بکاتە داردەست بۆ هێرشکردنە سەر تۆڕی ناوخۆیی و دزینی کلیلی AWS/Cloud؟',
        whyItMatters20x: {
          headline: 'بۆچی OWASP تایبەت بەشی A10ـی تەرخان کردووە بۆ SSRF لە سەردەمی کڵاود و AI؟',
          realWorldImpact: 'ئەمڕۆ هەموو ئەپێک لینک وەردەگرێت: تاقیکردنەوەی Webhook، دروستکردنی PDF لە HTML، هێنانی پێشبینینی بەستەر (Link Preview)، یان خوێندنەوەی پەڕە بۆ AI Agent! یەک SSRF دەتوانێت فایەروۆڵی دەرەوە ببەزێنێت و کلیلی تەواوی کڵاودەکەت بدزێت.',
          careerValue: 'لە پشکنینی ئەپە مۆدێرنەکانی Cloud و AI دا، SSRF یەکێکە لە گرانبەهاترین کەلێنەکان و تێگەیشتن لە DNS Rebinding و IMDSv2 نیشانەی شارەزایی قووڵی تەلارسازییە.',
          whoNeedsThis: ['ئەندازیارانی Cloud و Backend', 'پەرەپێدەرانی AI Agents و Webhooks', 'تویژەرانی Bug Bounty'],
        },
        deepConcept:
          'لە هێرشی **SSRF (Server-Side Request Forgery)** دا، هێرشبەر خۆی ناتوانێت دەستی بگاتە تۆڕی ناوخۆیی سێرڤەرەکەت (`127.0.0.1`, `10.0.0.x`, `169.254.169.254`) چونکە فایەروۆڵ ڕێگرە؛ بۆیە لینکێک دەدات بە ئەپڵیکەیشنەکەی تۆ تا **سێرڤەرەکەی تۆ لە ناوەوە داواکارییەکە بنێرێت!**\n\nشوێنە باوەکانی دروستبوونی SSRF:\n• `fetch(req.body.webhookUrl)` یان `axios.get(req.query.avatar)`\n• دروستکەرەکانی PDF (وەک Puppeteer / wkhtmltopdf) کاتێک بەکارهێنەر `<iframe src="http://169.254.169.254/...">` دەخاتە ناو دەقی پسوڵەکەوە!\n• پارسەری XML (XXE) و گۆڕەری وێنە و ڤیدیۆ (FFmpeg / ImageMagick).',
        attackAnatomy: [
          'تاقیکردنەوەی وەرگری URL بە ناونیشانی ناوخۆیی، IPv6 `[::1]`، فۆرماتی ژمارەیی `http://2130706433`، یان کڵاود میتاداتا `169.254.169.254`.',
          'بەکارهێنانی `302 Redirect` یان `DNS Rebinding` بۆ تێپەڕاندنی پشکنینی سەرەتایی.',
        ],
        defenseBlueprint: [
          'ئەگەر تەنها پەیوەندی بە چەند دۆمەینێکی دیاریکراوەوە دەکەیت، لیستی سپی توند (Strict Host Allowlist) بەکاربهێنە.',
          'ئەگەر پێویستە لینکی گشتی وەربگریت (وەک Webhook): تەنها `https:` لەسەر پۆرتی `443` قبوڵ بکە، `redirect: "error"` دابنێ، و لەناو Custom Socket Agent دا IPـی دوای DNS بپشکنە و هەموو مەودای تایبەت (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`, `fc00::/7`) بلۆک بکە.',
          'لەسەر ئاستی ژێرخانی کڵاود: **IMDSv2** ناچاری بکە (IMDSv1 بکوژێنەرەوە!) و فایەروۆڵی دەرچوون (Egress Network Policy) دابنێ تا کۆنتەینەری وێب نەتوانێت هیچ پەیوەندییەک بە IPـی ناوخۆیی بگرێت.',
        ],
        socDetectionRule: 'بلۆککردن و ئاگادارکردنەوەی دەستبەجێ لەسەر هەر هەوڵێکی پەیوەندیکردنی کۆنتەینەری ئەپ بەرەو `169.254.169.254` یان پۆرتە ناوخۆییە نەناسراوەکان.',
        commonMistakes: [
          'پشکنینی URL بە Regex بێ شیکردنەوەی DNS.',
          'ڕێگەدان بە شوێنکەوتنی خۆکاری `301/302 Redirects` لە `axios` یان `fetch`.',
          'ڕێندەرکردنی HTMLـی بەکارهێنەر بۆ PDF لەناو هەمان سێرڤەری سەرەکی کە کلیلی ناوخۆیی تێدایە!',
        ],
        executiveTakeaway: 'هەرگیز مەهێڵە سێرڤەرەکەت کوێرانە لینکی بەکارهێنەر بکاتەوە؛ Egress Firewall و IMDSv2 لەسەر کڵاود چالاک بکە و IPـی Socket قفڵ بکە.',
      },
      kmr: {
        title: 'ساختەکرنا داخازییا سێرڤەری (SSRF) و پاراستنا Cloud Metadata',
        subtitle: 'ڕێگریکرن ژ بکارئینانا سێرڤەرێ تە وەک پردەک بۆ لێدانا تۆڕا ناڤخۆیی و دزینا کلیلێن کڵاودێ.',
        whyItMatters20x: {
          headline: 'بۆچی SSRF ئێکە ژ مەترسیدارترین کەلێنێن سەردەمێ کڵاود و زیرەکییا دەستکرد؟',
          realWorldImpact: 'یەک کەلێنا SSRF د Webhook یان PDF Generator دا دشێت کلیلێن IAM یێن AWS/Cloud ژ `169.254.169.254` بدزیت.',
          careerValue: 'تێگەهشتنا DNS Rebinding، Egress Isolation و IMDSv2 کارامەییەکا زێڕینە بۆ ئەندازیارێن کڵاود و Bug Bounty.',
          whoNeedsThis: ['ئەندازیارێن Cloud و Backend', 'گەشەپێدەرێن AI و Webhooks', 'لێکۆلەرێن Bug Bounty'],
        },
        deepConcept:
          'د SSRF دا هێرشبەر بەستەرەکی ددەتە سێرڤەری دا کو سێرڤەر ژ ناڤدا پەیوەندیێ ب تۆڕا تایبەت یان Cloud Metadata بکەت. دڤێت IP پشتی DNS بهێتە پشکنین و گرێدان، `redirect: "error"` بهێتە دانان و IMDSv2 بهێتە سەپاندن.',
        attackAnatomy: [
          'هنارتنا ناڤنیشانێن `169.254.169.254`، `[::1]`، یان بکارئینانا `302 Redirect` و `DNS Rebinding`.',
        ],
        defenseBlueprint: [
          'بلۆککرنا هەمی مەودایێن IP یێن تایبەت پشتی DNS دگەل گرتنا Redirects.',
          'سەپاندنا IMDSv2 و فایەروۆڵا دەرچوونێ (Egress Network Policy) ل سەر کۆنتەینەران.',
        ],
        socDetectionRule: 'ئاگەهدارکرنا بلەز ل سەر هەر ترافیکەکا دەرچووی ژ کۆنتەینەرێ وێبێ بەرەڤ `169.254.169.254`.',
        commonMistakes: ['بلۆککرنا پەیڤا `localhost` ب تنێ بێ پشکنینا DNS.', 'هێلانا خۆکارا `302 Redirect` د `fetch`/`axios` دا.'],
        executiveTakeaway: 'دەرچوونا تۆڕا سێرڤەری ب Egress Policy جودا بکە، Redirect بگرە و IMDSv2 چالاک بکە.',
      },
      ar: {
        title: 'تزوير الطلبات من جانب الخادم (SSRF) وحماية بيانات السحابة IMDSv2',
        subtitle: 'منع المهاجمين من استغلال خادمك للوصول إلى الشبكة الداخلية وسرقة مفاتيح السحابة.',
        whyItMatters20x: {
          headline: 'لماذا خصصت OWASP بنداً مستقلاً لثغرات SSRF في التطبيقات السحابية الحديثة؟',
          realWorldImpact: 'ثغرة SSRF واحدة في معاينة الروابط أو مولدات PDF أو Webhooks كفيلة بتسريب مفاتيح IAM السحابية الكاملة.',
          careerValue: 'إتقان صد تجاوزات DNS Rebinding والتحويلات وعزل مخارج الشبكة مهارة أساسية لمهندسي السحابة وصائدي الثغرات.',
          whoNeedsThis: ['مهندسو السحابة والخلفية', 'مطورو وكلاء AI و Webhooks', 'باحثو الأمن السيبراني'],
        },
        deepConcept:
          'تستغل SSRF ثقة الشبكة الداخلية بالخادم نفسه للوصول إلى خدمات معزولة أو عنوان البيانات الوصفية `169.254.169.254`. تتطلب الحماية فحص وتثبيت الـ IP المحلل بعد DNS، منع التحويلات `302`، عزل حركة الخروج (Egress)، وفرض IMDSv2.',
        attackAnatomy: [
          'تمرير عناوين داخلية بصيغ بديلة أو استخدام تحويل `302` وإعادة ربط DNS (`TTL=0`) لتجاوز الفلتر الأولي.',
        ],
        defenseBlueprint: [
          'قصر الجلب على HTTPS، منع التحويلات، وحظر جميع نطاقات IP الخاصة والربط المحلي على مستوى المقبس.',
          'فرض IMDSv2 وتطبيق سياسات شبكة تمنع الحاويات من مخاطبة الشبكة الداخلية.',
        ],
        socDetectionRule: 'رصد وحظر أي اتصال صادر من حاويات التطبيق نحو `169.254.169.254` أو منافذ الإدارة الداخلية.',
        commonMistakes: ['الفحص النصي السطحي للرابط دون تحليل DNS.', 'ترك تتبع التحويلات التلقائي مفعلاً في مكتبة HTTP.'],
        executiveTakeaway: 'لا تجلب روابط خارجية من نفس شبكة الأسرار؛ ثبّت فحص الـ IP، عطّل التحويلات، وافرض IMDSv2.',
      },
      en: {
        title: 'OWASP A10: Server-Side Request Forgery (SSRF) & Cloud IMDSv2 Defense',
        subtitle: 'Stop attackers from pivoting through URL fetchers, webhooks, and PDF renderers into internal cloud networks.',
        whyItMatters20x: {
          headline: '20x Value Audit: The #1 Cloud Pivot Vector in Modern Microservices & AI Apps',
          realWorldImpact: 'Every webhook tester, link unfurler, headless-browser PDF generator, and AI web-browsing tool is a potential SSRF gateway into `169.254.169.254` cloud IAM credentials and internal Redis/admin services.',
          careerValue: 'Understanding decimal/IPv6 bypasses, 302 redirect hops, DNS Rebinding (`TTL=0`), egress proxies, and AWS/GCP IMDSv2 hardening is mandatory for cloud security roles.',
          whoNeedsThis: ['Cloud & Backend Engineers', 'AI Tooling & Webhook Developers', 'Cloud Penetration Testers'],
        },
        deepConcept:
          'SSRF coerces a trusted server into issuing HTTP requests inside private trust zones. Naive URL regexes crumble against alternate IP encodings, open redirects, and DNS Rebinding; robust defense validates and pins resolved socket IPs, rejects redirects, isolates egress traffic at the network layer, and enforces session-oriented Cloud IMDSv2.',
        attackAnatomy: [
          'Submitting `http://169.254.169.254/...`, IPv6 `[::1]`, decimal `2130706433`, `302` redirectors, or `TTL=0` DNS-rebinding domains to server-side fetchers.',
        ],
        defenseBlueprint: [
          'Enforce `https:` on port 443, set `redirect: "error"`, and block all RFC1918, loopback, and link-local CIDRs in a pinned custom DNS/socket lookup.',
          'Disable Cloud IMDSv1 in favor of IMDSv2 and route untrusted fetches through a dedicated, zero-privilege egress proxy subnet.',
        ],
        socDetectionRule: 'Alert immediately on any application container egress attempt toward `169.254.169.254` or RFC1918 management ports.',
        commonMistakes: ['Blacklisting `"localhost"` strings without inspecting resolved DNS A/AAAA records.', 'Rendering untrusted HTML-to-PDF inside privileged VPC subnets.'],
        executiveTakeaway: 'Pin validated public socket IPs, disable HTTP redirects, isolate egress networks, and mandate Cloud IMDSv2.',
      },
    },
  },
  {
    id: 'cyber-12',
    order: 12,
    tierId: 'tier-3',
    domain: 'api-auth',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    xpReward: 195,
    owaspRef: 'OWASP API3/API4 · Mass Assignment, Rate Limiting & Secure File Uploads',
    recommendedTier: 'pro',
    codeLanguage: 'typescript',
    vulnerableCode: `// ❌ MASS ASSIGNMENT (BOPLA) + UNSAFE FILE UPLOAD PATH TRAVERSAL
app.patch('/api/profile', requireAuth, async (req, res) => {
  // Attacker sends: {"displayName":"Azhan", "role":"super_admin", "plan":"pro"}!
  const updated = await db.users.update({
    where: { uid: req.user.uid },
    data: req.body, // Blindly spreads every JSON property into the database!
  });
  res.json(updated); // Also leaks passwordHash / internal fields back to client!
});`,
    secureCode: `// ✅ EXPLICIT DTO ALLOWLIST + RESPONSE PROJECTION + MAGIC-BYTE UPLOAD GUARD
const UpdateProfileDto = z.object({
  displayName: z.string().trim().min(2).max(60),
  bio: z.string().trim().max(280).optional(),
}).strict(); // Rejects unexpected fields like "role" or "plan"!

app.patch('/api/profile', requireAuth, rateLimit({ windowMs: 60_000, max: 20 }), async (req, res) => {
  const safePatch = UpdateProfileDto.parse(req.body);
  const updated = await db.users.update({
    where: { uid: req.user.uid },
    data: safePatch,
    select: { uid: true, displayName: true, bio: true }, // Explicit output DTO!
  });
  res.json(updated);
});`,
    sandboxLab: {
      title: {
        ckb: 'تاقیگەی قایمکردنی API: Mass Assignment، بارکردنی فایل و Rate Limiting',
        kmr: 'تاقیگەها قایمکرنا API: Mass Assignment و بارکرنا فایلان',
        ar: 'مختبر أمن واجهات API: التعيين الجماعي، رفع الملفات وتحديد المعدل',
        en: 'API Mass Assignment, Upload Magic-Bytes & Rate-Limit Lab',
      },
      scenario: {
        ckb: 'سێ هێرشی زۆر باوی سەر APIـی مۆدێرن تاقیبکەرەوە: خۆکردن بە ئەدمین لە ڕێگەی فۆڕمی پڕۆفایل، بارکردنی فایلی فێڵاوی، و لافاوی داواکاری:',
        kmr: 'سێ هێرشێن بەربەلاڤ ل سەر API تاقی بکە: Mass Assignment، بارکرنا فایلێ ساختە و بێسنووریا داخازییان:',
        ar: 'اختبر ثلاثة هجمات شائعة على واجهات API الحديثة وكيفية إحباطها هندسياً:',
        en: 'Simulate three high-frequency API attacks—property-level privilege escalation, spoofed file uploads, and unrestricted resource consumption:',
      },
      options: [
        {
          id: 'api-mass-assign',
          inputPreview: 'PATCH /api/profile {"displayName":"Hacker","role":"super_admin","plan":"pro"}',
          label: {
            ckb: 'ناردنی کێڵگەی زیادەی `"role": "super_admin"` لەگەڵ نوێکردنەوەی ناودا (Mass Assignment)',
            kmr: 'زێدەکرنا `"role": "super_admin"` د ناڤ داخازیا گوهۆڕینا پڕۆفایلی دا',
            ar: 'حقن حقل `"role": "super_admin"` في طلب تحديث الملف الشخصي',
            en: 'Injecting `"role":"super_admin"` into `PATCH /api/profile`',
          },
          outcome: 'compromised',
          systemResponse: 'PRIVILEGE ESCALATION [OWASP API3 BOPLA] -> ORM wrote `role: super_admin` directly to `users` row!',
          analysis: {
            ckb: 'کاتێک `req.body` ڕاستەوخۆ دەدەیت بە `db.update({ data: req.body })` یان `Object.assign()`، هێرشبەر سەیری ناوی کێڵگەکانی ناو وەڵامی `GET /api/profile` دەکات و کێڵگەکانی `role` و `balance` و `plan` دەگۆڕێت!',
            kmr: 'دانا ڕاستەوخۆ یا `req.body` بۆ ORM دهێلیت هێرشبەر هەر ستوونەکا داتابەیسێ بگوهۆڕیت!',
            ar: 'تمرير `req.body` مباشرة لطبقة البيانات يسمح بتعديل أي عمود حساس مثل الدور أو الرصيد!',
            en: 'Passing raw `req.body` into an ORM update lets attackers overwrite internal columns like `role`, `plan`, or `emailVerified`.',
          },
        },
        {
          id: 'api-upload-spoof',
          inputPreview: 'Upload filename="../../server.js" or "avatar.svg" with Content-Type: image/png',
          label: {
            ckb: 'پشتبەستن بە ناوی فایل و `Content-Type`ـی نێردراو لە کاتی بارکردنی وێنەدا',
            kmr: 'باوەری ئینان ب ناڤێ فایلێ و `Content-Type` د بارکرنا وێنەیان دا',
            ar: 'الاعتماد على اسم الملف وترويسة `Content-Type` المرسلة من العميل عند الرفع',
            en: 'Trusting client `filename` and `Content-Type` header on file upload',
          },
          outcome: 'compromised',
          systemResponse: 'BREACH [Path Traversal / Stored XSS] -> `../../` escaped upload folder OR spoofed MIME served executable HTML/SVG!',
          analysis: {
            ckb: 'هێرشبەر دەتوانێت ناوی فایل بکاتە `../../.ssh/authorized_keys` و هێدەری `Content-Type: image/png` لەگەڵ فایلێکی سکریپت بنێرێت! هەمیشە بایتە سەرەتاییەکان (Magic Bytes) بپشکنە و ناوی فایلەکە بگۆڕە بۆ UUIDـی نوێ!',
            kmr: 'چ جار ناڤێ ئەسڵی یێ فایلێ بکارنەئینە؛ Magic Bytes بپشکنە و ناڤەکێ نوی ب UUID چێبکە.',
            ar: 'الترويسة واسم الملف يتحكم بهما المهاجم؛ يجب فحص البايتات السحرية (Magic Bytes) وتوليد اسم UUID جديد.',
            en: 'Both `filename` and `Content-Type` are attacker-controlled strings. Validate binary Magic Bytes, re-encode images, and assign a random UUID filename.',
          },
        },
        {
          id: 'api-dto-ratelimit',
          inputPreview: 'Strict Input/Output DTO + Magic-Byte Re-encode + UUID Filename + Token-Bucket Rate Limiting',
          label: {
            ckb: 'سکیمای DTOـی دیاریکراو + گۆڕینی ناوی فایل بۆ UUID و پشکنینی بایت + Rate Limiting',
            kmr: 'سکیمایا DTO + پشکنینا Magic Bytes و UUID + Rate Limiting',
            ar: 'مخطط DTO صارم للمدخلات والمخرجات + فحص البايتات + تحديد معدل الطلبات',
            en: 'Strict Input/Output DTOs + Magic-Byte validation + UUID storage + Rate Limiting',
          },
          outcome: 'blocked',
          systemResponse: 'HARDENED [OWASP API Security Top 10 Compliant] -> Unknown properties rejected, upload isolated, brute-force throttled.',
          analysis: {
            ckb: 'دیاریکردنی وردی کێڵگە ڕێگەپێدراوەکان بۆ هاتنەژوورەوە (Input DTO) و دەرچوون (Output Select) لەگەڵ سنووردارکردنی قەبارە و ژمارەی داواکاری (Rate Limiting) بڕبڕەی پشتی ئاسایشی APIـە.',
            kmr: 'ئەڤ سێکوچکە (Strict DTO + Safe Upload + Rate Limit) هەمی ڕێڕەوێن API دپارێزیت.',
            ar: 'الجمع بين قوائم الحقول البيضاء وفحص الملفات الثنائي وتحديد المعدل يغلق أخطر ثغرات الـ API.',
            en: 'Explicit input/output schemas eliminate Mass Assignment and Excessive Data Exposure, while magic-byte checks and rate limits harden resource endpoints.',
          },
        },
      ],
    },
    patchChallenge: {
      prompt: {
        ckb: 'لە بارکردنی وێنەی پڕۆفایلدا، کام ڕێکار بە تەواوی ڕێگری لە Path Traversal، جێبەجێبوونی کۆد و SVG XSS دەکات؟',
        kmr: 'د بارکرنا وێنەیێ پڕۆفایلی دا، کیژان کۆد ڕێگریێ ل Path Traversal و جێبەجێبوونا سکریپتی دکەت؟',
        ar: 'عند رفع صورة شخصية، أي أسلوب يمنع اجتياز المسار (Path Traversal) وتنفيذ الملفات الخبيثة جذرياً؟',
        en: 'Which avatar upload pipeline prevents Path Traversal, MIME spoofing, and embedded script execution?',
      },
      vulnerableSnippet: `fs.writeFileSync('./public/uploads/' + req.file.originalname, req.file.buffer);`,
      choices: [
        {
          id: 'up1',
          code: `if (req.file.mimetype.startsWith('image/')) {\n  fs.writeFileSync('./public/uploads/' + path.basename(req.file.originalname), req.file.buffer);\n}`,
          isCorrect: false,
          feedback: {
            ckb: 'کافی نییە! `image/svg+xml` بە `image/` دەست پێ دەکات و JavaScript جێبەجێ دەکات! هەروەها `req.file.mimetype` لە هێدەری کڕیارەوە دێت و ساختە دەکرێت.',
            kmr: 'تێر ناکەت! `image/svg+xml` سکریپتی هەڵدگریت و `mimetype` ژ لایێ هێرشبەری ڤە دهێتە ساختەکرن.',
            ar: 'غير كافٍ! نوع `image/svg+xml` ينفذ JavaScript، كما أن `mimetype` المرسل من العميل قابل للتزوير.',
            en: 'Insufficient! `image/svg+xml` starts with `image/` yet executes Stored XSS, and `req.file.mimetype` is trivially spoofed.',
          },
        },
        {
          id: 'up2',
          code: `// 1. Enforce max 2MB size; 2. Verify PNG/JPEG/WebP magic bytes & re-encode pixels with sharp(); 3. Save as random UUID.webp on isolated object storage with nosniff`,
          isCorrect: true,
          feedback: {
            ckb: 'پێرفێکت! پشکنینی Magic Bytes + دووبارە دروستکردنەوەی پیکسڵەکان بە `sharp` هەر کۆدێکی شاراوە دەسڕێتەوە، و ناوی `UUID.webp` لەگەڵ `X-Content-Type-Options: nosniff` هیچ ڕێگایەکی هێرش ناهێڵێت.',
            kmr: 'نایابە! پشکنینا Magic Bytes دگەل دووبارە چێکرنا وێنەیی ب `sharp` و ناڤێ UUID هەمی مەترسییان ژناڤ دبەت.',
            ar: 'مثالي! التحقق من البايتات السحرية وإعادة ترميز الصورة عبر `sharp` مع اسم UUID وترويسة `nosniff` يضمن الأمان التام.',
            en: 'Gold standard! Magic-byte verification + pixel re-encoding via `sharp` strips polyglot payloads, and random UUID names eliminate path traversal.',
          },
        },
        {
          id: 'up3',
          code: `fs.writeFileSync('./public/uploads/' + req.file.originalname.replace('../', ''), req.file.buffer);`,
          isCorrect: false,
          feedback: {
            ckb: 'ئاسان دەبەزێنرێت! هێرشبەر دەنووسێت `....//` کە دوای لابردنی یەک `../` دەبێتەوە بە `../`!',
            kmr: 'شاشە! ب نڤیسینا `....//` فلتەرێ `replace` ب ساناهی دهێتە دەربازکرن!',
            ar: 'يُتجاوز فوراً عبر إرسال `....//` التي تتحول بعد الحذف المفرد إلى `../`!',
            en: 'Classic bypass! Non-recursive `.replace("../", "")` turns `....//` straight back into `../`!',
          },
        },
      ],
    },
    quiz: {
      id: 'q-cyber-12',
      question: {
        ckb: 'ئامانجی هێدەری ئەمنی `X-Content-Type-Options: nosniff` چییە؟',
        kmr: 'ئارمانجا هێدەرێ `X-Content-Type-Options: nosniff` چییە؟',
        ar: 'ما الهدف الأمني لترويسة `X-Content-Type-Options: nosniff`؟',
        en: 'What attack does the `X-Content-Type-Options: nosniff` response header prevent?',
      },
      options: [
        { ckb: 'ڕێگری دەکات لەوەی وێبگەڕ فایلی دەقی یان وێنە بە هەڵە وەک HTML/JavaScript بخوێنێتەوە و جێبەجێی بکات (MIME Sniffing XSS)', kmr: 'ڕێگریێ ل وێبگەڕی دکەت فایلێن دەقی یان وێنە وەک HTML/JS جێبەجێ بکەت', ar: 'منع المتصفح من تخمين نوع الملف وتنفيذ ملفات نصية أو صور ككود HTML/JavaScript', en: 'It stops browsers from MIME-sniffing non-HTML/non-JS uploads and executing polyglot files as active scripts' },
        { ckb: 'خێرایی Wi-Fi زیاد دەکات', kmr: 'لەزاتیا ئینتەرنێتێ زێدە دکەت', ar: 'يزيد سرعة الشبكة', en: 'It compresses JSON payloads' },
        { ckb: 'تێپەڕەوشە دەگۆڕێت', kmr: 'پەیڤا نهێنی دگوهۆڕیت', ar: 'يغير كلمة المرور', en: 'It rotates TLS certificates' },
        { ckb: 'پۆرتی SSH دادەخات', kmr: 'پۆرتێ SSH دگریت', ar: 'يغلق منفذ SSH', en: 'It blocks SSH connections' },
      ],
      correctIndex: 0,
      explanation: {
        ckb: 'بەبێ `nosniff`، هێرشبەر فایلێکی `.txt` یان وێنەیەکی تێکەڵاو (Polyglot) بار دەکات کە کۆدی HTMLـی تێدایە و وێبگەڕ هەوڵ دەدات وەک پەڕەی وێب کاری پێ بکات!',
        kmr: 'بێ `nosniff` وێبگەڕ دێ هەول دەت ناڤەڕۆکا فایلێ تەخمین بکەت و دشێت کۆدێ شاراوە بخەتە کاری.',
        ar: 'تُجبر `nosniff` المتصفح على الالتزام الصارم بنوع المحتوى المعلن وعدم تنفيذ الملفات الملتبسة كسكريبت.',
        en: '`nosniff` forces the browser to strictly honor the declared `Content-Type` rather than guessing and executing disguised HTML/JS.',
      },
    },
    translations: {
      ckb: {
        title: 'ئاسایشی APIـی مۆدێرن: Mass Assignment، بارکردنی فایل و Rate Limiting',
        subtitle: 'داخستنی کەلێنەکانی OWASP API Top 10 لە کاتی وەرگرتنی JSON، فایل و لافاوی داواکاریدا.',
        whyItMatters20x: {
          headline: 'بۆچی ئەمڕۆ ٨٠٪ی ترافیکی ئینتەرنێت APIـە و هێرشبەران ڕاستەوخۆ لە API دەدەن نەک ڕووکار؟',
          realWorldImpact: 'هەڵەی Mass Assignment ڕێگە بە بەکارهێنەری ئاسایی دەدات بە زیادکردنی یەک دێڕ لە JSON خۆی بکاتە `admin` یان پلانی `pro`؛ بارکردنی فایلی بێ پشکنین سێرڤەر هاک دەکات؛ و نەبوونی Rate Limit لەسەر OTP و AI تێچووی کڵاودەکەت لە شەوێکدا دەگەیەنێتە هەزاران دۆلار!',
          careerValue: 'زانینی OWASP API Security Top 10 (BOPLA, Unrestricted Resource Consumption, Safe Uploads) پێداویستی ڕۆژانەی هەر پڕۆژەیەکی بڵاوکراوەیە لەسەر Vercel، AWS و VPS.',
          whoNeedsThis: ['گەشەپێدەرانی REST / GraphQL API', 'خاوەنی ماڵپەڕ و پلاتفۆرمە بەپارەکان', 'پشکنەرانی ئاسایشی API'],
        },
        deepConcept:
          'سێ ستوونی زۆر گرنگی پاراستنی API:\n1. **Property-Level Authorization (دژی Mass Assignment & Excessive Data Exposure)**: هەرگیز ئۆبجێکتی داتابەیس ڕاستەوخۆ مەبەستەرەوە بە `req.body` و هەرگیز تەواوی ڕیزی `user` مەگەڕێنەرەوە لە `res.json(user)`. هەمیشە سکیمای هاتنەژوورەوە (Input DTO بە `.strict()`) و فلتەری دەرچوون (`select`) جیا بکەرەوە.\n2. **Adaptive Rate Limiting & Cost Quotas**: دانانی سنوور بەپێی `IP` و `UID` بە جیاوازی بۆ ڕێڕەوە هەستیارەکان (چوونەژوورەوە: ٥ هەوڵ، OTP: ٣ هەوڵ، AI API: سنووری ڕۆژانە، قەبارەی JSON: `express.json({ limit: "100kb" })`، و سنووری قووڵی لە GraphQL).\n3. **Zero-Trust File Uploads**: هەرگیز متمانە بە ناوی فایل و `Content-Type` مەکە؛ بایتە سەرەتاییەکان (Magic Bytes) بپشکنە، وێنەکان دووبارە بە `sharp` کۆد بکەرەوە، ناوی نوێی `UUID` دابنێ، و لە دەرەوەی فۆڵدەری کۆدی سێرڤەر هەڵیبگرە.',
        attackAnatomy: [
          'خوێندنەوەی وەڵامی `GET /api/me` بۆ دۆزینەوەی ناوی کێڵگە شاراوەکانی وەک `role`, `isVerified`, `credits` و دووبارە ناردنەوەیان لە `PATCH /api/me`.',
          'بارکردنی فایلی `.svg` یان ناوی `../../` بۆ تاقیکردنەوەی XSS و Path Traversal.',
          'ناردنی ١٠,٠٠٠ داواکاری خێرا بۆ شکاندنی کۆدی ٤ یان ٦ ژمارەیی OTP ئەگەر Rate Limit لەسەر `/verify-otp` نەبێت!',
        ],
        defenseBlueprint: [
          'بەکارهێنانی سکیمای Zod `.strict()` لەسەر هەموو ڕێڕەوێکی `POST/PUT/PATCH`.',
          'سنووردارکردنی قەبارەی Body، دانانی Timeout لەسەر Regex و پرسیاری داتابەیس، و Rate Limit لەسەر چوونەژوورەوە، OTP و AI.',
          'قەدەغەکردنی بارکردنی SVG/HTML لەلایەن بەکارهێنەرەوە، دووبارە کۆدکردنەوەی وێنەکان، و ناردنی `X-Content-Type-Options: nosniff`.',
        ],
        socDetectionRule: 'ئاگادارکردنەوە لەسەر هەوڵی ناردنی کێڵگەی قەدەغەکراو (Zod strict errors لەسەر `role`/`plan`) و بازدانی کتوپڕی ژمارەی داواکاری `429 Too Many Requests`.',
        commonMistakes: [
          'دانانی Rate Limit تەنها لەسەر ناردنی OTP (`/send-otp`) و لەبیرکردنی لەسەر پشکنینی OTP (`/verify-otp` — کە تەنها ١ ملیۆن ئەگەرە و لە چەند خولەکێکدا تاقی دەکرێتەوە!).',
          'وەرگرتنی `X-Forwarded-For` بەبێ ڕێکخستنی دروستی `trust proxy` کە ڕێگە بە هێرشبەر دەدات لە هەر داواکارییەکدا IPـی ساختە بنێرێت و Rate Limit تێپەڕێنێت!',
        ],
        executiveTakeaway: 'هاتنەژوورەوە و دەرچوونی هەر APIـیەک بە سکیمای توند ببەستەرەوە، Rate Limit بە دروستی دابنێ، و فایلی بارکراو وەک بۆمبێکی نەتەقیوە مامەڵەی لەگەڵ بکە.',
      },
      kmr: {
        title: 'ئاسایشا API یا مۆدێرن: Mass Assignment، بارکرنا فایلان و Rate Limiting',
        subtitle: 'گرتنا کەلێنێن OWASP API Top 10 د JSON، فایلێن بارکری و هێرشێن بێسنوور دا.',
        whyItMatters20x: {
          headline: 'بۆچی پاراستنا API پاراستنا دڵ و داهاتێ مالپەڕێ تە یە؟',
          realWorldImpact: 'Mass Assignment دهێلیت بکارهێنەر خۆ بکەتە `admin` یان `pro`؛ و نەبوونا Rate Limit ل سەر OTP و AI زیانێن مەزن یێن دارایی دگەهینیت.',
          careerValue: 'شارەزایی د OWASP API Top 10 دا مەرجە بۆ هەر ئەندازیارەکێ Backend و ئەمنی.',
          whoNeedsThis: ['گەشەپێدەرێن REST و GraphQL', 'خودانێن پلاتفۆرمێن SaaS', 'پشکنەرێن ئاسایشا API'],
        },
        deepConcept:
          'چ جار `req.body` راستەوخۆ نەدە ORM؛ سکیمایا Zod `.strict()` بۆ هاتنەژوور و `select` بۆ دەرچوونێ بکاربینە. فایلێن بارکری ب Magic Bytes بپشکنە و Rate Limit ل سەر OTP و چووناژوورێ و AI دابنێ.',
        attackAnatomy: [
          'زێدەکرنا کێڵگەیێن `role` و `plan` د ناڤ داخازیێن `PATCH` دا.',
          'تاقیکرنا هزاران کۆدێن OTP دەمێ `/verify-otp` بێ Rate Limit بیت.',
        ],
        defenseBlueprint: [
          'سکیمایا دیارکری یا هاتن و دەرچوونێ (DTO) و قەبارەیا سنووردار یا JSON.',
          'Rate Limit ل سەر بنەمایێ UID و IP دگەل ڕێکخستنا دروست یا `trust proxy`.',
          'پشکنینا Magic Bytes، گوهۆڕینا ناڤێ فایلێ بۆ UUID و هێدەرێ `nosniff`.',
        ],
        socDetectionRule: 'چاڤدێریکرنا شاشیێن کێڵگەیێن نەیاسایی د Zod دا و بلندبوونا ژمارەیا `429 Too Many Requests`.',
        commonMistakes: ['باوەری ئینان ب هێدەرێ `X-Forwarded-For` یێ ساختە بۆ دەربازکرنا Rate Limit.', 'ژبیرکرنا Rate Limit ل سەر `/verify-otp`.'],
        executiveTakeaway: 'کێڵگەیێن API ب سکیمایێ قفڵ بکە، فایلان دووبارە کۆد بکە و هەمی ڕێڕەوێن هەستیار ب Rate Limit بپارێزە.',
      },
      ar: {
        title: 'أمن واجهات API الحديثة: Mass Assignment، رفع الملفات وتحديد المعدل',
        subtitle: 'تطبيق معايير OWASP API Security Top 10 لحماية البيانات وموارد الخادم.',
        whyItMatters20x: {
          headline: 'لماذا تستهدف الهجمات الحديثة واجهات الـ API مباشرة متجاوزة الواجهة الرسومية؟',
          realWorldImpact: 'يسمح التعيين الجماعي بترقية الحساب إلى `pro` أو `admin` مجاناً، بينما يؤدي غياب تحديد المعدل على OTP والذكاء الاصطناعي إلى اختراق الحسابات واستنزاف الميزانية.',
          careerValue: 'إتقان OWASP API Top 10 ضرورة حتمية لبناء وتشغيل أي منصة تجارية آمنة.',
          whoNeedsThis: ['مطورو REST و GraphQL', 'مؤسسو المنصات الرقمية', 'مختبرو أمن الواجهات'],
        },
        deepConcept:
          'احمِ خصائص الكائنات عبر مخططات إدخال صارمة (`.strict()`) وإسقاط صريح للمخرجات (`select`)، وافرض تحديد معدل ذكي لكل مستخدم وعنوان IP، وعالج الملفات المرفوعة بفحص البايتات السحرية وإعادة التسمية بـ UUID.',
        attackAnatomy: [
          'حقن حقول الصلاحيات في طلبات التحديث، وتخمين رموز OTP، وتزوير رؤوس `X-Forwarded-For` لتجاوز الحظر.',
        ],
        defenseBlueprint: [
          'مخططات DTO صارمة وحدود لحجم جسم الطلب.',
          'تحديد معدل محكم على `/login` و `/verify-otp` ومسارات AI مع ضبط `trust proxy` بدقة.',
          'إعادة ترميز الصور المرفوعة ومنع SVG وإرسال ترويسة `X-Content-Type-Options: nosniff`.',
        ],
        socDetectionRule: 'التنبيه عند محاولات إرسال حقول إدارية غير مصرح بها أو طفرات في ردود 429.',
        commonMistakes: ['تحديد المعدل على إرسال OTP ونسيان مسار التحقق منه `/verify-otp`.', 'قبول ترويسة `X-Forwarded-For` من العميل مباشرة.'],
        executiveTakeaway: 'حدّد الحقول المسموحة صراحة، حصّن مسار رفع الملفات، وافرض حدود استهلاك صارمة على كل API حساس.',
      },
      en: {
        title: 'API Security: Mass Assignment (BOPLA), Adaptive Rate Limiting & Safe File Uploads',
        subtitle: 'Harden REST/GraphQL endpoints against property injection, OTP brute-force, and polyglot file exploits.',
        whyItMatters20x: {
          headline: '20x Value Audit: Protecting Revenue, Quotas, and Server Integrity on Paid Platforms',
          realWorldImpact: 'Mass Assignment lets users self-upgrade to `plan: "pro"` or `role: "admin"` for free; unthrottled OTP/AI endpoints enable account takeover and wallet-draining cloud bills; naive uploads yield Stored XSS or RCE.',
          careerValue: 'Directly operationalizes OWASP API Security Top 10 (API3 BOPLA & API4 Unrestricted Resource Consumption) for production SaaS engineering.',
          whoNeedsThis: ['REST & GraphQL API Engineers', 'SaaS Founders & Architects', 'API Security Testers'],
        },
        deepConcept:
          'Production APIs require three non-negotiable shields: (1) Strict Input DTOs (`z.object(...).strict()`) and explicit Output projections (`select`) to stop Mass Assignment and sensitive field leaks; (2) Per-UID + trusted-IP Rate Limiting and payload size caps across auth, OTP verification, and AI endpoints; (3) Zero-trust file handling via Magic-Byte inspection, pixel re-encoding (`sharp`), random UUID filenames, isolated storage, and `X-Content-Type-Options: nosniff`.',
        attackAnatomy: [
          'Harvesting internal field names from `GET` responses and injecting `"role":"admin"` or `"plan":"pro"` into `PATCH` bodies.',
          'Brute-forcing 6-digit `/verify-otp` endpoints while spoofing `X-Forwarded-For` headers.',
        ],
        defenseBlueprint: [
          'Enforce strict DTO allowlists on every mutation and explicit column selection on every query.',
          'Configure `trust proxy` accurately and apply sliding-window rate limits + attempt lockouts on `/verify-otp`, `/login`, and billing/AI routes.',
          'Reject `.svg`/executable uploads, re-encode raster images, rename to UUIDs, and emit `nosniff`.',
        ],
        socDetectionRule: 'Alert on repeated strict-schema rejections targeting privilege fields (`role`, `plan`, `balance`) and 429 rate-limit bursts.',
        commonMistakes: ['Rate-limiting `/send-otp` while forgetting `/verify-otp` attempt limits.', 'Trusting client-spoofed `X-Forwarded-For` headers without reverse-proxy validation.'],
        executiveTakeaway: 'Never bind raw `req.body` to models, throttle every expensive or sensitive endpoint, and re-encode untrusted uploads.',
      },
    },
  },
];
