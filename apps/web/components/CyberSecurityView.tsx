import React, { useEffect, useMemo, useState } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Terminal,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  Clock,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Wrench,
  Compass,
  BookOpen,
  Flame,
  Eye,
  Code2,
  ListTree,
  Lock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickLoc } from '../i18n/translations';
import {
  CYBER_CAREER_TRACKS,
  CYBER_LESSONS,
  CYBER_TIERS,
  getCyberRankTitle,
  type CyberLesson,
  type CyberTierId,
} from '../data/cyber';
import type { Locale } from '../types/domain';
import { CyberWorkbenchTools } from './CyberWorkbenchTools';
import { Button, Surface } from './ui/Primitives';

type CyberSubMode = 'curriculum' | 'workbench' | 'careers';

interface PersistedCyberState {
  completedIds: string[];
  patchedIds: string[];
  quizPassedIds: string[];
  activeLessonId: string;
}

const DIFFICULTY_LABELS: Record<CyberLesson['difficulty'], Record<Locale, string>> = {
  beginner: { ckb: 'سەرەتایی (بنچینە)', kmr: 'دەستپێک', ar: 'مبتدئ (تأسيسي)', en: 'Beginner' },
  intermediate: { ckb: 'ناوەند (کرداری)', kmr: 'ناڤنجی', ar: 'متوسط (تطبيقي)', en: 'Intermediate' },
  advanced: { ckb: 'پێشکەوتوو', kmr: 'پێشکەفتی', ar: 'متقدم', en: 'Advanced' },
  expert: { ckb: 'شارەزا (ئاستی جیهانی)', kmr: 'شارەزا (بلند)', ar: 'خبير (معماري)', en: 'Principal Expert' },
};

export const CyberSecurityView: React.FC = () => {
  const { locale, isRtl, firebaseUser, setActiveView } = useApp();

  const storageKey = `karejan_cyber_v1_${firebaseUser?.uid || 'guest'}`;

  const [subMode, setSubMode] = useState<CyberSubMode>('curriculum');
  const [selectedTier, setSelectedTier] = useState<CyberTierId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileListOpen, setMobileListOpen] = useState(false);

  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [patchedIds, setPatchedIds] = useState<Set<string>>(new Set());
  const [quizPassedIds, setQuizPassedIds] = useState<Set<string>>(new Set());
  const [activeLessonId, setActiveLessonId] = useState<string>(CYBER_LESSONS[0].id);

  // Per-lesson interactive lab state
  const [selectedSandboxId, setSelectedSandboxId] = useState<string | null>(null);
  const [selectedPatchId, setSelectedPatchId] = useState<string | null>(null);
  const [selectedQuizIndex, setSelectedQuizIndex] = useState<number | null>(null);
  const [copiedPane, setCopiedPane] = useState<'vuln' | 'sec' | null>(null);

  // Hydrate saved progress
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) {
        setCompletedIds(new Set());
        setPatchedIds(new Set());
        setQuizPassedIds(new Set());
        return;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedCyberState>;
      setCompletedIds(new Set(Array.isArray(parsed.completedIds) ? parsed.completedIds : []));
      setPatchedIds(new Set(Array.isArray(parsed.patchedIds) ? parsed.patchedIds : []));
      setQuizPassedIds(new Set(Array.isArray(parsed.quizPassedIds) ? parsed.quizPassedIds : []));
      if (parsed.activeLessonId && CYBER_LESSONS.some((l) => l.id === parsed.activeLessonId)) {
        setActiveLessonId(parsed.activeLessonId);
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  const persistProgress = (
    nextCompleted: Set<string>,
    nextPatched: Set<string>,
    nextQuiz: Set<string>,
    nextActiveId: string
  ) => {
    try {
      const payload: PersistedCyberState = {
        completedIds: Array.from(nextCompleted),
        patchedIds: Array.from(nextPatched),
        quizPassedIds: Array.from(nextQuiz),
        activeLessonId: nextActiveId,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  };

  const activeLesson = useMemo(
    () => CYBER_LESSONS.find((l) => l.id === activeLessonId) || CYBER_LESSONS[0],
    [activeLessonId]
  );

  const loc = activeLesson.translations[locale] || activeLesson.translations.en;
  const activeTierMeta = useMemo(
    () => CYBER_TIERS.find((t) => t.id === activeLesson.tierId) || CYBER_TIERS[0],
    [activeLesson.tierId]
  );

  // Reset per-lesson lab selections when switching lessons
  useEffect(() => {
    setSelectedSandboxId(activeLesson.sandboxLab.options[0]?.id || null);
    setSelectedPatchId(null);
    setSelectedQuizIndex(null);
    setCopiedPane(null);
  }, [activeLesson.id]);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CYBER_LESSONS.filter((lesson) => {
      if (selectedTier !== 'all' && lesson.tierId !== selectedTier) return false;
      if (!q) return true;
      const tLoc = lesson.translations[locale] || lesson.translations.en;
      const tEn = lesson.translations.en;
      return (
        tLoc.title.toLowerCase().includes(q) ||
        tLoc.subtitle.toLowerCase().includes(q) ||
        tEn.title.toLowerCase().includes(q) ||
        lesson.owaspRef.toLowerCase().includes(q)
      );
    });
  }, [selectedTier, searchQuery, locale]);

  const earnedXp = useMemo(() => {
    let sum = 0;
    CYBER_LESSONS.forEach((l) => {
      if (completedIds.has(l.id)) sum += l.xpReward;
      else {
        if (patchedIds.has(l.id)) sum += Math.round(l.xpReward * 0.35);
        if (quizPassedIds.has(l.id)) sum += Math.round(l.xpReward * 0.35);
      }
    });
    return sum;
  }, [completedIds, patchedIds, quizPassedIds]);

  const totalPossibleXp = useMemo(
    () => CYBER_LESSONS.reduce((acc, l) => acc + l.xpReward, 0),
    []
  );

  const completionPct = Math.round((completedIds.size / CYBER_LESSONS.length) * 100);
  const rankTitle = getCyberRankTitle(earnedXp, locale);

  const currentIdx = CYBER_LESSONS.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = currentIdx > 0 ? CYBER_LESSONS[currentIdx - 1] : null;
  const nextLesson = currentIdx < CYBER_LESSONS.length - 1 ? CYBER_LESSONS[currentIdx + 1] : null;

  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setSubMode('curriculum');
    setMobileListOpen(false);
    persistProgress(completedIds, patchedIds, quizPassedIds, lessonId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPatch = (choiceId: string, isCorrect: boolean) => {
    setSelectedPatchId(choiceId);
    if (isCorrect && !patchedIds.has(activeLesson.id)) {
      const nextPatched = new Set(patchedIds);
      nextPatched.add(activeLesson.id);
      setPatchedIds(nextPatched);
      // Auto-complete lesson if both patch and quiz are solved!
      const nextCompleted = new Set(completedIds);
      if (quizPassedIds.has(activeLesson.id)) {
        nextCompleted.add(activeLesson.id);
        setCompletedIds(nextCompleted);
      }
      persistProgress(nextCompleted, nextPatched, quizPassedIds, activeLesson.id);
    }
  };

  const handleSelectQuiz = (idx: number) => {
    setSelectedQuizIndex(idx);
    if (idx === activeLesson.quiz.correctIndex && !quizPassedIds.has(activeLesson.id)) {
      const nextQuiz = new Set(quizPassedIds);
      nextQuiz.add(activeLesson.id);
      setQuizPassedIds(nextQuiz);
      const nextCompleted = new Set(completedIds);
      if (patchedIds.has(activeLesson.id)) {
        nextCompleted.add(activeLesson.id);
        setCompletedIds(nextCompleted);
      }
      persistProgress(nextCompleted, patchedIds, nextQuiz, activeLesson.id);
    }
  };

  const handleToggleComplete = () => {
    const nextCompleted = new Set(completedIds);
    if (nextCompleted.has(activeLesson.id)) nextCompleted.delete(activeLesson.id);
    else nextCompleted.add(activeLesson.id);
    setCompletedIds(nextCompleted);
    persistProgress(nextCompleted, patchedIds, quizPassedIds, activeLesson.id);
  };

  const handleCopyCode = async (which: 'vuln' | 'sec', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPane(which);
      setTimeout(() => setCopiedPane(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const activeSandboxOption =
    activeLesson.sandboxLab.options.find((o) => o.id === selectedSandboxId) ||
    activeLesson.sandboxLab.options[0];

  const activePatchChoice = activeLesson.patchChallenge.choices.find((c) => c.id === selectedPatchId);

  return (
    <div className="min-w-0 w-full">
      {/* 1. 5-Tier Level Ribbon */}
      <nav
        aria-label="Cybersecurity Mastery Tiers"
        className="border-b border-[var(--kj-ribbon-border)] bg-[var(--kj-ribbon-bg)] text-[var(--kj-ribbon-ink)] overflow-x-auto transition-colors duration-250"
      >
        <div className="mx-auto flex min-h-[48px] max-w-[1440px] items-center justify-start gap-5 px-4 sm:px-6 whitespace-nowrap">
          <button
            type="button"
            onClick={() => {
              setSelectedTier('all');
              setSubMode('curriculum');
            }}
            className={`inline-flex items-center gap-2 border-b-2 py-3 text-[11px] font-bold uppercase tracking-[0.04em] transition-colors shrink-0 cursor-pointer ${
              selectedTier === 'all' && subMode === 'curriculum'
                ? 'border-[var(--kj-band-accent)] text-[var(--kj-band-accent)]'
                : 'border-transparent text-[var(--kj-ribbon-ink)]/85 hover:text-[var(--kj-band-accent)]'
            }`}
          >
            <span>
              {pickLoc(locale, {
                ckb: 'هەموو ئاستەکان',
                kmr: 'هەمی ئاست',
                ar: 'جميع المستويات',
                en: 'ALL 5 LEVELS',
              })}
            </span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
              {completedIds.size}/{CYBER_LESSONS.length}
            </span>
          </button>

          {CYBER_TIERS.map((tier) => {
            const tierLessons = CYBER_LESSONS.filter((l) => l.tierId === tier.id);
            const doneCount = tierLessons.filter((l) => completedIds.has(l.id)).length;
            const active = selectedTier === tier.id && subMode === 'curriculum';
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setSelectedTier(tier.id);
                  setSubMode('curriculum');
                  if (!tierLessons.some((l) => l.id === activeLesson.id) && tierLessons[0]) {
                    setActiveLessonId(tierLessons[0].id);
                  }
                }}
                className={`inline-flex items-center gap-2 border-b-2 py-3 text-[11px] font-bold tracking-[0.03em] transition-colors shrink-0 cursor-pointer ${
                  active
                    ? 'border-[var(--kj-band-accent)] text-[var(--kj-band-accent)]'
                    : 'border-transparent text-[var(--kj-ribbon-ink)]/80 hover:text-[var(--kj-band-accent)]'
                }`}
              >
                <span>
                  {pickLoc(locale, {
                    ckb: `ئاستی ٠${tier.levelNumber}`,
                    kmr: `ئاستێ ٠${tier.levelNumber}`,
                    ar: `المستوى ٠${tier.levelNumber}`,
                    en: `LEVEL 0${tier.levelNumber}`,
                  })}
                </span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                  {doneCount}/{tierLessons.length}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 2. Deep Cyber Defense Hero & Mode Switcher */}
      <section className="kj-hero-heritage border-b border-[var(--kj-band-border)]">
        <div className="relative mx-auto max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div className="min-w-0 text-start">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-[var(--kj-band-accent)]">
                <Shield className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {pickLoc(locale, {
                    ckb: 'ئەکادیمیای ئەندازیاری سایبەر سکیورتی · ٢٠ وانەی تاقیکراوە + تاقیگەی زیندوو',
                    kmr: 'ئەکادیمییا ئەندازیارییا سایبەر سکیورتی · ٢٠ وانە و تاقیگەها زیندوو',
                    ar: 'أكاديمية هندسة الأمن السيبراني · ٢٠ درساً احترافياً ومختبر تفاعلي',
                    en: 'CYBERSECURITY ENGINEERING ACADEMY · ZERO TO PRINCIPAL ARCHITECT',
                  })}
                </span>
              </div>

              <h1 className="mt-3.5 text-[26px] font-extrabold leading-[1.35] tracking-[-0.03em] text-white sm:text-[36px]">
                {pickLoc(locale, {
                  ckb: 'سایبەر سکیورتی پیشەیی: لە سفرەوە تا تەلارسازیی جیهانی',
                  kmr: 'سایبەر سکیورتی یا پیشەیی: ژ سفرێ هەتا ئاستێ شارەزایێ جیهانی',
                  ar: 'هندسة الأمن السيبراني الاحترافية: من الصفر حتى مستوى الخبير المعماري',
                  en: 'Master Real-World Cybersecurity: From Zero to Principal Architect',
                })}
              </h1>

              <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-[var(--kj-band-muted)]">
                {pickLoc(locale, {
                  ckb: 'هەر وانەیەک بە پێوەری کرداری جیهانی (OWASP 2025، ئاسایشی بانک و فینتێک، کڵاود، SOC و ئاسایشی AI) لەگەڵ تاقیگەی سەلامەت، پینەکردنی کۆد و شیکاری سوودی بازاڕی کار داڕێژراوە.',
                  kmr: 'هەر وانەیەک ل دویڤ ستانداردێ OWASP، ئاسایشا بانکی، کڵاود، SOC و AI دگەل تاقیگەها کرداری و پینەکرنا کۆدی هاتییە ئاڤاکرن.',
                  ar: 'منهج عملي متكامل يغطي OWASP وأمن المدفوعات والسحابة و SOC وأمن الذكاء الاصطناعي مع محاكيات آمنة وتحديات إصلاح الكود.',
                  en: 'Every module combines a 20x career-ROI audit, vulnerable-vs-hardened production code, safe interactive breach/defense simulations, and patch verification.',
                })}
              </p>

              {/* 3 Mode Switcher Pills */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubMode('curriculum')}
                  className={`inline-flex items-center gap-2 rounded-[11px] px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                    subMode === 'curriculum'
                      ? 'bg-[var(--kj-band-accent)] text-[#10261b] shadow-sm'
                      : 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>
                    {pickLoc(locale, {
                      ckb: '٢٠ وانە و تاقیگەی کرداری',
                      kmr: '٢٠ وانە و تاقیگەهـ',
                      ar: '٢٠ درساً والمختبر التفاعلي',
                      en: '20 Modules & Live Labs',
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubMode('workbench')}
                  className={`inline-flex items-center gap-2 rounded-[11px] px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                    subMode === 'workbench'
                      ? 'bg-[var(--kj-band-accent)] text-[#10261b] shadow-sm'
                      : 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
                  }`}
                >
                  <Wrench className="h-4 w-4" />
                  <span>
                    {pickLoc(locale, {
                      ckb: '٤ ئامرازی پشکنینی زیندوو',
                      kmr: '٤ ئامرازێن پشکنینێ',
                      ar: '٤ أدوات هندسة أمنية حية',
                      en: '4 Security Workbench Tools',
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubMode('careers')}
                  className={`inline-flex items-center gap-2 rounded-[11px] px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                    subMode === 'careers'
                      ? 'bg-[var(--kj-band-accent)] text-[#10261b] shadow-sm'
                      : 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
                  }`}
                >
                  <Compass className="h-4 w-4" />
                  <span>
                    {pickLoc(locale, {
                      ckb: 'نەخشەڕێگای کار و ئەخلاق',
                      kmr: 'نەخشەڕێکا کار و بڕوانامان',
                      ar: 'المسارات الوظيفية والميثاق',
                      en: 'Career Roadmap & Charter',
                    })}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Learner Cyber Rank & XP Telemetry Card */}
            <div className="min-w-0 rounded-[18px] border border-white/15 bg-black/25 p-4 sm:p-5 backdrop-blur-xs text-start">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--kj-band-accent)]">
                  <Award className="h-4 w-4" />
                  <span>{rankTitle}</span>
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs font-extrabold text-white tabular-nums">
                  {earnedXp.toLocaleString()} / {totalPossibleXp.toLocaleString()} XP
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[var(--kj-band-accent)] transition-all duration-300"
                  style={{ width: `${Math.max(3, completionPct)}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-[11px] bg-white/8 px-2 py-2.5">
                  <span className="block font-mono text-base sm:text-lg font-black text-white tabular-nums">
                    {completedIds.size}/20
                  </span>
                  <small className="text-[10px] text-[var(--kj-band-muted)]">
                    {pickLoc(locale, { ckb: 'وانەی تەواو', kmr: 'تەمامبووی', ar: 'دروس مكتملة', en: 'Completed' })}
                  </small>
                </div>
                <div className="rounded-[11px] bg-white/8 px-2 py-2.5">
                  <span className="block font-mono text-base sm:text-lg font-black text-[var(--kj-band-accent)] tabular-nums">
                    {patchedIds.size}/20
                  </span>
                  <small className="text-[10px] text-[var(--kj-band-muted)]">
                    {pickLoc(locale, { ckb: 'کۆدی چاککراو', kmr: 'کۆدێ پینەکری', ar: 'ثغرات مُصلحة', en: 'Patched' })}
                  </small>
                </div>
                <div className="rounded-[11px] bg-white/8 px-2 py-2.5">
                  <span className="block font-mono text-base sm:text-lg font-black text-white tabular-nums">
                    {quizPassedIds.size}/20
                  </span>
                  <small className="text-[10px] text-[var(--kj-band-muted)]">
                    {pickLoc(locale, { ckb: 'کویزی سەرکەوتوو', kmr: 'ئەزموون', ar: 'اختبارات مجتازة', en: 'Quizzes' })}
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Body Container */}
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6">
        {/* ==================== MODE 2: LIVE SECURITY WORKBENCH ==================== */}
        {subMode === 'workbench' && <CyberWorkbenchTools locale={locale} />}

        {/* ==================== MODE 3: CAREER PATHS & ETHICAL CHARTER ==================== */}
        {subMode === 'careers' && (
          <div className="space-y-7 text-start">
            {/* Ethical & Legal Safe-Harbor Charter */}
            <Surface className="border-[var(--kj-green)] bg-[var(--kj-soft)] p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--kj-green)] text-[var(--kj-btn-primary-ink)]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div className="min-w-0 space-y-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[var(--kj-ink)]">
                    {pickLoc(locale, {
                      ckb: 'پەیماننامەی ئەخلاقی و یاسایی ئەندازیاری سایبەر لە karejan',
                      kmr: 'پەیماننامەیا ئەخلاقی و یاسایی یا ئەندازیارییا سایبەر',
                      ar: 'الميثاق الأخلاقي والقانوني لهندسة الأمن السيبراني في karejan',
                      en: 'karejan Ethical & Authorized Security Engineering Charter',
                    })}
                  </h2>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--kj-muted-2)]">
                    {pickLoc(locale, {
                      ckb: 'ئامانجی ئەم ئەکادیمیایە پێگەیاندنی نەوەیەکی بەهێزی ئەندازیاری بەرگری، تەلارسازی سیستەمی پارێزراو و پشکنەری ڕێگەپێدراوە. هەموو تەکنیک و تاقیگەکانی ئێرە تەنها بۆ پاراستنی پڕۆژەکانی خۆت، کارکردن لە تیمی ئاسایشی کۆمپانیاکان، یان تاقیکردنەوەی یاسایی لەناو Scopeـی فەرمی نووسراودایە. تاقیکردنەوە لەسەر هەر سیستەمێک بێ مۆڵەتی فەرمی دژی یاسا و ئەخلاقی پیشەییە.',
                      kmr: 'ئارمانجا مە ئاڤاکرنا ئەندازیارێن پاراستنێ و پشکنەرێن یاسایی یە. چ جاران بێ مۆلەتا فەرمی یا نڤیسکی تاقیکرنێ ل سەر سیستەمێن خەلکێ نەکە.',
                      ar: 'صُممت هذه الأكاديمية لتخريج مهندسي دفاع ومختبري اختراق أخلاقيين يعملون حصراً ضمن التفويض القانوني المكتوب ونطاقات الفحص الرسمية.',
                      en: 'Every skill taught here is engineered for defensive architecture, SOC/DFIR protection, and explicitly authorized in-scope security assessments. Never test third-party systems without written permission.',
                    })}
                  </p>
                </div>
              </div>
            </Surface>

            {/* 4 High-Income Career Tracks */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {CYBER_CAREER_TRACKS.map((track) => {
                const trackDone = track.coreLessonIds.filter((id) => completedIds.has(id)).length;
                return (
                  <Surface key={track.id} className="flex flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md bg-[var(--kj-badge-bg)] px-2.5 py-1 font-mono text-[11px] font-extrabold text-[var(--kj-badge-ink)]">
                          {track.code}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[var(--kj-green)]">
                          {trackDone}/{track.coreLessonIds.length} Modules Done
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-lg font-extrabold text-[var(--kj-ink)]">
                        {pickLoc(locale, track.titles)}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] font-semibold text-[var(--kj-green)]" dir="ltr">
                        {track.salaryGlobalHint}
                      </p>
                      <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--kj-muted)]">
                        {pickLoc(locale, track.descriptions)}
                      </p>

                      {/* Clickable Core Lessons for this Career */}
                      <div className="mt-4">
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--kj-muted-2)]">
                          {pickLoc(locale, {
                            ckb: 'وانە سەرەکییەکانی ئەم پیشەیە (کلیک بکە بۆ کردنەوە):',
                            kmr: 'وانەیێن سەرەکی یێن ڤێ پیشەیێ:',
                            ar: 'الدروس الأساسية لهذا المسار الوظيفي:',
                            en: 'Core Modules for This Career (Click to jump):',
                          })}
                        </span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {track.coreLessonIds.map((lid) => {
                            const lObj = CYBER_LESSONS.find((x) => x.id === lid);
                            if (!lObj) return null;
                            const done = completedIds.has(lid);
                            return (
                              <button
                                key={lid}
                                type="button"
                                onClick={() => handleSelectLesson(lid)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                                  done
                                    ? 'border-[var(--kj-green)] bg-[var(--kj-badge-bg)] text-[var(--kj-badge-ink)]'
                                    : 'border-[var(--kj-border)] bg-[var(--kj-paper)] text-[var(--kj-ink)] hover:border-[var(--kj-green)]'
                                }`}
                              >
                                <span className="font-mono">#{String(lObj.order).padStart(2, '0')}</span>
                                {done && <span>✓</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[var(--kj-border)] pt-3.5">
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[var(--kj-muted)]">
                        {pickLoc(locale, {
                          ckb: 'بڕوانامە نێودەوڵەتییە پێشنیارکراوەکان:',
                          kmr: 'بڕوانامەیێن جیهانی:',
                          ar: 'الشهادات العالمية الموصى بها:',
                          en: 'Target Global Certifications:',
                        })}
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5" dir="ltr">
                        {track.certifications.map((cert) => (
                          <span
                            key={cert}
                            className="rounded bg-[var(--kj-soft)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--kj-ink)]"
                          >
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Surface>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== MODE 1: 20 MODULES & INTERACTIVE LABS ==================== */}
        {subMode === 'curriculum' && (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start">
            {/* Left Curriculum Rail */}
            <aside className="min-w-0 rounded-[18px] border border-[var(--kj-border)] bg-[var(--kj-card)] p-4 sm:p-5 text-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[var(--kj-ink)]">
                  {pickLoc(locale, {
                    ckb: 'نەخشەی ٢٠ وانەی سایبەر',
                    kmr: 'نەخشەیا ٢٠ وانەیێن سایبەر',
                    ar: 'فهرس دروس الأمن السيبراني (٢٠)',
                    en: '20-Module Mastery Syllabus',
                  })}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileListOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--kj-border)] bg-[var(--kj-soft)] px-2.5 py-1.5 text-xs font-bold text-[var(--kj-ink)] lg:hidden cursor-pointer"
                >
                  <ListTree className="h-3.5 w-3.5 text-[var(--kj-green)]" />
                  <span>
                    {mobileListOpen
                      ? pickLoc(locale, { ckb: 'شاردنەوە', kmr: 'ڤەشارتن', ar: 'إخفاء', en: 'Hide' })
                      : pickLoc(locale, { ckb: 'لیستی وانەکان', kmr: 'لیستا وانان', ar: 'قائمة الدروس', en: 'Modules' })}
                  </span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileListOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <div className={`${mobileListOpen ? 'mt-4 block' : 'hidden'} lg:mt-4 lg:block space-y-4`}>
                {/* Search Box */}
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--kj-muted)]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={pickLoc(locale, {
                      ckb: 'گەڕان (IDOR, SQLi, JWT, AI, SOC...)',
                      kmr: 'لێگەڕیان د وانەیان دا...',
                      ar: 'ابحث (IDOR, SQLi, JWT, AI...)',
                      en: 'Search (IDOR, SQLi, JWT, AI...)',
                    })}
                    className="w-full rounded-[10px] border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] py-2 ps-9 pe-3 text-xs text-[var(--kj-ink)] placeholder:text-[var(--kj-muted)] focus:border-[var(--kj-green)] focus:outline-none"
                  />
                </div>

                {/* Grouped Lessons by Tier */}
                <div className="max-h-[720px] space-y-5 overflow-y-auto pe-1">
                  {CYBER_TIERS.map((tier) => {
                    const tierItems = filteredLessons.filter((l) => l.tierId === tier.id);
                    if (tierItems.length === 0) return null;
                    return (
                      <div key={tier.id} className="space-y-1.5">
                        <div className="px-1">
                          <span className="block font-mono text-[10px] font-extrabold uppercase tracking-wider text-[var(--kj-green)]">
                            {tier.badge}
                          </span>
                          <p className="text-xs font-extrabold text-[var(--kj-ink)]">
                            {pickLoc(locale, tier.titles)}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          {tierItems.map((item) => {
                            const itemLoc = item.translations[locale] || item.translations.en;
                            const isCurrent = item.id === activeLesson.id;
                            const isDone = completedIds.has(item.id);
                            const isPatched = patchedIds.has(item.id);
                            const isQuizzed = quizPassedIds.has(item.id);

                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelectLesson(item.id)}
                                className={`flex w-full items-start gap-2.5 rounded-[11px] border p-2.5 text-start transition-all cursor-pointer ${
                                  isCurrent
                                    ? 'border-[var(--kj-green)] bg-[var(--kj-badge-bg)] shadow-xs'
                                    : 'border-[var(--kj-border)] bg-[var(--kj-paper)] hover:border-[var(--kj-green)]'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md font-mono text-[11px] font-extrabold ${
                                    isDone
                                      ? 'bg-[var(--kj-green)] text-[var(--kj-btn-primary-ink)]'
                                      : 'bg-[var(--kj-soft)] text-[var(--kj-ink)]'
                                  }`}
                                >
                                  {isDone ? '✓' : String(item.order).padStart(2, '0')}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`text-xs font-bold leading-snug ${
                                      isCurrent ? 'text-[var(--kj-badge-ink)]' : 'text-[var(--kj-ink)]'
                                    }`}
                                  >
                                    {itemLoc.title}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--kj-muted)]">
                                    <span className="font-mono">+{item.xpReward} XP</span>
                                    <span>·</span>
                                    <span>{item.estimatedMinutes}m</span>
                                    {(isPatched || isQuizzed) && !isDone && (
                                      <span className="text-[var(--kj-green)] font-bold">
                                        · {[isPatched ? '🛠️' : '', isQuizzed ? '🎯' : ''].join('')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Right Active Lesson & Interactive Lab Canvas */}
            <div className="min-w-0 space-y-6 text-start">
              {/* Lesson Header Card */}
              <Surface className="p-5 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--kj-badge-bg)] px-3 py-1 font-mono text-[10.5px] font-extrabold text-[var(--kj-badge-ink)]">
                      #{String(activeLesson.order).padStart(2, '0')} · {activeTierMeta.badge}
                    </span>
                    <span className="rounded-full border border-[var(--kj-border-strong)] bg-[var(--kj-soft)] px-3 py-1 text-[11px] font-bold text-[var(--kj-ink)]">
                      {pickLoc(locale, DIFFICULTY_LABELS[activeLesson.difficulty])}
                    </span>
                    <span className="rounded-full border border-[var(--kj-border)] px-3 py-1 font-mono text-[10.5px] font-semibold text-[var(--kj-muted-2)]" dir="ltr">
                      {activeLesson.owaspRef}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-xs text-[var(--kj-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[var(--kj-green)]" />
                      {activeLesson.estimatedMinutes}m
                    </span>
                    <span className="font-extrabold text-[var(--kj-green)]">+{activeLesson.xpReward} XP</span>
                  </div>
                </div>

                <h2 className="mt-4 text-2xl font-extrabold leading-[1.35] tracking-[-0.03em] text-[var(--kj-ink)] sm:text-[32px]">
                  {loc.title}
                </h2>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--kj-muted)]">
                  {loc.subtitle}
                </p>

                {/* SECTION A: 20x Vetted Practical Value & Career ROI Audit */}
                <div className="mt-6 rounded-[16px] border-2 border-[var(--kj-green)]/40 bg-[var(--kj-soft)] p-4 sm:p-6">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--kj-green)]">
                    <Flame className="h-4 w-4 shrink-0" />
                    <span>
                      {pickLoc(locale, {
                        ckb: 'پوختەی ٢٠ جار هەڵسەنگاندن · سوودی ڕاستەقینە و بەهای بازاڕی کار',
                        kmr: 'هەڵسەنگاندنا ٢٠ جاران · مفایێ ڕاستەقینە و بەهایێ بازاڕێ کاری',
                        ar: 'خلاصة ٢٠ مراجعة عملية · الفائدة الحقيقية والقيمة المهنية',
                        en: '20X PRACTICAL VALUE & CAREER ROI AUDIT',
                      })}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base sm:text-lg font-extrabold text-[var(--kj-ink)]">
                    {loc.whyItMatters20x.headline}
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-[12px] border border-[var(--kj-border)] bg-[var(--kj-card)] p-4">
                      <span className="block text-[11px] font-extrabold text-red-600 dark:text-red-400">
                        {pickLoc(locale, {
                          ckb: '⚠️ کاریگەری و زیانی ڕاستەقینە لە جیهاندا:',
                          kmr: '⚠️ مەترسی و زیانا ڕاستەقینە:',
                          ar: '⚠️ الأثر الواقعي ومخاطر الاختراق:',
                          en: '⚠️ Real-World Breach Impact:',
                        })}
                      </span>
                      <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[var(--kj-ink)]">
                        {loc.whyItMatters20x.realWorldImpact}
                      </p>
                    </div>

                    <div className="rounded-[12px] border border-[var(--kj-border)] bg-[var(--kj-card)] p-4">
                      <span className="block text-[11px] font-extrabold text-[var(--kj-green)]">
                        {pickLoc(locale, {
                          ckb: '💼 سوودی پیشەیی، داهات و پاراستنی پڕۆژەکەت:',
                          kmr: '💼 مفایێ پیشەیی و بازاڕێ کاری:',
                          ar: '💼 العائد المهني والمالي المباشر:',
                          en: '💼 Career, Bounty & SaaS Value:',
                        })}
                      </span>
                      <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[var(--kj-ink)]">
                        {loc.whyItMatters20x.careerValue}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    {loc.whyItMatters20x.whoNeedsThis.map((role, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--kj-card)] px-3 py-1 text-[11px] font-bold text-[var(--kj-ink)] border border-[var(--kj-border)]"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[var(--kj-green)]" />
                        <span>{role}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* SECTION B: Deep Engineering Concept */}
                <div className="mt-8">
                  <h3 className="text-lg sm:text-xl font-extrabold text-[var(--kj-ink)]">
                    {pickLoc(locale, {
                      ckb: 'شیکردنەوەی قووڵی ئەندازیاری (Deep Technical Breakdown)',
                      kmr: 'شیکرنا قووڵ یا ئەندازیاری',
                      ar: 'التشريح الهندسي العميق',
                      en: 'Deep Engineering Breakdown',
                    })}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] leading-[1.9] text-[var(--kj-muted-2)] whitespace-pre-line">
                    {loc.deepConcept}
                  </p>
                </div>

                {/* SECTION C: Attacker Lens vs. Defense-in-Depth Blueprint + SOC Rule */}
                <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-[14px] border border-red-500/30 bg-red-500/[0.06] p-4 sm:p-5">
                    <h4 className="flex items-center gap-2 text-sm font-extrabold text-red-600 dark:text-red-300">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>
                        {pickLoc(locale, {
                          ckb: 'چۆن کەلێنەکە ڕوودەدات (Attack Anatomy)',
                          kmr: 'چاوا هێرش چێدبیت (Attack Anatomy)',
                          ar: 'تشريح آلية الهجوم (Attack Anatomy)',
                          en: 'How the Flaw Is Exploited (Attack Anatomy)',
                        })}
                      </span>
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs sm:text-[13px] leading-relaxed text-[var(--kj-ink)]">
                      {loc.attackAnatomy.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-0.5 font-mono font-bold text-red-500">{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-[14px] border border-[var(--kj-border-strong)] bg-[var(--kj-badge-bg)]/55 p-4 sm:p-5">
                    <h4 className="flex items-center gap-2 text-sm font-extrabold text-[var(--kj-badge-ink)]">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>
                        {pickLoc(locale, {
                          ckb: 'نەخشەی بەرگری پۆڵایین (Defense-in-Depth)',
                          kmr: 'نەخشەیا بەرگرییا پۆڵایین (Defense Blueprint)',
                          ar: 'مخطط التحصين الجذري (Defense Blueprint)',
                          en: 'Defense-in-Depth Engineering Blueprint',
                        })}
                      </span>
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs sm:text-[13px] leading-relaxed text-[var(--kj-ink)]">
                      {loc.defenseBlueprint.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--kj-green)]" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* SOC / SIEM Detection Signature */}
                <div className="kj-callout mt-5 rounded-[12px] p-4">
                  <div className="flex items-start gap-2.5">
                    <Eye className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kj-green)]" />
                    <div className="min-w-0 text-xs sm:text-[13px] leading-relaxed">
                      <strong className="block font-extrabold text-[var(--kj-ink)]">
                        {pickLoc(locale, {
                          ckb: 'ڕاداری چاودێری SOC / SIEM (چۆن لە لۆگدا دەیدۆزیتەوە):',
                          kmr: 'نیشانا دیتنێ د SOC / SIEM دا:',
                          ar: 'قاعدة الرصد والإنذار في SOC / SIEM:',
                          en: 'Blue Team SOC / SIEM Detection Signal:',
                        })}
                      </strong>
                      <span className="text-[var(--kj-muted-2)]">{loc.socDetectionRule}</span>
                    </div>
                  </div>
                </div>
              </Surface>

              {/* SECTION D: Side-by-Side Vulnerable vs. Hardened Production Code */}
              <Surface className="p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-[var(--kj-ink)]">
                    <Code2 className="h-5 w-5 text-[var(--kj-green)]" />
                    <span>
                      {pickLoc(locale, {
                        ckb: 'بەراوردی کۆدی لاواز بەرامبەر کۆدی قایمکراوی پڕۆدەکشن',
                        kmr: 'بەراوردکرنا کۆدێ لاواز هەمبەری کۆدێ قایمکری',
                        ar: 'مقارنة الكود الضعيف مقابل الكود الإنتاجي المحصّن',
                        en: 'Vulnerable Code vs. Hardened Production Implementation',
                      })}
                    </span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {/* Vulnerable Pane */}
                  <div className="min-w-0 max-w-full overflow-hidden rounded-[14px] border border-red-500/40 bg-[var(--kj-code-bg)] text-[var(--kj-code-ink)]">
                    <div className="flex items-center justify-between border-b border-red-500/30 bg-red-950/40 px-3.5 py-2 text-[11px]">
                      <span className="font-mono font-bold text-red-300">❌ VULNERABLE ({activeLesson.codeLanguage})</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyCode('vuln', activeLesson.vulnerableCode)}
                        className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer"
                      >
                        {copiedPane === 'vuln' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedPane === 'vuln' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre dir="ltr" className="max-w-full overflow-x-auto p-4 font-mono text-xs leading-[1.75]">
                      <code>{activeLesson.vulnerableCode}</code>
                    </pre>
                  </div>

                  {/* Hardened Pane */}
                  <div className="min-w-0 max-w-full overflow-hidden rounded-[14px] border border-[var(--kj-emerald)]/50 bg-[var(--kj-code-bg)] text-[var(--kj-code-ink)]">
                    <div className="flex items-center justify-between border-b border-[var(--kj-code-border)] bg-[var(--kj-code-bar)] px-3.5 py-2 text-[11px]">
                      <span className="font-mono font-bold text-[var(--kj-code-kw)]">
                        ✅ HARDENED PRODUCTION ({activeLesson.codeLanguage})
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyCode('sec', activeLesson.secureCode)}
                        className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer"
                      >
                        {copiedPane === 'sec' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedPane === 'sec' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre dir="ltr" className="max-w-full overflow-x-auto p-4 font-mono text-xs leading-[1.75]">
                      <code>{activeLesson.secureCode}</code>
                    </pre>
                  </div>
                </div>
              </Surface>

              {/* SECTION E: Interactive Safe Sandbox Threat & Defense Simulator */}
              <Surface className="p-5 sm:p-7 space-y-4">
                <div className="flex items-center gap-2">
                  <Terminal className="h-5 w-5 text-[var(--kj-green)]" />
                  <h3 className="text-base sm:text-lg font-extrabold text-[var(--kj-ink)]">
                    {pickLoc(locale, activeLesson.sandboxLab.title)}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-[var(--kj-muted-2)]">
                  {pickLoc(locale, activeLesson.sandboxLab.scenario)}
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {activeLesson.sandboxLab.options.map((opt, idx) => {
                    const selected = activeSandboxOption?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedSandboxId(opt.id)}
                        className={`flex flex-col gap-1.5 rounded-[12px] border p-3.5 text-start transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--kj-green)] bg-[var(--kj-soft)] shadow-xs'
                            : 'border-[var(--kj-border)] bg-[var(--kj-paper)] hover:border-[var(--kj-green)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs sm:text-[13px] font-extrabold text-[var(--kj-ink)]">
                            {idx + 1}. {pickLoc(locale, opt.label)}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                              opt.outcome === 'compromised'
                                ? 'bg-red-500/15 text-red-600 dark:text-red-300'
                                : opt.outcome === 'warning'
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-[var(--kj-badge-bg)] text-[var(--kj-badge-ink)]'
                            }`}
                          >
                            {opt.outcome === 'compromised'
                              ? 'VULNERABLE'
                              : opt.outcome === 'warning'
                                ? 'WEAK / PARTIAL'
                                : 'HARDENED'}
                          </span>
                        </div>
                        <code
                          dir="ltr"
                          className="block max-w-full overflow-x-auto rounded bg-black/10 dark:bg-black/30 px-2.5 py-1.5 font-mono text-[11px] text-[var(--kj-muted-2)]"
                        >
                          {opt.inputPreview}
                        </code>
                      </button>
                    );
                  })}
                </div>

                {activeSandboxOption && (
                  <div
                    className={`rounded-[14px] border p-4 sm:p-5 ${
                      activeSandboxOption.outcome === 'compromised'
                        ? 'border-red-500/45 bg-red-500/10'
                        : activeSandboxOption.outcome === 'warning'
                          ? 'border-amber-500/45 bg-amber-500/10'
                          : 'border-[var(--kj-green)] bg-[var(--kj-badge-bg)]/65'
                    }`}
                  >
                    <p
                      dir="ltr"
                      className="rounded-lg bg-[var(--kj-code-bg)] px-3.5 py-2.5 font-mono text-xs font-bold text-[var(--kj-code-kw)] overflow-x-auto"
                    >
                      $ {activeSandboxOption.systemResponse}
                    </p>
                    <p className="mt-3 text-xs sm:text-[13.5px] leading-relaxed text-[var(--kj-ink)]">
                      {pickLoc(locale, activeSandboxOption.analysis)}
                    </p>
                  </div>
                )}
              </Surface>

              {/* SECTION F: Interactive "Patch the Vulnerability" Challenge */}
              <Surface className="p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-[var(--kj-ink)]">
                    <Lock className="h-5 w-5 text-[var(--kj-green)]" />
                    <span>
                      {pickLoc(locale, {
                        ckb: 'چاڵنجی پینەکردنی کەلێن (Fix-the-Code Challenge)',
                        kmr: 'چالێنجا پینەکرنا کۆدی (Fix-the-Code)',
                        ar: 'تحدي إصلاح الثغرة البرمجية (Fix-the-Code)',
                        en: 'Security Patch Engineering Challenge',
                      })}
                    </span>
                  </h3>
                  {patchedIds.has(activeLesson.id) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--kj-badge-bg)] px-3 py-1 text-xs font-extrabold text-[var(--kj-badge-ink)]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {pickLoc(locale, { ckb: 'پینەکرا ✓', kmr: 'پینەکری ✓', ar: 'تم الإصلاح ✓', en: 'Patch Verified ✓' })}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm font-semibold text-[var(--kj-ink)]">
                  {pickLoc(locale, activeLesson.patchChallenge.prompt)}
                </p>

                <div className="rounded-[12px] border border-red-500/35 bg-[var(--kj-code-bg)] p-3.5">
                  <span className="block font-mono text-[10px] font-bold uppercase text-red-300">
                    TARGET VULNERABLE SNIPPET
                  </span>
                  <pre dir="ltr" className="mt-1.5 max-w-full overflow-x-auto font-mono text-xs text-[var(--kj-code-ink)]">
                    <code>{activeLesson.patchChallenge.vulnerableSnippet}</code>
                  </pre>
                </div>

                <div className="space-y-2.5">
                  {activeLesson.patchChallenge.choices.map((choice, idx) => {
                    const isPicked = selectedPatchId === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleSelectPatch(choice.id, choice.isCorrect)}
                        className={`w-full rounded-[12px] border p-3.5 text-start transition-all cursor-pointer ${
                          isPicked
                            ? choice.isCorrect
                              ? 'border-[var(--kj-green)] bg-[var(--kj-badge-bg)]'
                              : 'border-red-500 bg-red-500/10'
                            : 'border-[var(--kj-border)] bg-[var(--kj-paper)] hover:border-[var(--kj-green)]'
                        }`}
                      >
                        <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[var(--kj-muted)]">
                          <span>Option #{idx + 1}</span>
                          {isPicked &&
                            (choice.isCorrect ? (
                              <span className="inline-flex items-center gap-1 text-[var(--kj-green)]">
                                <CheckCircle2 className="h-3.5 w-3.5" /> SECURE PATCH
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-red-500">
                                <XCircle className="h-3.5 w-3.5" /> BYPASSABLE
                              </span>
                            ))}
                        </div>
                        <pre dir="ltr" className="max-w-full overflow-x-auto font-mono text-xs text-[var(--kj-ink)] whitespace-pre-wrap">
                          <code>{choice.code}</code>
                        </pre>
                      </button>
                    );
                  })}
                </div>

                {activePatchChoice && (
                  <div
                    className={`rounded-[12px] border p-4 text-xs sm:text-[13px] leading-relaxed ${
                      activePatchChoice.isCorrect
                        ? 'border-[var(--kj-green)] bg-[var(--kj-badge-bg)] text-[var(--kj-ink)]'
                        : 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-200'
                    }`}
                  >
                    {pickLoc(locale, activePatchChoice.feedback)}
                  </div>
                )}
              </Surface>

              {/* SECTION G: Mastery Verification Quiz */}
              <Surface className="p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-[var(--kj-ink)]">
                    {pickLoc(locale, {
                      ckb: 'پشکنینی تێگەیشتن (Mastery Verification Quiz)',
                      kmr: 'تاقیکرنا تێگەهشتنێ (Mastery Quiz)',
                      ar: 'اختبار التحقق من الإتقان (Mastery Quiz)',
                      en: 'Architectural Mastery Quiz',
                    })}
                  </h3>
                  {quizPassedIds.has(activeLesson.id) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--kj-badge-bg)] px-3 py-1 text-xs font-extrabold text-[var(--kj-badge-ink)]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {pickLoc(locale, { ckb: 'سەرکەوتوو ✓', kmr: 'سەرکەفتی ✓', ar: 'مجتاز ✓', en: 'Passed ✓' })}
                    </span>
                  )}
                </div>

                <p className="text-sm font-bold leading-relaxed text-[var(--kj-ink)]">
                  {pickLoc(locale, activeLesson.quiz.question)}
                </p>

                <div className="space-y-2">
                  {activeLesson.quiz.options.map((opt, idx) => {
                    const chosen = selectedQuizIndex === idx;
                    const isRight = idx === activeLesson.quiz.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectQuiz(idx)}
                        className={`flex w-full items-center justify-between gap-3 rounded-[11px] border px-4 py-3 text-start text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                          chosen
                            ? isRight
                              ? 'border-[var(--kj-green)] bg-[var(--kj-badge-bg)] text-[var(--kj-badge-ink)] font-bold'
                              : 'border-red-500 bg-red-500/10 text-red-600 dark:text-red-300'
                            : 'border-[var(--kj-border)] bg-[var(--kj-paper)] text-[var(--kj-ink)] hover:border-[var(--kj-green)]'
                        }`}
                      >
                        <span>{pickLoc(locale, opt)}</span>
                        {chosen &&
                          (isRight ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--kj-green)]" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                          ))}
                      </button>
                    );
                  })}
                </div>

                {selectedQuizIndex !== null && (
                  <div className="rounded-[12px] border border-[var(--kj-border-strong)] bg-[var(--kj-soft)] p-4 text-xs sm:text-[13px] leading-relaxed text-[var(--kj-ink)]">
                    {pickLoc(locale, activeLesson.quiz.explanation)}
                  </div>
                )}
              </Surface>

              {/* SECTION H: Common Mistakes, Executive Takeaway & Next/Prev Controls */}
              <Surface className="p-5 sm:p-7 space-y-5">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-extrabold text-[var(--kj-ink)]">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span>
                      {pickLoc(locale, {
                        ckb: 'هەڵە باوەکانی گەشەپێدەران کە دەبێت لێیان دوور بکەویتەوە:',
                        kmr: 'شاشیێن بەربەلاڤ یێن گەشەپێدەران:',
                        ar: 'أخطاء شائعة يجب تجنبها تماماً:',
                        en: 'Common Engineering Pitfalls to Avoid:',
                      })}
                    </span>
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 ps-5 text-xs sm:text-[13px] leading-relaxed text-[var(--kj-muted-2)]">
                    {loc.commonMistakes.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[14px] bg-[var(--kj-soft)] p-4 border border-[var(--kj-border-strong)]">
                  <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-[var(--kj-green)]">
                    {pickLoc(locale, {
                      ckb: 'یاسای زێڕینی کۆتایی وانەکە:',
                      kmr: 'یاسایا زێڕین یا وانەیێ:',
                      ar: 'القاعدة الذهبية للدرس:',
                      en: 'Executive Golden Rule:',
                    })}
                  </span>
                  <p className="mt-1 text-xs sm:text-sm font-bold leading-relaxed text-[var(--kj-ink)]">
                    {loc.executiveTakeaway}
                  </p>
                </div>

                {/* Footer Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--kj-border)] pt-5">
                  <Button
                    variant={completedIds.has(activeLesson.id) ? 'secondary' : 'primary'}
                    size="md"
                    onClick={handleToggleComplete}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {completedIds.has(activeLesson.id)
                        ? pickLoc(locale, { ckb: 'تەواوکراوە ✓', kmr: 'تەمامبوویە ✓', ar: 'مكتمل ✓', en: 'Completed ✓' })
                        : pickLoc(locale, {
                            ckb: `نیشانکردن وەک تەواوکراو (+${activeLesson.xpReward} XP)`,
                            kmr: `تەمامکرنا وانەیێ (+${activeLesson.xpReward} XP)`,
                            ar: `تحديد كمكتمل (+${activeLesson.xpReward} XP)`,
                            en: `Mark Module Complete (+${activeLesson.xpReward} XP)`,
                          })}
                    </span>
                  </Button>

                  <div className="flex flex-wrap items-center gap-2">
                    {prevLesson && (
                      <Button variant="secondary" size="md" onClick={() => handleSelectLesson(prevLesson.id)}>
                        {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                        <span>
                          {pickLoc(locale, { ckb: 'وانەی پێشوو', kmr: 'وانەیا بەرێ', ar: 'الدرس السابق', en: 'Previous' })}
                        </span>
                      </Button>
                    )}
                    {nextLesson && (
                      <Button variant="primary" size="md" onClick={() => handleSelectLesson(nextLesson.id)}>
                        <span>
                          {pickLoc(locale, { ckb: 'وانەی داهاتوو', kmr: 'وانەیا بهێت', ar: 'الدرس التالي', en: 'Next Module' })}
                        </span>
                        {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </Button>
                    )}
                  </div>
                </div>
              </Surface>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
