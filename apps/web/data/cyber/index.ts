import type { Locale } from '../../types/domain';
import type { CyberCareerTrack, CyberLesson, CyberTierMeta } from './types';
import { TIER1_FOUNDATION_LESSONS } from './tier1Foundations';
import { TIER2_WEB_OWASP_LESSONS } from './tier2WebOwasp';
import { TIER3_API_LOGIC_LESSONS } from './tier3ApiLogic';
import { TIER4_CLOUD_SOC_LESSONS } from './tier4CloudSoc';
import { TIER5_EXPERT_AI_LESSONS } from './tier5ExpertAi';

export * from './types';

export const CYBER_TIERS: CyberTierMeta[] = [
  {
    id: 'tier-1',
    levelNumber: 1,
    badge: 'LEVEL 01 · FOUNDATION',
    xpRequiredHint: '0 XP',
    titles: {
      ckb: 'ئاستی ١: بنچینەی پۆڵایین و بیرکردنەوەی ئەمنی',
      kmr: 'ئاستێ ١: بنچینە و هزرکرنا ئەمنی',
      ar: 'المستوى ١: الأساس المتين والعقلية الأمنية',
      en: 'Level 1: Ironclad Foundations & Security Mindset',
    },
    subtitles: {
      ckb: 'لە سفرەوە: STRIDE، تۆڕ و TLS 1.3، قایمکردنی Linux/SSH و کریپتۆگرافی کرداری',
      kmr: 'ژ سفرێ: STRIDE، تۆڕ و TLS 1.3، قایمکرنا Linux و کریپتۆگرافی',
      ar: 'من الصفر: نمذجة التهديدات، الشبكات و TLS 1.3، تحصين Linux والتشفير التطبيقي',
      en: 'From Zero: STRIDE Threat Modeling, HTTP/TLS 1.3, Linux/SSH Hardening & Applied Crypto',
    },
    outcomes: {
      ckb: 'فێردەبیت چۆن وەک ئەندازیارێکی سایبەر سەیری هەموو سیستەمێک بکەیت.',
      kmr: 'دێ فێربی چاوا وەک ئەندازیارەکێ سایبەر سەحکەیە هەر سیستەمەکی.',
      ar: 'تبني قاعدة هندسية صلبة لفهم الشبكات والأنظمة والتشفير.',
      en: 'Build rock-solid systems, networking, Linux, and cryptographic fundamentals.',
    },
  },
  {
    id: 'tier-2',
    levelNumber: 2,
    badge: 'LEVEL 02 · WEB & OWASP',
    xpRequiredHint: '500 XP',
    titles: {
      ckb: 'ئاستی ٢: ئاسایشی وێب و کەلێنەکانی OWASP Top 10',
      kmr: 'ئاستێ ٢: ئاسایشا وێبێ و OWASP Top 10',
      ar: 'المستوى ٢: أمن تطبيقات الويب ومخاطر OWASP Top 10',
      en: 'Level 2: Web Application Security & OWASP Top 10',
    },
    subtitles: {
      ckb: 'IDOR/BOLA (#1 جیهان)، SQL/NoSQL/Command Injection، XSS & CSP، و CSRF/CORS',
      kmr: 'IDOR/BOLA، دەرزیلێدانا SQL/NoSQL/Shell، XSS & CSP و CSRF/CORS',
      ar: 'ثغرات الصلاحيات IDOR، الحقن SQL/NoSQL/الأوامر، XSS وسياسة CSP، و CORS/CSRF',
      en: 'Broken Access Control (IDOR/BOLA), SQL/NoSQL/OS Injection, XSS & CSP, CSRF & CORS',
    },
    outcomes: {
      ckb: 'توانای دۆزینەوە و پینەکردنی مەترسیدارترین کەلێنەکانی وێب بە کۆدی ڕاستەقینە.',
      kmr: 'شیانا دیتن و چارەسەرکرنا مەترسیدارترین کەلێنێن وێبێ.',
      ar: 'إتقان كشف وإغلاق أشهر ثغرات تطبيقات الويب الحديثة عملياً.',
      en: 'Audit and patch the critical web vulnerabilities behind 80% of application breaches.',
    },
  },
  {
    id: 'tier-3',
    levelNumber: 3,
    badge: 'LEVEL 03 · API & FINTECH',
    xpRequiredHint: '1,150 XP',
    titles: {
      ckb: 'ئاستی ٣: ئاسایشی API، ناسینەوەی مۆدێرن و لۆژیکی بانکی',
      kmr: 'ئاستێ ٣: ئاسایشا API، ناسینەوە و لۆژیکا دارایی',
      ar: 'المستوى ٣: أمن واجهات API، الهوية الحديثة ومنطق الدفع',
      en: 'Level 3: Modern Auth, API Security & Fintech Logic',
    },
    subtitles: {
      ckb: 'کەلێنەکانی JWT/OAuth2/Passkeys، هێرشی هاوکات (Race Conditions)، SSRF و Mass Assignment',
      kmr: 'JWT/OAuth2/Passkeys، هێرشێن هەڤدەم (Race Conditions)، SSRF و Mass Assignment',
      ar: 'أمن JWT و Passkeys، حالات السباق المالي، SSRF والتعيين الجماعي',
      en: 'JWT/OAuth2/Passkeys, Double-Spend Race Conditions, Cloud SSRF & API Hardening',
    },
    outcomes: {
      ckb: 'پاراستنی سیستەمی پارەدان، جزدان و API لەو هێرشانەی سکانەرەکان نایانبینن.',
      kmr: 'پاراستنا سیستەمێن پارەدانێ و API ژ کەلێنێن ئاڵۆز یێن لۆژیکی.',
      ar: 'تحصين الأنظمة المالية وواجهات API ضد الثغرات المنطقية المتقدمة.',
      en: 'Eliminate high-bounty business-logic, concurrency, SSRF, and authentication flaws.',
    },
  },
  {
    id: 'tier-4',
    levelNumber: 4,
    badge: 'LEVEL 04 · CLOUD & SOC',
    xpRequiredHint: '1,900 XP',
    titles: {
      ckb: 'ئاستی ٤: کڵاود، DevSecOps، چاودێری SOC و Bug Bounty',
      kmr: 'ئاستێ ٤: کڵاود، DevSecOps، ناڤەندا SOC و Bug Bounty',
      ar: 'المستوى ٤: أمن السحابة، DevSecOps، عمليات SOC وصيد الثغرات',
      en: 'Level 4: Cloud Security, DevSecOps, Blue Team SOC & Bug Bounty',
    },
    subtitles: {
      ckb: 'Supply Chain & Secrets، یاسای Firestore/Docker، شیکاری SIEM/DFIR و پشکنینی یاسایی',
      kmr: 'زنجیرا دابینکرنێ، یاسایێن Firestore/Docker، شیکاریا SIEM/DFIR و ڕێبازا یاسایی',
      ar: 'سلسلة التوريد، قواعد السحابة والحاويات، الاستجابة للحوادث والتقارير الأخلاقية',
      en: 'Supply Chain, Cloud IAM/Firestore/Docker, SIEM Threat Hunting/DFIR & Ethical Reporting',
    },
    outcomes: {
      ckb: 'ئامادەبوونی تەواو بۆ کاری تیمی SOC، ئەندازیاری DevSecOps و پشکنینی یاسایی.',
      kmr: 'بەرهەڤبوونا تەمام بۆ کارێ SOC Analyst، DevSecOps و لێکۆلینا یاسایی.',
      ar: 'جاهزية عملية لوظائف مراكز العمليات الأمنية SOC وهندسة DevSecOps.',
      en: 'Operate production CI security gates, cloud rules, and Blue Team SOC incident response.',
    },
  },
  {
    id: 'tier-5',
    levelNumber: 5,
    badge: 'LEVEL 05 · EXPERT & AI',
    xpRequiredHint: '2,750 XP',
    titles: {
      ckb: 'ئاستی ٥: ئاستی شارەزا — ئاسایشی AI، Zero-Trust و تەلارسازی باڵا',
      kmr: 'ئاستێ ٥: شارەزا — ئاسایشا AI، Zero-Trust و تەلارسازییا باڵا',
      ar: 'المستوى ٥: مستوى الخبير — أمن الذكاء الاصطناعي و Zero-Trust',
      en: 'Level 5: Principal Expert — AI/LLM Security, Zero-Trust & Runtime Internals',
    },
    subtitles: {
      ckb: 'OWASP LLM Top 10 & Agent Guardrails، mTLS & Envelope KMS، Memory Safety و پڕۆژەی کۆتایی',
      kmr: 'OWASP LLM Top 10، mTLS & Envelope Encryption، ئاسایشا میمۆریێ و پڕۆژەیێ کۆتایی',
      ar: 'تأمين وكلاء AI، معمارية Zero-Trust و KMS، أمن الذاكرة ومشروع التخرج المعماري',
      en: 'OWASP LLM Top 10, mTLS & KMS Envelope Encryption, Memory/Prototype Safety & Fintech Capstone',
    },
    outcomes: {
      ckb: 'گەیشتن بە دەگمەنترین ئاستی تەلارسازی ئاسایش لە جیهاندا (Principal Cyber Architect).',
      kmr: 'گەهشتن ب بلندترین ئاستێ تەلارسازیا ئاسایشا سایبەر ل جیهانێ.',
      ar: 'الوصول إلى مستوى معماري الأمن السيبراني في أحدث تقنيات السحابة والذكاء الاصطناعي.',
      en: 'Command frontier AI agent security, Zero-Trust cryptography, and 7-layer fintech defense.',
    },
  },
];

export const CYBER_LESSONS: CyberLesson[] = [
  ...TIER1_FOUNDATION_LESSONS,
  ...TIER2_WEB_OWASP_LESSONS,
  ...TIER3_API_LOGIC_LESSONS,
  ...TIER4_CLOUD_SOC_LESSONS,
  ...TIER5_EXPERT_AI_LESSONS,
];

export const CYBER_CAREER_TRACKS: CyberCareerTrack[] = [
  {
    id: 'appsec-engineer',
    code: 'APPSEC',
    salaryGlobalHint: '$115k – $195k / yr Global · High Remote Demand',
    coreLessonIds: ['cyber-01', 'cyber-05', 'cyber-06', 'cyber-07', 'cyber-09', 'cyber-10', 'cyber-17', 'cyber-19'],
    certifications: ['PortSwigger Burp Certified Practitioner (BSCP)', 'GWAPT / OSWE', 'CSSLP'],
    titles: {
      ckb: 'ئەندازیاری ئاسایشی ئەپڵیکەیشن و AI (Application & AI Security Engineer)',
      kmr: 'ئەندازیارێ ئاسایشا ئەپڵیکەیشن و AI (AppSec Engineer)',
      ar: 'مهندس أمن التطبيقات والذكاء الاصطناعي (AppSec & AI Security Engineer)',
      en: 'Application & AI Security Engineer (AppSec)',
    },
    descriptions: {
      ckb: 'پێداچوونەوەی تەلارسازی و کۆد، دۆزینەوەی کەلێنەکانی لۆژیک و BOLA، و قایمکردنی سیستەمەکانی وێب، پارەدان و ئەیجنتی AI لەناو تیمی ئەندازیاریدا.',
      kmr: 'پشکنینا کۆد و تەلارسازیێ و قایمکرنا ئەپێن وێب، سیستەمێن پارەدانێ و ئەیجنتێن زیرەکییا دەستکرد.',
      ar: 'مراجعة الكود والمعمارية وتأمين تطبيقات الويب والمدفوعات ووكلاء الذكاء الاصطناعي ضد الثغرات المعقدة.',
      en: 'Partner with product teams to threat-model, audit code, secure AI agents, and eliminate vulnerabilities by design.',
    },
  },
  {
    id: 'soc-dfir-analyst',
    code: 'SOC / DFIR',
    salaryGlobalHint: 'Top Regional Hiring (Banks, Telecoms, Gov) & Global SOC',
    coreLessonIds: ['cyber-02', 'cyber-03', 'cyber-09', 'cyber-13', 'cyber-14', 'cyber-15', 'cyber-18'],
    certifications: ['CompTIA Security+ / CySA+', 'Blue Team Level 1 (BTL1)', 'GIAC GCIH'],
    titles: {
      ckb: 'شیکارکەری ناوەندی چاودێری ئاسایش و ڕووداوەکان (SOC Analyst & DFIR)',
      kmr: 'شیکارکەرێ ناڤەندا ئاسایشێ و بەرسڤدانا ڕوودانان (SOC & DFIR)',
      ar: 'محلل مركز العمليات الأمنية والاستجابة للحوادث (SOC & DFIR)',
      en: 'SOC Detection Analyst & Incident Responder (Blue Team)',
    },
    descriptions: {
      ckb: 'زۆرترین هەلی کار لە بانکەکان، تەلەکۆم و دامەزراوەکانی کوردستان و جیهان: ڕاوکردنی هەڕەشە لە SIEM، شیکارکردنی لۆگ و کۆنترۆڵکردنی هێرش لە چرکەی ڕوودانیدا.',
      kmr: 'زۆرترین دەلیڤەیا کاری ل بانک و کۆمپانیێن پەیوەندییان: چاڤدێریا SIEM و ڕاوەستاندنا زیندوو یا هێرشان.',
      ar: 'المسار الأكثر طلباً في البنوك وشركات الاتصالات: مراقبة SIEM وصيد التهديدات واحتواء الاختراقات فورياً.',
      en: 'High-demand defender role across banks and telecoms: write SIEM detection rules, hunt threats, and lead forensic containment.',
    },
  },
  {
    id: 'cloud-devsecops',
    code: 'CLOUD / DEVSECOPS',
    salaryGlobalHint: '$125k – $210k / yr Global · Cloud-Native Core',
    coreLessonIds: ['cyber-03', 'cyber-04', 'cyber-11', 'cyber-13', 'cyber-14', 'cyber-16', 'cyber-18', 'cyber-20'],
    certifications: ['AWS Certified Security – Specialty', 'CKS (Kubernetes Security)', 'CCSP'],
    titles: {
      ckb: 'ئەندازیاری ئاسایشی کڵاود و DevSecOps (Cloud & Infrastructure Security)',
      kmr: 'ئەندازیارێ ئاسایشا کڵاود و DevSecOps',
      ar: 'مهندس أمن السحابة و DevSecOps',
      en: 'Cloud & DevSecOps Security Architect',
    },
    descriptions: {
      ckb: 'قایمکردنی Docker، Kubernetes، یاساکانی کڵاود و داتابەیس، ئۆتۆمەیشنی پشکنینی CI/CD، و بنیاتنانی تۆڕی Zero-Trust بە mTLS و KMS.',
      kmr: 'قایمکرنا ژێرخانا کڵاود، کۆنتەینەران، زنجیرا CI/CD و تەلارسازیا Zero-Trust.',
      ar: 'تأمين البنية السحابية والحاويات وأنابيب النشر الآلي وتطبيق معمارية Zero-Trust.',
      en: 'Harden cloud IAM, containers, supply-chain CI pipelines, mTLS service meshes, and HSM key management.',
    },
  },
  {
    id: 'ethical-pentester',
    code: 'PENTEST / BOUNTY',
    salaryGlobalHint: 'Flexible Global Bounties ($500 – $25,000+ / Critical Bug) & Consulting',
    coreLessonIds: ['cyber-05', 'cyber-06', 'cyber-07', 'cyber-08', 'cyber-10', 'cyber-11', 'cyber-12', 'cyber-16'],
    certifications: ['eJPT / PNPT', 'OSCP (OffSec Certified Professional)', 'CRTO'],
    titles: {
      ckb: 'پشکنەری دزەکردنی ڕێگەپێدراو و تویژەری Bug Bounty (Authorized Pentester)',
      kmr: 'پشکنەرێ دزەکرنێ یێ یاسایی و لێکۆلەرێ Bug Bounty',
      ar: 'مختبر اختراق أخلاقي مصرح به وباحث Bug Bounty',
      en: 'Authorized Penetration Tester & Ethical Bug Bounty Researcher',
    },
    descriptions: {
      ckb: 'تاقیکردنەوەی قووڵی یاسایی لەسەر سیستەمە ڕێگەپێدراوەکان بۆ دۆزینەوەی کەلێنی BOLA، Race Conditions و SSRF پێش تاوانباران و پێشکەشکردنی ڕاپۆرتی چارەسەر.',
      kmr: 'پشکنینا یاسایی یا سیستەمێن ڕێپێدایی بۆ دیتنا کەلێنێن مەترسیدار بەری هێرشبەران و وەرگرتنا خەڵاتێن فەرمی.',
      ar: 'محاكاة الهجمات ضمن تفويض قانوني رسمي لاكتشاف الثغرات المنطقية المعقدة ومساعدة الشركات على إغلاقها.',
      en: 'Conduct authorized offensive assessments and uncover complex business-logic & access-control flaws under legal safe-harbor.',
    },
  },
];

export function getCyberRankTitle(earnedXp: number, locale: Locale): string {
  const pick = (m: Record<Locale, string>) => m[locale] || m.en;
  if (earnedXp >= 3200) {
    return pick({
      ckb: 'تەلارسازی باڵای سایبەر (Principal Cyber Architect)',
      kmr: 'تەلارسازێ باڵا یێ سایبەر (Principal Architect)',
      ar: 'معماري أمن سيبراني رئيسي (Principal Architect)',
      en: 'Principal Cyber Architect',
    });
  }
  if (earnedXp >= 2200) {
    return pick({
      ckb: 'پاسەوانی کڵاود و AI (Cloud & AI Security Specialist)',
      kmr: 'پسپۆرێ ئاسایشا کڵاود و AI',
      ar: 'أخصائي أمن السحابة والذكاء الاصطناعي',
      en: 'Cloud & AI Security Specialist',
    });
  }
  if (earnedXp >= 1300) {
    return pick({
      ckb: 'ڕاوکەری کەلێنی API و لۆژیک (API & Logic Defender)',
      kmr: 'پارێزەرێ API و لۆژیکێ',
      ar: 'مدافع أمن الواجهات والمنطق المالي',
      en: 'API & Fintech Security Defender',
    });
  }
  if (earnedXp >= 550) {
    return pick({
      ckb: 'پارێزەری وێب و OWASP (AppSec Practitioner)',
      kmr: 'پارێزەرێ وێب و OWASP',
      ar: 'ممارس أمن تطبيقات الويب OWASP',
      en: 'OWASP AppSec Practitioner',
    });
  }
  return pick({
    ckb: 'دەستپێکەری ئاسایشی سایبەر (Cyber Security Initiate)',
    kmr: 'دەستپێکەرێ ئاسایشا سایبەر',
    ar: 'منتسب الأمن السيبراني',
    en: 'Cyber Security Initiate',
  });
}
