import React, { useMemo } from 'react';
import {
  Terminal,
  Sparkles,
  Bot,
  Flame,
  Compass,
  LayoutDashboard,
  Crown,
  BookOpen,
  Zap,
  Play,
  CheckCircle2,
  Shield,
  ArrowUpRight,
  Palette,
  Film,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickLoc } from '../i18n/translations';
import { TOP_50_AI_TOOLS } from '../data/top50AiTools';
import { GOLDEN_PROMPTS } from '../data/promptsCatalog';
import type { ActiveView, Locale, TrackId } from '../types/domain';

type PastelTone = 'green' | 'yellow' | 'purple' | 'blue' | 'peach' | 'teal';

interface TrackCardInfo {
  id: TrackId;
  num: string;
  toneClass: string;
  name: string;
  searchKeys: string;
  lessonsFallback: number;
  levelLabel: Record<Locale, string>;
  tags: Record<Locale, string>;
  descriptions: Record<Locale, string>;
}

const TONE_MAP: Record<PastelTone, string> = {
  green: 'cn-icon-green',
  yellow: 'cn-icon-green',
  purple: 'cn-icon-green',
  blue: 'cn-icon-green',
  peach: 'cn-icon-green',
  teal: 'cn-icon-green',
};

const FEATURED_TRACKS: TrackCardInfo[] = [
  {
    id: 'html',
    num: '01',
    toneClass: TONE_MAP.green,
    name: 'HTML5',
    searchKeys: 'html html5 web structure tags forms semantics',
    lessonsFallback: 110,
    levelLabel: { ckb: 'بۆ دەستپێکەران', kmr: 'بۆ دەستپێکێ', ar: 'للمبتدئين', en: 'BEGINNER' },
    tags: {
      ckb: 'بناغەی وێب',
      kmr: 'پێکهاتەیا وێبێ',
      ar: 'أساسيات الويب',
      en: 'Structure the web',
    },
    descriptions: {
      ckb: 'بناغەی وێب فێربە و یەکەم پەڕەی خۆت بە شێوەی کرداری دروست بکە.',
      kmr: 'بنەمایێ هەر مالپەڕەکێ ب تاگ، فۆرم و میدیایێ فێرببە.',
      ar: 'اللبنة الأساسية لكل موقع عبر الوسوم والنماذج.',
      en: 'The building blocks of every modern website.',
    },
  },
  {
    id: 'css',
    num: '02',
    toneClass: TONE_MAP.yellow,
    name: 'CSS3',
    searchKeys: 'css css3 style layout design flexbox grid responsive',
    lessonsFallback: 105,
    levelLabel: { ckb: 'بۆ دەستپێکەران', kmr: 'بۆ دەستپێکێ', ar: 'للمبتدئين', en: 'BEGINNER' },
    tags: {
      ckb: 'ڕەنگ و شێواز',
      kmr: 'شێواز و دیزاین',
      ar: 'التنسيق والتصميم',
      en: 'Style your ideas',
    },
    descriptions: {
      ckb: 'ڕەنگ و جوانی بدە بە بیرۆکە و پەڕەکانت بە Flexbox و Grid.',
      kmr: 'دیزاینێن جوان و ڕیسپۆنسیڤ ب Flexbox و Grid.',
      ar: 'تصاميم عصرية متجاوبة باستخدام Flexbox و Grid.',
      en: 'Make beautiful, responsive designs cleanly.',
    },
  },
  {
    id: 'js',
    num: '03',
    toneClass: TONE_MAP.purple,
    name: 'JavaScript',
    searchKeys: 'js javascript interactive dom async es6 logic',
    lessonsFallback: 120,
    levelLabel: { ckb: 'بابەتێکی باو', kmr: 'بەربەلاڤ', ar: 'الأكثر طلباً', en: 'POPULAR' },
    tags: {
      ckb: 'جوڵە و کارلێک',
      kmr: 'زیندوکرنا وێبێ',
      ar: 'برمجة التفاعل',
      en: 'Bring pages to life',
    },
    descriptions: {
      ckb: 'بە وێبسایتەکەت جوڵە و کارلێکی مۆدێرن و لۆژیک ببەخشە.',
      kmr: 'کارلێکا DOM، فەنکشن و پرۆگرامسازیا مۆدێرن.',
      ar: 'إضافة التفاعل والدوال والبرمجة الحديثة للمتصفح.',
      en: 'Make websites interactive with modern ES+ code.',
    },
  },
  {
    id: 'react',
    num: '04',
    toneClass: TONE_MAP.teal,
    name: 'React 19',
    searchKeys: 'react hooks jsx ui components frontend',
    lessonsFallback: 100,
    levelLabel: { ckb: 'ناوەند', kmr: 'ناڤنجی', ar: 'متوسط', en: 'INTERMEDIATE' },
    tags: {
      ckb: 'ڕووکاری مۆدێرن',
      kmr: 'ڕووکارێ مۆدێرن',
      ar: 'واجهات تفاعلية',
      en: 'Build modern UIs',
    },
    descriptions: {
      ckb: 'کامپۆنێنتی دووبارەبەکارهاتوو و ئەپلیکەیشنی خێرا بە React بنیات بنێ.',
      kmr: 'کامپۆنێنتێن دوبارەبکارهاتی و Hooks.',
      ar: 'بناء واجهات مرنة عبر المكونات وخطافات Hooks.',
      en: 'Create reusable, component-driven interfaces.',
    },
  },
  {
    id: 'python',
    num: '05',
    toneClass: TONE_MAP.blue,
    name: 'Python',
    searchKeys: 'python py ai data automation backend',
    lessonsFallback: 100,
    levelLabel: { ckb: 'بۆ دەستپێکەران', kmr: 'بۆ دەستپێکێ', ar: 'للمبتدئين', en: 'BEGINNER' },
    tags: {
      ckb: 'زیرەکی و داتا',
      kmr: 'زیرەکی و داتا',
      ar: 'الذكاء والبيانات',
      en: 'Create with code',
    },
    descriptions: {
      ckb: 'زمانێکی ئاسان و بەهێز بۆ زیرەکی دەستکرد، داتا و ئۆتۆمەیشن.',
      kmr: 'زمانەکێ سادە بۆ زیرەکییا دەستکرد و ئۆتۆمەیشن.',
      ar: 'لغة ودودة للأفكار الكبرى والذكاء الاصطناعي.',
      en: 'A friendly language for AI, data, and big ideas.',
    },
  },
  {
    id: 'tsx',
    num: '06',
    toneClass: TONE_MAP.peach,
    name: 'TypeScript',
    searchKeys: 'ts tsx typescript types safety interfaces',
    lessonsFallback: 100,
    levelLabel: { ckb: 'ئەندازیاری', kmr: 'ئەندازیاری', ar: 'هندسة', en: 'TYPE-SAFE' },
    tags: {
      ckb: 'کۆدی پارێزراو',
      kmr: 'کۆدێ پاراستی',
      ar: 'أمان الأنواع',
      en: 'Write safer JavaScript',
    },
    descriptions: {
      ckb: 'دۆزینەوەی هەڵەکان پێش کارپێکردنی پڕۆژە بە تایپی تۆکمە.',
      kmr: 'دیتنا شاشییان بەری بکارئینانا پڕۆژەی.',
      ar: 'كتابة كود موثوق يمنع أخطاء التشغيل المبكرة.',
      en: 'Catch bugs early with strict types and React TSX.',
    },
  },
  {
    id: 'vite',
    num: '07',
    toneClass: TONE_MAP.yellow,
    name: 'Vite',
    searchKeys: 'vite tooling build hmr bundler',
    lessonsFallback: 100,
    levelLabel: { ckb: 'خێرا', kmr: 'بلەز', ar: 'سريع', en: 'TOOLING' },
    tags: {
      ckb: 'بنیاتنانی خێرا',
      kmr: 'ئاڤاکرنا بلەز',
      ar: 'أدوات البناء',
      en: 'Ship lightning fast',
    },
    descriptions: {
      ckb: 'سێرڤەری خێرا و ئامادەکردنی پڕۆژە بۆ بڵاوکردنەوە لە چرکەیەکدا.',
      kmr: 'سێرڤەرێ بلەز و ئامادەکرنا پڕۆژان.',
      ar: 'تهيئة وبناء مشاريع الويب الحديثة بأعلى سرعة.',
      en: 'Instant HMR and clean production bundling.',
    },
  },
  {
    id: 'cpp',
    num: '08',
    toneClass: TONE_MAP.purple,
    name: 'C++',
    searchKeys: 'c++ cpp systems pointers memory oop',
    lessonsFallback: 100,
    levelLabel: { ckb: 'سیستەم', kmr: 'سیستەم', ar: 'أنظمة', en: 'SYSTEMS' },
    tags: {
      ckb: 'خێرایی و میمۆری',
      kmr: 'لەزاتی و میمۆری',
      ar: 'الأداء العالي',
      en: 'Master performance',
    },
    descriptions: {
      ckb: 'پۆینتەر، بەڕێوەبردنی میمۆری و ئەلگۆریتمە بنەڕەتییەکان.',
      kmr: 'پۆینتەر، ڕێڤەبرنا میمۆریێ و ئەلگۆریتم.',
      ar: 'إدارة الذاكرة والمؤشرات والبرمجة عالية الأداء.',
      en: 'Understand memory, pointers, OOP, and speed.',
    },
  },
];

interface PlatformFeatureItem {
  id: string;
  view: ActiveView;
  badge: string;
  toneClass: string;
  searchKeys: string;
  icon: React.ReactNode;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  desc: Record<Locale, string>;
  cta: Record<Locale, string>;
}

const HOME_COPY: Record<
  Locale,
  {
    heroBadgeText: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroTagline: string;
    equationValue: string;
    equationSub: string;
    floatFlagText: string;
    codeFilename: string;
    codeGreeting: string;
    codeSubTagline: string;
    codeFooterNote: string;
    searchPlaceholder: string;
    searchBtn: string;
    clearSearch: string;
    foundResults: (n: number, q: string) => string;
    runCodeBtn: string;
    editorGreeting: string;
    editorSub: string;
    b1Title: string;
    b1Sub: string;
    b2Title: string;
    b2Sub: string;
    b3Title: string;
    b3Sub: string;
    b4Title: string;
    b4Sub: string;
    coursesEyebrow: string;
    coursesHeading: string;
    coursesSub: string;
    viewAllCourses: string;
    exploreCourse: string;
    lessonsUnit: string;
    completedLabel: string;
    practiceCardBadge: string;
    practiceCardTitle: string;
    practiceCardSub: string;
    practiceCardDesc: string;
    practiceCardCta: string;
    featuresEyebrow: string;
    featuresHeading: string;
    featuresSub: string;
    adminShortcut: string;
    mottoEyebrow: string;
    mottoTitle: string;
    mottoDesc1: string;
    mottoDesc2: string;
    mottoMark: string;
    solveChallengeBtn: string;
    openAcademyBtn: string;
    todayLiveChallenge: string;
    ptsUnit: string;
  }
> = {
  ckb: {
    heroBadgeText: 'بۆ فێربوونێکی بێ سنوور',
    heroTitle1: 'بە زمانی خۆت فێربە،',
    heroTitle2: 'داهاتووت دروست بکە.',
    heroDesc: 'لە هەنگاوی یەکەمەوە تا دروستکردنی بیرۆکە گەورەکانت، پێکەوە کۆدنوسی فێر دەبین.',
    heroPrimaryCta: 'دەست بە فێربوون بکە ←',
    heroSecondaryCta: 'وانە ڤیدیۆییەکان',
    heroTagline: 'زانست بە زمانی دایک، ڕێگایەک بۆ داهاتوو',
    equationValue: '٢+٢=١',
    equationSub: 'پێکەوە بەهێزترین',
    floatFlagText: 'بە شانازییەوە فێربە',
    codeFilename: 'hello-kurdistan.html',
    codeGreeting: 'سڵاو، کوردستان!',
    codeSubTagline: 'Learn. Create. Share.',
    codeFooterNote: 'Made with curiosity.',
    searchPlaceholder: 'گەڕان لە کۆرسەکان، ڤیدیۆ یان ئامرازەکان...',
    searchBtn: 'گەڕان',
    clearSearch: 'پاککردنەوە',
    foundResults: (n, q) => `${n} ئەنجام دۆزرایەوە بۆ "${q}"`,
    runCodeBtn: 'Run code',
    editorGreeting: 'سڵاو، کوردستان!',
    editorSub: 'لێرەوە یەکەم وێبپەڕت بە زمانی خۆت دروست بکە.',
    b1Title: 'بە زمانی خۆمان',
    b1Sub: 'فێربوونێکی ئاسانتر بە ٤ زمان',
    b2Title: 'بە کردار فێربە',
    b2Sub: 'ڕاهێنان و تاقیکردنەوە لەدوای هەر ٣ وانەیەک',
    b3Title: 'بەپێی کاتی خۆت',
    b3Sub: 'تاقیگەی کۆد و ڤیدیۆ هەر کاتێک ئامادەیت',
    b4Title: 'پێکەوە گەشە بکەین',
    b4Sub: 'ئەکادیمیای سایبەر سکیورتی و کۆمەڵگایەکی فێرکار',
    coursesEyebrow: 'هەنگاوی یەکەم بۆ داهاتوو',
    coursesHeading: 'ئەمڕۆ چی فێر دەبیت؟',
    coursesSub: 'لە وانەیەک دەست پێ بکە و بیرۆکەکانت بکە بە ڕاستی.',
    viewAllCourses: 'هەموو وانەکان ببینە',
    exploreCourse: 'دەستپێکردنی وانە',
    lessonsUnit: 'وانە',
    completedLabel: 'تەواوکراو',
    practiceCardBadge: 'ئاسایشی سایبەر',
    practiceCardTitle: 'سایبەر سکیورتی',
    practiceCardSub: 'لە سفرەوە تا شارەزا',
    practiceCardDesc: '٢٠ وانەی قووڵی OWASP، کڵاود، SOC و ئاسایشی AI لەگەڵ تاقیگەی زیندوو.',
    practiceCardCta: 'کردنەوەی سایبەر سکیورتی ←',
    featuresEyebrow: 'هەموو تایبەتمەندییەکانی karejan',
    featuresHeading: 'تەواوی ئامرازەکانی فێربوون لە یەک شوێن',
    featuresSub: 'لە سایبەر سکیورتی، وانەی ڤیدیۆیی و تاقیگەی کۆدەوە تا ڕووکارەکان و ٥٠ ئامرازی AI.',
    adminShortcut: 'پانێڵی ئەدمین',
    mottoEyebrow: 'پێکەوە فێردەبین',
    mottoTitle: 'بە یەکدەنگی، داهاتوو دەنووسین.',
    mottoDesc1: 'هەر بیرۆکەیەک بە هەنگاوێکی بچووک دەست پێ دەکات؛',
    mottoDesc2: 'با ئەو هەنگاوە پێکەوە بنێین.',
    mottoMark: '٢+٢=١',
    solveChallengeBtn: 'شیکارکردنی چاڵنجی ئەمڕۆ',
    openAcademyBtn: 'دەستپێکردن لە ئەکادیمیا',
    todayLiveChallenge: 'چاڵنجی ئەمڕۆ:',
    ptsUnit: 'خاڵ',
  },
  kmr: {
    heroBadgeText: 'بۆ فێربوونەکا بێ سنوور',
    heroTitle1: 'ب زمانێ خۆ فێرببە،',
    heroTitle2: 'پاشەڕۆژا خۆ ئاڤا بکە.',
    heroDesc: 'ژ پێنگاڤا ئێکێ هەتا ئاڤاکرنا هزرێن خۆ یێن مەزن، پێکڤە کۆدنڤیسینێ فێردبین.',
    heroPrimaryCta: 'دەست ب فێربوونێ بکە ←',
    heroSecondaryCta: 'وانەیێن ڤیدیۆ',
    heroTagline: 'زانست ب زمانێ دایکێ، ڕێکەک بۆ پاشەڕۆژێ',
    equationValue: '٢+٢=١',
    equationSub: 'پێکڤە بهێزترین',
    floatFlagText: 'ب شانازی ڤە فێرببە',
    codeFilename: 'hello-kurdistan.html',
    codeGreeting: 'سڵاڤ، کوردستان!',
    codeSubTagline: 'Learn. Create. Share.',
    codeFooterNote: 'Made with curiosity.',
    searchPlaceholder: 'لێگەڕیان د کۆرس، ڤیدیۆ و ئامرازان دا...',
    searchBtn: 'لێگەڕیان',
    clearSearch: 'پاقژکرن',
    foundResults: (n, q) => `${n} ئەنجام هاتنە دیتن بۆ "${q}"`,
    runCodeBtn: 'Run code',
    editorGreeting: 'سڵاڤ، کوردستان!',
    editorSub: 'ئێکەم مالپەڕا خۆ ب زمانێ خۆ چێبکە.',
    b1Title: 'ب زمانێ مە',
    b1Sub: 'فێربوونەکا سادەتر ب ٤ زمانان',
    b2Title: 'ب کردار فێرببە',
    b2Sub: 'ڕاهێنان و ئەزموون پشتی هەر ٣ وانەیان',
    b3Title: 'ل دویڤ دەمێ خۆ',
    b3Sub: 'تاقیگەهـ و ڤیدیۆ هەر دەمێ تو بەرهەڤ بی',
    b4Title: 'پێکڤە مەزن ببین',
    b4Sub: 'ئەکادیمییا سایبەر سکیورتی و کۆمەڵگەها فێربوونێ',
    coursesEyebrow: 'پێنگاڤا ئێکێ بۆ پاشەڕۆژێ',
    coursesHeading: 'ئەڤرۆ دێ چ فێربی؟',
    coursesSub: 'ژ وانەیەکێ دەست پێ بکە و هزرێن خۆ بکە ڕاستی.',
    viewAllCourses: 'هەمی وانان ببینە',
    exploreCourse: 'دەستپێکرنا وانەیێ',
    lessonsUnit: 'وانە',
    completedLabel: 'تمامبوویە',
    practiceCardBadge: 'سایبەر سکیورتی',
    practiceCardTitle: 'سایبەر سکیورتی',
    practiceCardSub: 'ژ سفرێ هەتا شارەزا',
    practiceCardDesc: '٢٠ وانەیێن قووڵ یێن OWASP، کڵاود، SOC و ئاسایشا AI دگەل تاقیگەهێ.',
    practiceCardCta: 'ڤەکرنا سایبەر سکیورتی ←',
    featuresEyebrow: 'تایبەتمەندیێن karejan',
    featuresHeading: 'هەمی ئامرازێن فێربوونێ د ئێک جهدا',
    featuresSub: 'ژ سایبەر سکیورتی، وانەیێن ڤیدیۆ و تاقیگەهێ هەتا ڕووکاران و ٥٠ ئامرازێن AI.',
    adminShortcut: 'پانێلێ ڕێڤەبەریێ',
    mottoEyebrow: 'پێکڤە فێردبین',
    mottoTitle: 'ب ئێکدەنگی، پاشەڕۆژێ دنڤیسین.',
    mottoDesc1: 'هەر هزرەک ب پێنگاڤەکا بچویک دەست پێ دکەت؛',
    mottoDesc2: 'دا وێ پێنگاڤێ پێکڤە بهاڤێژین.',
    mottoMark: '٢+٢=١',
    solveChallengeBtn: 'شیکارکرنا چالێنجا ئەڤرۆ',
    openAcademyBtn: 'دەستپێکرن د ئەکادیمیایێ دا',
    todayLiveChallenge: 'چالێنجا ئەڤرۆ:',
    ptsUnit: 'خاڵ',
  },
  ar: {
    heroBadgeText: 'لتعلّمٍ بلا حدود',
    heroTitle1: 'تعلّم بلغتك الأم،',
    heroTitle2: 'واصنع مستقبلك.',
    heroDesc: 'من الخطوة الأولى وحتى بناء مشاريعك الكبرى، نتعلّم البرمجة معاً خطوة بخطوة.',
    heroPrimaryCta: 'ابدأ التعلّم الآن ←',
    heroSecondaryCta: 'دروس الفيديو',
    heroTagline: 'العلم بلغة الأم، طريقك نحو المستقبل',
    equationValue: '٢+٢=١',
    equationSub: 'معاً أقوى',
    floatFlagText: 'تعلّم بكل فخر',
    codeFilename: 'hello-kurdistan.html',
    codeGreeting: 'مرحباً يا كوردستان!',
    codeSubTagline: 'Learn. Create. Share.',
    codeFooterNote: 'Made with curiosity.',
    searchPlaceholder: 'ابحث في المسارات والفيديو والأدوات...',
    searchBtn: 'بحث',
    clearSearch: 'مسح',
    foundResults: (n, q) => `تم العثور على ${n} نتيجة لـ "${q}"`,
    runCodeBtn: 'Run code',
    editorGreeting: 'مرحباً بك في karejan!',
    editorSub: 'ابنِ صفحتك الأولى الآن.',
    b1Title: 'بلغتنا الأم',
    b1Sub: 'تعلّم سلس بأربع لغات كاملة',
    b2Title: 'تعلّم بالممارسة',
    b2Sub: 'تقييم مدمج بعد كل ٣ دروس',
    b3Title: 'على وقتك الخاص',
    b3Sub: 'مختبر كود وفيديو متاحان دائماً',
    b4Title: 'ننمو معاً',
    b4Sub: 'أكاديمية الأمن السيبراني ومجتمع تعليمي متكامل',
    coursesEyebrow: 'الخطوة الأولى نحو المستقبل',
    coursesHeading: 'ماذا ستتعلّم اليوم؟',
    coursesSub: 'ابدأ من مسار واحد وحوّل أفكارك إلى تطبيقات حقيقية.',
    viewAllCourses: 'عرض كل الدروس',
    exploreCourse: 'بدء المسار',
    lessonsUnit: 'درس',
    completedLabel: 'مكتمل',
    practiceCardBadge: 'الأمن السيبراني',
    practiceCardTitle: 'الأمن السيبراني',
    practiceCardSub: 'من الصفر إلى الخبير',
    practiceCardDesc: '٢٠ درساً عميقاً في OWASP والسحابة و SOC وأمن AI مع مختبر تفاعلي.',
    practiceCardCta: 'فتح الأمن السيبراني ←',
    featuresEyebrow: 'مميزات karejan الشاملة',
    featuresHeading: 'جميع أدوات المنصة في مكان واحد',
    featuresSub: 'من الأمن السيبراني ودروس الفيديو ومختبر الكود إلى الثيمات وأدوات AI.',
    adminShortcut: 'لوحة الإدارة',
    mottoEyebrow: 'نتعلّم معاً',
    mottoTitle: 'بوحدتنا نصنع المستقبل.',
    mottoDesc1: 'كل فكرة عظيمة تبدأ بخطوة صغيرة؛',
    mottoDesc2: 'فلنخطُ تلك الخطوة معاً الآن.',
    mottoMark: '٢+٢=١',
    solveChallengeBtn: 'حل تحدي اليوم الآن',
    openAcademyBtn: 'ابدأ من الأكاديمية',
    todayLiveChallenge: 'تحدي اليوم:',
    ptsUnit: 'نقطة',
  },
  en: {
    heroBadgeText: 'For limitless learning',
    heroTitle1: 'Learn in your language,',
    heroTitle2: 'build your future.',
    heroDesc: 'From your very first tag to building full projects, we master software engineering together.',
    heroPrimaryCta: 'Start learning →',
    heroSecondaryCta: 'Video Academy',
    heroTagline: 'Knowledge in our native tongue, a path to tomorrow',
    equationValue: '٢+٢=١',
    equationSub: 'Together Stronger',
    floatFlagText: 'Learn with pride',
    codeFilename: 'hello-kurdistan.html',
    codeGreeting: 'Hello, Kurdistan!',
    codeSubTagline: 'Learn. Create. Share.',
    codeFooterNote: 'Made with curiosity.',
    searchPlaceholder: 'Search courses, videos & tools...',
    searchBtn: 'Search',
    clearSearch: 'Clear',
    foundResults: (n, q) => `${n} result${n === 1 ? '' : 's'} found for "${q}".`,
    runCodeBtn: 'Run code',
    editorGreeting: 'Hello, Kurdistan!',
    editorSub: 'Build your first webpage here.',
    b1Title: 'In our own voice',
    b1Sub: 'Smooth learning across 4 languages',
    b2Title: 'Learn by doing',
    b2Sub: 'Built-in practice after every 3 lessons',
    b3Title: 'At your own pace',
    b3Sub: 'Live Code Lab & HD video anytime',
    b4Title: 'Grow together',
    b4Sub: 'Cybersecurity Academy & supportive coding community',
    coursesEyebrow: 'FIRST STEP TOWARD THE FUTURE',
    coursesHeading: 'What will you learn today?',
    coursesSub: 'Start with a lesson and turn your ideas into real software.',
    viewAllCourses: 'View all lessons',
    exploreCourse: 'Start course',
    lessonsUnit: 'lessons',
    completedLabel: 'completed',
    practiceCardBadge: 'CYBERSECURITY',
    practiceCardTitle: 'Cybersecurity Academy',
    practiceCardSub: 'Zero to Principal Architect',
    practiceCardDesc: '20 deep OWASP, Cloud, SOC & AI Security modules with live interactive labs.',
    practiceCardCta: 'Open Cybersecurity →',
    featuresEyebrow: 'ALL karejan FEATURES',
    featuresHeading: 'Every learning tool in one ecosystem',
    featuresSub: 'Cybersecurity Academy, HD Video Lessons, Live Code Lab, 6 Appearance Themes & TOP 50 AI Tools.',
    adminShortcut: 'Admin Console',
    mottoEyebrow: 'LEARNING TOGETHER',
    mottoTitle: 'United, we write the future.',
    mottoDesc1: 'Every big idea starts with a single small step;',
    mottoDesc2: 'let’s take that step forward together.',
    mottoMark: '٢+٢=١',
    solveChallengeBtn: 'Solve today’s challenge',
    openAcademyBtn: 'Start in Academy',
    todayLiveChallenge: 'Live challenge:',
    ptsUnit: 'pts',
  },
};

export const HomeView: React.FC = () => {
  const {
    locale,
    lessons,
    completedLessonIds,
    videoLessons,
    staffRole,
    setActiveLessonId,
    setActiveView,
    openCodeInEditor,
  } = useApp();

  const copy = pickLoc(locale, HOME_COPY);

  const isStaff = staffRole !== 'user';

  const lessonCountsByTrack = useMemo(() => {
    const counts: Record<string, { total: number; done: number }> = {};
    lessons.forEach((lesson) => {
      const entry = counts[lesson.courseId] || { total: 0, done: 0 };
      entry.total += 1;
      if (completedLessonIds.has(lesson.id)) entry.done += 1;
      counts[lesson.courseId] = entry;
    });
    return counts;
  }, [lessons, completedLessonIds]);

  const publishedVideoCount = useMemo(
    () => videoLessons.filter((v) => v.published).length,
    [videoLessons]
  );

  const handleOpenCourse = (trackId: TrackId) => {
    const trackLessons = lessons.filter((l) => l.courseId === trackId);
    const nextUnfinished = trackLessons.find((l) => !completedLessonIds.has(l.id)) || trackLessons[0];
    if (nextUnfinished) setActiveLessonId(nextUnfinished.id);
    setActiveView('academy');
  };

  const handleHeroRunInLab = () => {
    openCodeInEditor({
      html: `<!DOCTYPE html>\n<html>\n  <body>\n    <div class="hero-card">\n      <h1>${copy.codeGreeting}</h1>\n      <p>${copy.editorSub}</p>\n    </div>\n  </body>\n</html>`,
      css: `body {\n  font-family: 'Noto Sans Arabic', Inter, system-ui, sans-serif;\n  background: #f7faf6;\n  color: #173b2d;\n  padding: 2rem;\n}\n.hero-card {\n  background: #ffffff;\n  border: 1px solid #d8e8df;\n  border-left: 5px solid #087f5b;\n  border-radius: 14px;\n  padding: 24px;\n}`,
      js: `console.log("karejan hello-kurdistan.html ready!");`,
      lessonId: null,
    });
  };

  const platformFeatures: PlatformFeatureItem[] = useMemo(
    () => [
      {
        id: 'cybersecurity-academy',
        view: 'cyber',
        badge: '20 MODULES + LABS',
        toneClass: TONE_MAP.green,
        searchKeys: 'cybersecurity owasp pentest soc cloud ai security idor sqli xss jwt zero trust',
        icon: <Shield className="h-5 w-5" />,
        title: {
          ckb: 'ئەکادیمیای سایبەر سکیورتی',
          kmr: 'ئەکادیمییا سایبەر سکیورتی',
          ar: 'أكاديمية الأمن السيبراني',
          en: 'Cybersecurity Academy',
        },
        subtitle: {
          ckb: 'لە سفرەوە تا تەلارسازی شارەزا',
          kmr: 'ژ سفرێ هەتا ئاستێ شارەزا',
          ar: 'من الصفر حتى مستوى الخبير المعماري',
          en: 'Zero to Principal Security Architect',
        },
        desc: {
          ckb: '٢٠ وانەی قووڵی جیهانی (OWASP، ئاسایشی فینتێک، کڵاود، SOC و AI) لەگەڵ تاقیگەی زیندوو، پینەکردنی کۆد و ٤ ئامرازی پشکنینی ئەمنی.',
          kmr: '٢٠ وانەیێن قووڵ (OWASP، فینتێک، کڵاود، SOC و AI) دگەل تاقیگەها زیندوو و ٤ ئامرازێن پشکنینێ.',
          ar: '٢٠ درساً عميقاً مع محاكيات تفاعلية وتحديات إصلاح الكود و ٤ أدوات هندسة أمنية حية.',
          en: '20 vetted engineering modules across OWASP, Fintech Logic, Cloud, SOC & AI Security with live labs and 4 security tools.',
        },
        cta: {
          ckb: 'چوونە ناو سایبەر سکیورتی',
          kmr: 'ڤەکرنا سایبەر سکیورتی',
          ar: 'ادخل أكاديمية الأمن',
          en: 'Enter Cyber Academy',
        },
      },
      {
        id: 'video-academy',
        view: 'videos',
        badge: publishedVideoCount > 0 ? `${publishedVideoCount} HD VIDEO` : 'HD VIDEO',
        toneClass: TONE_MAP.blue,
        searchKeys: 'video lessons hd playback tutorials courses playlists',
        icon: <Film className="h-5 w-5" />,
        title: { ckb: 'وانە ڤیدیۆییەکان', kmr: 'وانەیێن ڤیدیۆیی', ar: 'أكاديمية الفيديو', en: 'Video Lessons (HD)' },
        subtitle: { ckb: 'وانەی ڤیدیۆیی و پڕۆژە', kmr: 'وانەیێن ڤیدیۆیی', ar: 'دروس مرئية منظمة', en: 'Adaptive HD video courses' },
        desc: {
          ckb: 'سەیرکردنی وانە ڤیدیۆییەکان بە کوالێتی بەرز لەناو فرەیمێکی سینەمایی، پۆلێنکراو بەپێی زمان و جۆر.',
          kmr: 'دیتنا وانەیێن ڤیدیۆیی ب کوالێتییا بلند د فرەیمەکێ سینەمایی دا.',
          ar: 'شاهد دروس الفيديو التعليمية والمشاريع التطبيقية بجودة عالية وتنظيم حسب اللغة والنوع.',
          en: 'Stream coding tutorials, workshops, and project builds inside a responsive theater player.',
        },
        cta: { ckb: 'کردنەوەی وانەی ڤیدیۆ', kmr: 'ڤەکرنا وانەیێن ڤیدیۆ', ar: 'مشاهدة الدروس', en: 'Watch Video Lessons' },
      },
      {
        id: 'code-lab',
        view: 'editor',
        badge: 'HTML · CSS · JS',
        toneClass: TONE_MAP.green,
        searchKeys: 'code lab editor playground sandbox live preview',
        icon: <Terminal className="h-5 w-5" />,
        title: { ckb: 'تاقیگەی کۆد (Code Lab)', kmr: 'تاقیگەها کۆدی', ar: 'مختبر الكود المباشر', en: 'Live Code Lab' },
        subtitle: { ckb: 'نووسین و تاقیکردنەوەی کۆد', kmr: 'نڤیسین و تاقیکرنا کۆدی', ar: 'كتابة وتشغيل الأكواد', en: 'Interactive sandbox editor' },
        desc: {
          ckb: 'تاقیکردنەوەی ڕاستەوخۆی HTML و CSS و JS لەگەڵ تێمپلەیت و پاشەکەوتکردنی کۆد.',
          kmr: 'تاقیکرنا ڕاستەوخۆ یا HTML و CSS و JS دگەل تێمپلەیت و پاشکەفتکرنا کۆدی.',
          ar: 'اكتب HTML و CSS و JS مع معاينة معزولة وحفظ مقاطعك الخاصة.',
          en: 'Write HTML, CSS & JS side-by-side with starter templates and cloud snippets.',
        },
        cta: { ckb: 'کردنەوەی تاقیگە', kmr: 'ڤەکرنا تاقیگەهێ', ar: 'افتح المختبر', en: 'Open Code Lab' },
      },
      {
        id: 'ai-tools',
        view: 'aitools',
        badge: `TOP ${TOP_50_AI_TOOLS.length}`,
        toneClass: TONE_MAP.blue,
        searchKeys: 'ai tools top 50 directory cursor agents coding',
        icon: <Bot className="h-5 w-5" />,
        title: { ckb: 'باشترین ٥٠ ئامرازی AI', kmr: '٥٠ باشترین ئامرازێن AI', ar: 'أفضل ٥٠ أداة ذكاء اصطناعي', en: 'TOP 50 AI Tools' },
        subtitle: { ckb: 'ڕیزبەندی و ڕێنمایی', kmr: 'ڕیزبەندی و ڕێنما', ar: 'دليل مصنّف ومحدّث', en: 'Curated tools directory' },
        desc: {
          ckb: 'هەڵبژاردەی باشترین ئامرازەکانی AI بۆ گەشەپێدان، دیزاین و خێراکردنی کارەکان.',
          kmr: 'باشترین ئامرازێن AI بۆ پرۆگرامسازی، دیزاین و لەزکرنا کاران.',
          ar: 'أهم أدوات الذكاء الاصطناعي للبرمجة والتصميم ورفع الإنتاجية.',
          en: 'Explore 50 top developer & creative AI tools with guides and filters.',
        },
        cta: { ckb: 'بینینی ٥٠ ئامراز', kmr: 'دیتنا ٥٠ ئامرازان', ar: 'تصفح الأدوات', en: 'Browse TOP 50' },
      },
      {
        id: 'golden-prompts',
        view: 'prompts',
        badge: `${GOLDEN_PROMPTS.length} PROMPTS`,
        toneClass: TONE_MAP.peach,
        searchKeys: 'prompts golden templates directives copy chat',
        icon: <Flame className="h-5 w-5" />,
        title: { ckb: '٢٢ پرۆمپتی زێڕین', kmr: '٢٢ پرۆمپتێن زێڕین', ar: '٢٢ أمراً احترافياً (Prompts)', en: '22 Golden Prompts' },
        subtitle: { ckb: 'کۆپی بکە و بەکاری بهێنە', kmr: 'کۆپی بکە و بکاربینە', ar: 'قوالب جاهزة للنسخ', en: 'Engineered prompt library' },
        desc: {
          ckb: 'پرۆمپتی پڕۆفیشناڵ و تاقیکراوە بۆ کۆد، فێربوون و پڕۆژە بە یەک کلیک.',
          kmr: 'پرۆمپتێن تاقیکری بۆ کۆد و فێربوونێ ب ئێک کلیک د چاتێ دا.',
          ar: 'أوامر برمجية وتعليمية عالية التأثير يمكن نسخها وتجربتها فوراً.',
          en: 'Copy high-impact engineering prompts or run them right in AI Chat.',
        },
        cta: { ckb: 'بینینی پرۆمپتەکان', kmr: 'دیتنا پرۆمپتان', ar: 'عرض الأوامر', en: 'View Prompts' },
      },
      {
        id: 'discover-hub',
        view: 'discover',
        badge: 'HUB',
        toneClass: TONE_MAP.teal,
        searchKeys: 'discover articles references docs projects templates',
        icon: <Compass className="h-5 w-5" />,
        title: { ckb: 'سەرچاوە و پڕۆژەکان', kmr: 'ژێدەر و پڕۆژە', ar: 'الاستكشاف والمشاريع', en: 'Discovery & References' },
        subtitle: { ckb: 'وتار و ڕێنمایی خێرا', kmr: 'گۆتار و ڕێنما', ar: 'مقالات ومراجع تقنية', en: 'Articles, docs & projects' },
        desc: {
          ckb: 'وتاری فێرکاری، سەرچاوەی HTML/CSS/JS و پڕۆژە بەنرخەکانی فێرخوازان.',
          kmr: 'گۆتارێن فێرکاری، ژێدەرێن خێرا و پڕۆژەیێن فێرخازان.',
          ar: 'مقالات معرفية، مراجع فورية للوسوم والأكواد، ومشاريع جاهزة.',
          en: 'Read curated articles, browse quick syntax docs, and inspect projects.',
        },
        cta: { ckb: 'کردنەوەی سەرچاوەکان', kmr: 'ڤەکرنا ژێدەران', ar: 'استكشف الآن', en: 'Open Discovery' },
      },
      {
        id: 'dashboard-pro',
        view: 'dashboard',
        badge: 'PROGRESS & PRO',
        toneClass: TONE_MAP.yellow,
        searchKeys: 'dashboard profile progress certificate pro plan stats',
        icon: <LayoutDashboard className="h-5 w-5" />,
        title: { ckb: 'داشبۆرد و پلانی Pro', kmr: 'داشبۆرد و پلانا Pro', ar: 'لوحتي وخطة Pro', en: 'Dashboard & Pro Plan' },
        subtitle: { ckb: 'پێشکەوتن و ئەندامێتی', kmr: 'پێشکەفتن و بەشداربوون', ar: 'تتبع التقدم والاشتراك', en: 'Track growth & unlock Pro' },
        desc: {
          ckb: 'بینینی ئاماری وانە تەواوکراوەکان، نمرەی تاقیکردنەوەکان و بەرزکردنەوەی هەژمار.',
          kmr: 'دیتنا ئامارێن وانەیان، نمرەیێن ئەزموونان و بلندکرنا هەژمارێ.',
          ar: 'تابع إنجازك في الدروس وسجل اختباراتك، أو ارتقِ لخطة Pro.',
          en: 'Monitor completed lessons, quiz scores, notifications, and Pro status.',
        },
        cta: { ckb: 'چوونە داشبۆرد', kmr: 'ڤەکرنا داشبۆردێ', ar: 'عرض لوحتي', en: 'Open Dashboard' },
      },
      {
        id: 'appearance-themes',
        view: 'appearance',
        badge: '6 THEMES',
        toneClass: TONE_MAP.green,
        searchKeys: 'appearance themes colors light dark forest ocean sunset lavender personalize',
        icon: <Palette className="h-5 w-5" />,
        title: { ckb: 'ڕووکار و ڕەنگەکان (٦ شێواز)', kmr: 'ڕووکار و ڕەنگ (٦ شێواز)', ar: 'المظهر والألوان (٦ ثيمات)', en: 'Appearance & 6 Themes' },
        subtitle: { ckb: 'بۆشایی خۆت بڕازێنەوە', kmr: 'جهێ خۆ بشێوازە', ar: 'خصّص ألوان مساحتك', en: 'Personalize your space' },
        desc: {
          ckb: 'شەش ڕووکاری هێمن و مۆدێرن: Light، Dark، Forest، Ocean، Sunset و Lavender بۆ هەموو ماڵپەڕەکە.',
          kmr: 'شەش ڕووکارێن هێمن: Light، Dark، Forest، Ocean، Sunset و Lavender بۆ هەمی مالپەڕی.',
          ar: 'ستة ثيمات مريحة للعين: الفاتح والداكن والغابة والمحيط والغروب والخزامى لكامل المنصة.',
          en: 'Switch between Light, Dark, Forest, Ocean, Sunset, and Lavender across the whole site.',
        },
        cta: { ckb: 'گۆڕینی ڕووکار', kmr: 'گوهۆڕینا ڕووکاری', ar: 'تخصيص المظهر', en: 'Customize Appearance' },
      },
    ],
    [publishedVideoCount]
  );

  const topicStripItems: { label: string; action: () => void }[] = [
    { label: 'HTML', action: () => handleOpenCourse('html') },
    { label: 'CSS', action: () => handleOpenCourse('css') },
    { label: 'JAVASCRIPT', action: () => handleOpenCourse('js') },
    { label: 'PYTHON', action: () => handleOpenCourse('python') },
    { label: 'REACT', action: () => handleOpenCourse('react') },
    { label: 'TYPESCRIPT', action: () => handleOpenCourse('tsx') },
    { label: 'CYBERSECURITY', action: () => setActiveView('cyber') },
    { label: 'VIDEO LESSONS', action: () => setActiveView('videos') },
    { label: 'CODE LAB', action: () => setActiveView('editor') },
  ];

  return (
    <div id="top">
      {/* 0. Deep Forest Topic Ribbon matching .topics */}
      <nav
        aria-label="Popular coding tracks"
        className="border-b border-[var(--kj-ribbon-border)] bg-[var(--kj-ribbon-bg)] text-[var(--kj-ribbon-ink)] overflow-x-auto transition-colors duration-250"
      >
        <div
          dir="ltr"
          className="mx-auto flex min-h-[48px] max-w-[1200px] items-center justify-start md:justify-center gap-5 sm:gap-9 px-4 sm:px-6 whitespace-nowrap text-[11px] font-bold tracking-[0.04em]"
        >
          {topicStripItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="shrink-0 py-2 transition-colors hover:text-[var(--kj-band-accent)] cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 1. Karejan's woven-code signature and learning entry point */}
      <section className="kj-hero-heritage">
        <div className="relative mx-auto grid min-h-[500px] max-w-[1200px] grid-cols-1 items-center gap-8 px-4 py-10 sm:min-h-[560px] sm:px-6 lg:grid-cols-[1fr_500px] lg:gap-16 lg:py-14">
          <div className="min-w-0 text-start">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/8 px-3.5 py-2 text-xs font-bold text-[var(--kj-band-accent)]">
              <span className="kj-kurdish-flag" role="img" aria-label="Kurdistan Flag" />
              <span>{copy.heroBadgeText}</span>
            </div>

            <h1 className="mt-5 text-[30px] font-extrabold leading-[1.4] tracking-[-0.03em] text-white sm:mt-6 sm:text-[46px] sm:leading-[1.45] lg:text-[54px]">
              {copy.heroTitle1}
              <br />
              <span className="text-[var(--kj-band-accent)]">{copy.heroTitle2}</span>
            </h1>

            <p className="mt-3 max-w-[540px] text-[14.5px] leading-[1.9] text-[var(--kj-band-muted)] sm:text-[17px]">
              {copy.heroDesc}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7">
              <button
                type="button"
                onClick={() => handleOpenCourse('html')}
                className="kj-gold-btn inline-flex min-h-12 items-center gap-2 rounded-[10px] px-5 py-3 text-sm cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                <span>{copy.heroPrimaryCta}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('videos')}
                className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-white/25 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                <Film className="h-4 w-4" />
                <span>{copy.heroSecondaryCta}</span>
              </button>
            </div>

            <p className="kj-tagline-bar mt-6 flex items-center gap-3 text-[12.5px] font-medium text-[var(--kj-band-muted)] sm:mt-7 sm:text-[13px]">
              <span>{copy.heroTagline}</span>
            </p>
          </div>

          <div dir="ltr" className="mx-auto w-full min-w-0 max-w-[500px] px-1 py-3 sm:px-4 sm:py-5">
            <div className="relative z-10 w-full overflow-hidden rounded-[20px] border border-[var(--kj-code-border)] bg-[var(--kj-code-bg)] text-[var(--kj-code-ink)] shadow-[0_24px_60px_rgba(0,15,9,0.4)]">
              <div className="kj-hero-art relative overflow-hidden">
                <img src="/karejan-weave.png" alt="" aria-hidden="true" className="h-[180px] w-full object-cover object-center sm:h-[205px]" />
                <span className="absolute bottom-3.5 left-4 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.12em] text-white/90">
                  KAREJAN · CODE & CULTURE
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[var(--kj-code-border)] bg-[var(--kj-code-bar)] px-4 py-3 text-[11px] font-semibold text-[var(--kj-code-bar-ink)] sm:px-5">
                <span className="tracking-[4px] opacity-80">●●●</span>
                <span className="truncate font-mono">{copy.codeFilename}</span>
              </div>

              <div className="w-full overflow-x-auto px-4 py-4 font-mono text-[12px] leading-[2.1] sm:px-6 sm:py-5 sm:text-[13px]">
                <div><span className="me-3 text-[var(--kj-code-num)]">01</span>&lt;!DOCTYPE html&gt;</div>
                <div><span className="me-3 text-[var(--kj-code-num)]">02</span>&lt;html&gt;</div>
                <div><span className="me-3 text-[var(--kj-code-num)]">03</span>  &lt;body&gt;</div>
                <div>
                  <span className="me-3 text-[var(--kj-code-num)]">04</span>    &lt;h1&gt;
                  <b dir="rtl" lang="ckb" className="kj-code-rtl inline-block font-semibold text-[var(--kj-band-accent)]">{copy.codeGreeting}</b>
                  &lt;/h1&gt;
                </div>
                <div><span className="me-3 text-[var(--kj-code-num)]">05</span>    &lt;p&gt;{copy.codeSubTagline}&lt;/p&gt;</div>
                <div><span className="me-3 text-[var(--kj-code-num)]">06</span>  &lt;/body&gt;</div>
                <div><span className="me-3 text-[var(--kj-code-num)]">07</span>&lt;/html&gt;</div>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-[var(--kj-code-border)] px-4 py-4 text-xs font-semibold sm:px-6">
                <button
                  type="button"
                  onClick={handleHeroRunInLab}
                  className="inline-flex items-center gap-2 rounded-[9px] bg-[var(--kj-green)] px-4 py-2.5 text-xs font-bold text-[var(--kj-btn-primary-ink)] transition-colors hover:bg-[var(--kj-accent-hover)] cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{copy.runCodeBtn}</span>
                </button>
                <span className="text-[var(--kj-code-bar-ink)]">{copy.codeFooterNote}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="kj-woven-stripe w-full" aria-hidden="true" />

      {/* 2. 4-Column Boxed Benefits Bar matching .benefits */}
      <section aria-label="Why learn with karejan" className="border-b border-[var(--kj-border)] bg-[var(--kj-card)]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveView('academy')}
            className="flex items-center gap-3.5 text-start group cursor-pointer"
          >
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[12px] bg-[var(--kj-soft)] text-[var(--kj-green)]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-sm font-bold text-[var(--kj-ink)] group-hover:text-[var(--kj-green)] transition-colors">
                {copy.b1Title}
              </strong>
              <small className="mt-1 block text-xs text-[var(--kj-muted)]">{copy.b1Sub}</small>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('practice')}
            className="flex items-center gap-3.5 text-start group cursor-pointer"
          >
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[12px] bg-[var(--kj-soft)] text-[var(--kj-green)]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-sm font-bold text-[var(--kj-ink)] group-hover:text-[var(--kj-green)] transition-colors">
                {copy.b2Title}
              </strong>
              <small className="mt-1 block text-xs text-[var(--kj-muted)]">{copy.b2Sub}</small>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('editor')}
            className="flex items-center gap-3.5 text-start group cursor-pointer"
          >
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[12px] bg-[var(--kj-soft)] text-[var(--kj-green)]">
              <Terminal className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-sm font-bold text-[var(--kj-ink)] group-hover:text-[var(--kj-green)] transition-colors">
                {copy.b3Title}
              </strong>
              <small className="mt-1 block text-xs text-[var(--kj-muted)]">{copy.b3Sub}</small>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('cyber')}
            className="flex items-center gap-3.5 text-start group cursor-pointer"
          >
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[12px] bg-[var(--kj-soft)] text-[var(--kj-green)]">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-sm font-bold text-[var(--kj-ink)] group-hover:text-[var(--kj-green)] transition-colors">
                {copy.b4Title}
              </strong>
              <small className="mt-1 block text-xs text-[var(--kj-muted)]">{copy.b4Sub}</small>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Courses Grid (#courses) preserving ALL 8 Tracks + Challenge Card */}
      <section id="courses" className="mx-auto max-w-[1200px] px-4 pt-16 pb-12 sm:px-6">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5 text-start">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[var(--kj-green)]">
              {copy.coursesEyebrow}
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.03em] text-[var(--kj-ink)] sm:text-[34px] leading-[1.35]">
              {copy.coursesHeading}
            </h2>
            <p className="mt-2 text-sm text-[var(--kj-muted)]">
              {copy.coursesSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('academy')}
            className="inline-flex items-center justify-center rounded-[12px] bg-[var(--kj-badge-bg)] px-5 py-3 text-sm font-bold text-[var(--kj-badge-ink)] transition-colors hover:bg-[var(--kj-elevated)] cursor-pointer"
          >
            {copy.viewAllCourses}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_TRACKS.map((track) => {
            const stats = lessonCountsByTrack[track.id];
            const totalCount = stats?.total || track.lessonsFallback;
            const doneCount = stats?.done || 0;

            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleOpenCourse(track.id)}
                className="group flex min-h-[228px] flex-col rounded-[17px] border border-[var(--kj-border)] bg-[var(--kj-card)] p-6 text-start transition-all hover:-translate-y-0.5 hover:border-[var(--kj-green)] hover:shadow-md cursor-pointer"
              >
                <div className="flex w-full items-start justify-between">
                  <span className={`grid h-[52px] w-[52px] place-items-center rounded-[13px] text-[15px] font-extrabold ${track.toneClass}`}>
                    {track.num}
                  </span>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[11px] font-extrabold text-[var(--kj-green)]">
                      {track.levelLabel[locale]}
                    </span>
                    {doneCount > 0 && (
                      <span className="rounded-full bg-[var(--kj-badge-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--kj-badge-ink)] tabular-nums">
                        {doneCount}/{totalCount} {copy.completedLabel}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="mt-5 text-[23px] font-extrabold tracking-tight text-[var(--kj-ink)] group-hover:text-[var(--kj-green)] transition-colors">
                  {track.name}
                </h3>
                <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-[var(--kj-muted)]">
                  {track.descriptions[locale]}
                </p>

                <span className="mt-auto flex w-full items-center justify-between text-[13px] font-bold text-[var(--kj-green)]">
                  <span>
                    {copy.exploreCourse} ({totalCount} {copy.lessonsUnit})
                  </span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>
            );
          })}

          {/* 9th Card: Cybersecurity Engineering Academy */}
          <button
            type="button"
            onClick={() => setActiveView('cyber')}
            className="group flex min-h-[228px] flex-col rounded-[17px] border border-[var(--kj-border)] bg-[var(--kj-card)] p-6 text-start transition-all hover:-translate-y-0.5 hover:border-[var(--kj-green)] hover:shadow-md cursor-pointer"
          >
            <div className="flex w-full items-start justify-between">
              <span className={`grid h-[52px] w-[52px] place-items-center rounded-[13px] text-[15px] font-extrabold ${TONE_MAP.green}`}>
                09
              </span>
              <span className="text-[11px] font-extrabold text-[var(--kj-green)]">
                {copy.practiceCardBadge}
              </span>
            </div>

            <h3 className="mt-5 text-[22px] font-extrabold tracking-tight text-[var(--kj-ink)] group-hover:text-[var(--kj-green)] transition-colors">
              {copy.practiceCardTitle}
            </h3>
            <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-[var(--kj-muted)]">
              {copy.practiceCardDesc}
            </p>

            <span className="mt-auto flex w-full items-center justify-between text-[13px] font-bold text-[var(--kj-green)]">
              <span>{copy.practiceCardCta}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>
      </section>

      {/* 4. All karejan Platform Features Preserved Completely */}
      <section id="features" className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 text-start">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[var(--kj-green)]">
              {copy.featuresEyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[var(--kj-ink)] sm:text-[32px]">
              {copy.featuresHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--kj-muted)]">{copy.featuresSub}</p>
          </div>
          {isStaff && (
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--kj-border-strong)] bg-[var(--kj-card)] px-4 py-2.5 text-xs font-bold text-[var(--kj-ink)] hover:border-[var(--kj-green)] cursor-pointer"
            >
              <Shield className="h-4 w-4 text-[var(--kj-green)]" />
              <span>{copy.adminShortcut}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {platformFeatures.map((feat) => (
              <div
                key={feat.id}
                onClick={() => setActiveView(feat.view)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveView(feat.view);
                  }
                }}
                className="group flex flex-col rounded-[16px] border border-[var(--kj-border)] bg-[var(--kj-card)] p-5 text-start transition-all hover:-translate-y-0.5 hover:border-[var(--kj-green)] hover:shadow-md cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-[12px] ${feat.toneClass}`}>
                    {feat.icon}
                  </span>
                  <span className="rounded-md bg-[var(--kj-soft)] px-2 py-1 font-mono text-[10px] font-bold text-[var(--kj-badge-ink)]">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-extrabold text-[var(--kj-ink)] group-hover:text-[var(--kj-green)] transition-colors">
                  {feat.title[locale]}
                </h3>
                <p className="mt-0.5 text-xs font-bold text-[var(--kj-muted-2)]">{feat.subtitle[locale]}</p>
                <p className="mt-2 mb-5 text-xs leading-relaxed text-[var(--kj-muted)]">
                  {feat.desc[locale]}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-[var(--kj-border)]">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--kj-green)]">
                    <span>{feat.cta[locale]}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                  {feat.id === 'dashboard-pro' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveView('pro');
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-[var(--kj-badge-bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--kj-badge-ink)] hover:bg-[var(--kj-elevated)] cursor-pointer"
                    >
                      <Crown className="h-3 w-3" />
                      <span>PRO</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* 5. Community Unity Motto Banner (.motto) + Live Daily Challenge */}
      <section id="community" className="mx-auto max-w-[1200px] px-4 pt-6 pb-16 sm:pb-20 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:gap-8 rounded-[24px] border border-[var(--kj-border-strong)] bg-[var(--kj-final-bg)] p-5 sm:p-12 lg:flex-row lg:items-center">
          <div className="min-w-0 text-start max-w-xl">
            <span className="text-xs font-extrabold text-[var(--kj-green)]">
              {copy.mottoEyebrow}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] leading-snug text-[var(--kj-ink)] sm:text-[30px]">
              {copy.mottoTitle}
            </h2>
            <p className="mt-2.5 text-sm leading-[1.9] text-[var(--kj-muted-2)]">
              {copy.mottoDesc1}
              <br />
              {copy.mottoDesc2}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveView('academy')}
                className="inline-flex items-center gap-2 rounded-[12px] bg-[var(--kj-green)] px-5 py-3 text-sm font-bold text-[var(--kj-btn-primary-ink)] transition-colors hover:bg-[var(--kj-accent-hover)] cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                <span>{copy.openAcademyBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('cyber')}
                className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--kj-border-strong)] bg-[var(--kj-card)] px-5 py-3 text-sm font-bold text-[var(--kj-green)] transition-colors hover:bg-[var(--kj-soft)] cursor-pointer"
              >
                <Shield className="h-4 w-4" />
                <span>{copy.practiceCardTitle}</span>
              </button>
            </div>
          </div>

          <div
            dir="ltr"
            className="text-[36px] font-extrabold tracking-tight text-[var(--kj-green)] whitespace-nowrap sm:text-[46px]"
          >
            {copy.mottoMark}
          </div>
        </div>
      </section>
    </div>
  );
};
