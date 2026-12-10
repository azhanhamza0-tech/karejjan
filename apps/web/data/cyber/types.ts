import type { Locale } from '../../types/domain';

export type CyberTierId = 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4' | 'tier-5';

export type CyberDomainTag =
  | 'foundations'
  | 'web-owasp'
  | 'api-auth'
  | 'business-logic'
  | 'cloud-devsecops'
  | 'soc-dfir'
  | 'ai-security'
  | 'architecture';

export interface CyberSandboxOption {
  id: string;
  /** Safe simulated request, payload, config, or architectural action */
  inputPreview: string;
  label: Record<Locale, string>;
  outcome: 'compromised' | 'blocked' | 'warning';
  systemResponse: string;
  analysis: Record<Locale, string>;
}

export interface CyberPatchOption {
  id: string;
  code: string;
  isCorrect: boolean;
  feedback: Record<Locale, string>;
}

export interface CyberQuizQuestion {
  id: string;
  question: Record<Locale, string>;
  options: Record<Locale, string>[];
  correctIndex: number;
  explanation: Record<Locale, string>;
}

export interface CyberLessonLocalized {
  title: string;
  subtitle: string;
  /** Result of thinking 20x: concrete career, financial, and engineering ROI */
  whyItMatters20x: {
    headline: string;
    realWorldImpact: string;
    careerValue: string;
    whoNeedsThis: string[];
  };
  deepConcept: string;
  attackAnatomy: string[];
  defenseBlueprint: string[];
  socDetectionRule: string;
  commonMistakes: string[];
  executiveTakeaway: string;
}

export interface CyberLesson {
  id: string;
  order: number;
  tierId: CyberTierId;
  domain: CyberDomainTag;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimatedMinutes: number;
  xpReward: number;
  owaspRef: string;
  /** Future monetization metadata (currently accessible for full learning, ready for Pro tiering) */
  recommendedTier: 'free' | 'pro';
  codeLanguage: string;
  vulnerableCode: string;
  secureCode: string;
  sandboxLab: {
    title: Record<Locale, string>;
    scenario: Record<Locale, string>;
    options: CyberSandboxOption[];
  };
  patchChallenge: {
    prompt: Record<Locale, string>;
    vulnerableSnippet: string;
    choices: CyberPatchOption[];
  };
  quiz: CyberQuizQuestion;
  translations: Record<Locale, CyberLessonLocalized>;
}

export interface CyberTierMeta {
  id: CyberTierId;
  levelNumber: number;
  badge: string;
  xpRequiredHint: string;
  titles: Record<Locale, string>;
  subtitles: Record<Locale, string>;
  outcomes: Record<Locale, string>;
}

export interface CyberCareerTrack {
  id: string;
  code: string;
  titles: Record<Locale, string>;
  salaryGlobalHint: string;
  coreLessonIds: string[];
  certifications: string[];
  descriptions: Record<Locale, string>;
}
