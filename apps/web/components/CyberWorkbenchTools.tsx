import React, { useMemo, useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  ShieldAlert,
  FileCode2,
  Gauge,
  Copy,
  Check,
  Lock,
  AlertTriangle,
} from 'lucide-react';
import { pickLoc } from '../i18n/translations';
import type { Locale } from '../types/domain';
import { Surface } from './ui/Primitives';

type WorkbenchTab = 'entropy' | 'jwt' | 'headers' | 'cvss';

function base64UrlEncodeJson(obj: Record<string, unknown>): string {
  const json = JSON.stringify(obj);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecodeToJson(segment: string): Record<string, unknown> | null {
  try {
    const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const raw = decodeURIComponent(escape(atob(padded + '='.repeat(padLen))));
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const SAMPLE_JWTS = {
  algNone: `${base64UrlEncodeJson({ alg: 'none', typ: 'JWT' })}.${base64UrlEncodeJson({
    sub: 'user_104',
    role: 'super_admin',
    note: 'Forged unsigned token',
  })}.`,
  piiLeak: `${base64UrlEncodeJson({ alg: 'HS256', typ: 'JWT' })}.${base64UrlEncodeJson({
    sub: 'user_502',
    role: 'user',
    phone: '+9647501234567',
    nationalId: '199804129911',
    exp: 4102444800,
  })}.dummysignature991122`,
  hardened: `${base64UrlEncodeJson({ alg: 'EdDSA', typ: 'JWT', kid: 'k-2026-04' })}.${base64UrlEncodeJson({
    sub: 'uid_8f92a1',
    iss: 'https://auth.karejan.com',
    aud: 'karejan-core-api',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 900,
  })}.Ed25519VerifiedSignatureBytesExample987654321`,
};

function formatDuration(seconds: number, locale: Locale): string {
  if (seconds < 0.001) {
    return pickLoc(locale, {
      ckb: 'دەستبەجێ (< ١ میلیچرکە)',
      kmr: 'دەستبەجێ (< ١ میلیچرکە)',
      ar: 'فوراً (< ١ ملي ثانية)',
      en: 'Instant (< 1 ms)',
    });
  }
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} min`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hr`;
  if (seconds < 31536000) return `${(seconds / 86400).toFixed(1)} days`;
  const years = seconds / 31536000;
  if (years > 1e9) {
    return pickLoc(locale, {
      ckb: 'ملیارەها ساڵ (نەشکێنراو)',
      kmr: 'ملیاران ساڵ (نەشکێنراو)',
      ar: 'مليارات السنين (عملياً مستحيل)',
      en: 'Billions of years (Computationally infeasible)',
    });
  }
  return `${Math.round(years).toLocaleString()} yrs`;
}

export const CyberWorkbenchTools: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [activeTool, setActiveTool] = useState<WorkbenchTab>('entropy');

  // Tool 1: Entropy & Argon2id
  const [pwSample, setPwSample] = useState('Kurdistan@2026');

  // Tool 2: JWT Inspector
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWTS.piiLeak);

  // Tool 3: Security Headers & CSP Builder
  const [hdrHsts, setHdrHsts] = useState(true);
  const [hdrCspNonce, setHdrCspNonce] = useState(true);
  const [hdrNosniff, setHdrNosniff] = useState(true);
  const [hdrFrameDeny, setHdrFrameDeny] = useState(true);
  const [hdrReferrer, setHdrReferrer] = useState(true);
  const [hdrPermissions, setHdrPermissions] = useState(true);
  const [copiedHeaders, setCopiedHeaders] = useState(false);

  // Tool 4: CVSS Severity Estimator
  const [av, setAv] = useState<'N' | 'A' | 'L'>('N');
  const [ac, setAc] = useState<'L' | 'H'>('L');
  const [pr, setPr] = useState<'N' | 'L' | 'H'>('L');
  const [ui, setUi] = useState<'N' | 'R'>('N');
  const [scopeChanged, setScopeChanged] = useState(false);
  const [confImpact, setConfImpact] = useState<'N' | 'L' | 'H'>('H');
  const [integImpact, setIntegImpact] = useState<'N' | 'L' | 'H'>('H');
  const [availImpact, setAvailImpact] = useState<'N' | 'L' | 'H'>('N');

  const entropyStats = useMemo(() => {
    const val = pwSample;
    if (!val) {
      return { pool: 0, bits: 0, md5Time: 0, argonTime: 0, warnings: [] as string[] };
    }
    let pool = 0;
    if (/[a-z]/.test(val)) pool += 26;
    if (/[A-Z]/.test(val)) pool += 26;
    if (/[0-9]/.test(val)) pool += 10;
    if (/[^a-zA-Z0-9\s]/.test(val)) pool += 32;
    if (/\s/.test(val)) pool += 1;
    if (pool === 0) pool = 26;

    const uniqueRatio = new Set(val.split('')).size / Math.max(1, val.length);
    const rawBits = val.length * Math.log2(pool);
    const effectiveBits = Math.max(1, Math.round(rawBits * (0.65 + 0.35 * uniqueRatio)));

    const combinations = Math.pow(2, Math.min(effectiveBits, 100));
    // 80 Billion MD5/s on 4x GPU rig vs ~400 Argon2id(64MB)/s on same rig!
    const md5Seconds = (combinations * 0.5) / 80_000_000_000;
    const argonSeconds = (combinations * 0.5) / 400;

    const warnings: string[] = [];
    if (val.length < 12) {
      warnings.push(
        pickLoc(locale, {
          ckb: 'درێژییەکەی لە ١٢ پیت کەمترە؛ لانیکەم ١٤–١٦ پیت یان Passphrase بەکاربهێنە.',
          kmr: 'درێژی ژ ١٢ پیتان کێمترە؛ لایێ کێم ١٤ پیتان بکاربینە.',
          ar: 'الطول أقل من ١٢ حرفاً؛ يُنصح بـ ١٤ حرفاً أو عبارة مرور طويلة.',
          en: 'Length is under 12 characters; prefer 14+ char passphrases.',
        })
      );
    }
    if (/202[0-9]|199[0-9]|1234|qwerty|admin|password/i.test(val)) {
      warnings.push(
        pickLoc(locale, {
          ckb: 'ساڵ یان وشەیەکی باوی فەرهەنگی تێدایە کە ئامرازەکانی وەک Hashcat بە یاسای Rule-Based یەکەم جار تاقی دەکەنەوە!',
          kmr: 'ساڵ یان پەیڤەکا بەربەلاڤ تێدایە کو د فەرهەنگێن Hashcat دا زوی دهێتە تاقیکرن!',
          ar: 'تحتوي على سنة أو نمط شائع تختبره قواميس Hashcat في الثواني الأولى!',
          en: 'Contains predictable years or dictionary patterns targeted first by Hashcat rule-sets!',
        })
      );
    }

    return { pool, bits: effectiveBits, md5Time: md5Seconds, argonTime: argonSeconds, warnings };
  }, [pwSample, locale]);

  const jwtAudit = useMemo(() => {
    const parts = jwtInput.trim().split('.');
    if (parts.length < 2 || parts.length > 3) {
      return { validFormat: false, header: null, payload: null, findings: [] as { level: 'crit' | 'warn' | 'ok'; text: string }[] };
    }
    const header = base64UrlDecodeToJson(parts[0]);
    const payload = base64UrlDecodeToJson(parts[1]);
    const sig = parts[2] || '';
    const findings: { level: 'crit' | 'warn' | 'ok'; text: string }[] = [];

    if (!header || !payload) {
      return { validFormat: false, header, payload, findings };
    }

    const alg = String(header.alg || '').toLowerCase();
    if (alg === 'none' || !sig) {
      findings.push({
        level: 'crit',
        text: pickLoc(locale, {
          ckb: 'مەترسی کوشندە: توکنەکە بێ واژۆیە (`alg: none`)! هەر کەس دەتوانێت خۆی بکاتە `super_admin`.',
          kmr: 'مەترسییا کوشندە: توکن بێ واژۆیە (`alg: none`)!',
          ar: 'خطر حرج: التوكن غير موقّع (`alg: none`) ويمكن تزويره بالكامل!',
          en: 'CRITICAL: Unsigned token (`alg: none` or empty signature) — trivial privilege forgery!',
        }),
      });
    } else if (alg === 'hs256') {
      findings.push({
        level: 'warn',
        text: pickLoc(locale, {
          ckb: 'ئاگاداری: ئەلگۆریتمی هاوتای `HS256` بەکارهاتووە؛ ئەگەر کلیلەکە کەمتر بێت لە ٣٢ بایتی هەڕەمەکی، بە ئۆفلاین بە Hashcat دەشکێت. وا باشترە `EdDSA` / `ES256` بێت.',
          kmr: 'ئاگەهداری: `HS256` ب کلیلا لاواز ب ئۆفلاین دشکێت؛ `EdDSA` باشترە.',
          ar: 'تنبيه: خوارزمية `HS256` تتطلب سراً عشوائياً بطول 256-bit وإلا كُسرت محلياً؛ يُفضل `EdDSA`.',
          en: 'WARNING: Symmetric `HS256` can be brute-forced offline if secret entropy < 256 bits; prefer `EdDSA`/`ES256`.',
        }),
      });
    } else if (alg === 'eddsa' || alg === 'es256' || alg === 'rs256') {
      findings.push({
        level: 'ok',
        text: pickLoc(locale, {
          ckb: `ئەلگۆریتمی ناهاوتای بەهێز (${String(header.alg)}) بەکارهاتووە — دڵنیابە لە چەسپاندنی لەناو کۆدی سێرڤەر.`,
          kmr: `ئەلگۆریتما بهێز (${String(header.alg)}) یا چالاکە.`,
          ar: `خوارزمية غير متماثلة قوية (${String(header.alg)}) مستخدمة.`,
          en: `Strong asymmetric algorithm (${String(header.alg)}) detected — ensure server pins it explicitly.`,
        }),
      });
    }

    const pKeys = Object.keys(payload).join(' ').toLowerCase();
    if (/password|secret|nationalid|ssn|phone|iban|card/.test(pKeys)) {
      findings.push({
        level: 'crit',
        text: pickLoc(locale, {
          ckb: 'دزەپێکردنی زانیاری کەسی (PII Leak): ناوەڕۆکی JWT شفرەکراو نییە (تەنها Base64ـە)! هەرگیز ژمارەی مۆبایل، ناسنامە یان نهێنی تێدا دامەنێ.',
          kmr: 'دزەکرنا PII: ناڤەڕۆکا JWT شفرەکری نینە! زانیاریێن کەسی تێدا دانەنێ.',
          ar: 'تسريب بيانات حساسة (PII): حمولة JWT غير مشفرة ويمكن لأي طرف قراءتها!',
          en: 'CRITICAL PII LEAK: Sensitive personal fields found inside unencrypted Base64 JWT payload!',
        }),
      });
    }

    const exp = typeof payload.exp === 'number' ? payload.exp : null;
    const iat = typeof payload.iat === 'number' ? payload.iat : Math.floor(Date.now() / 1000);
    if (!exp) {
      findings.push({
        level: 'crit',
        text: pickLoc(locale, {
          ckb: 'کێشەی هەمیشەیی: توکنەکە کاتی بەسەرچوون (`exp`)ـی نییە و بۆ هەتاهەتایە کار دەکات!',
          kmr: 'توکن بێ دەمێ بسەرچوونێ (`exp`) یە!',
          ar: 'خطر: التوكن يفتقر لمطالبة الانتهاء (`exp`) ولا تنتهي صلاحيته أبداً!',
          en: 'CRITICAL: Missing `exp` expiration claim — stolen token remains valid forever!',
        }),
      });
    } else if (exp - iat > 86400) {
      findings.push({
        level: 'warn',
        text: pickLoc(locale, {
          ckb: 'ماوەی بەسەرچوون زۆر درێژە (> ٢٤ کاتژمێر)؛ Access Token کورت بکەرەوە بۆ ١٠–١٥ خولەک لەگەڵ Refresh Rotation.',
          kmr: 'دەمێ Access Token زۆر درێژە؛ کورت بکە بۆ ١٥ خولەکان.',
          ar: 'عمر التوكن طويل جداً؛ يُنصح بقصر رمز الوصول على ١٠-١٥ دقيقة مع تدوير رمز التحديث.',
          en: 'Long TTL (> 24h) detected; shorten access tokens to 10–15m paired with rotated HttpOnly refresh tokens.',
        }),
      });
    } else {
      findings.push({
        level: 'ok',
        text: pickLoc(locale, {
          ckb: 'تەمەنی کورتخایەنی ستاندارد (`exp`) دیاریکراوە.',
          kmr: 'دەمێ بسەرچوونێ یێ کورت و دروستە.',
          ar: 'فترة الصلاحية (`exp`) قصيرة وآمنة.',
          en: 'Short-lived `exp` window verified.',
        }),
      });
    }

    if (!payload.aud || !payload.iss) {
      findings.push({
        level: 'warn',
        text: pickLoc(locale, {
          ckb: 'کەمی `iss` یان `aud`: ئەگەر چەند خزمەتگوزارییەکت هەبێت، توکنی خزمەتگوزاری A دەکرێت لەسەر خزمەتگوزاری B بەکاربهێنرێتەوە!',
          kmr: '`iss` یان `aud` نینن؛ دڤێت بۆ ڕێگری ل Cross-Service Replay بهێنە زێدەکرن.',
          ar: 'غياب `iss` أو `aud` يعرّض النظام لإعادة استخدام التوكن عبر خدمات مختلفة.',
          en: 'Missing `iss` or `aud` claims — vulnerable to cross-service token replay.',
        }),
      });
    } else {
      findings.push({
        level: 'ok',
        text: pickLoc(locale, {
          ckb: 'کێڵگەکانی `iss` و `aud` ئامادەن بۆ ڕێگری لە Cross-Service Replay.',
          kmr: '`iss` و `aud` ب دروستی هاتینە دیارکرن.',
          ar: 'مطالبات `iss` و `aud` محددة بوضوح.',
          en: '`iss` and `aud` scope claims present.',
        }),
      });
    }

    return { validFormat: true, header, payload, findings };
  }, [jwtInput, locale]);

  const headerEval = useMemo(() => {
    let score = 0;
    const lines: string[] = [];
    if (hdrHsts) {
      score += 22;
      lines.push("Strict-Transport-Security: max-age=63072000; includeSubDomains; preload");
    }
    if (hdrCspNonce) {
      score += 32;
      lines.push("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{SERVER_NONCE}'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
    }
    if (hdrNosniff) {
      score += 14;
      lines.push('X-Content-Type-Options: nosniff');
    }
    if (hdrFrameDeny) {
      score += 12;
      lines.push('X-Frame-Options: DENY');
    }
    if (hdrReferrer) {
      score += 10;
      lines.push('Referrer-Policy: strict-origin-when-cross-origin');
    }
    if (hdrPermissions) {
      score += 10;
      lines.push('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()');
    }

    const grade =
      score >= 95 ? 'A+' : score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 45 ? 'C' : score >= 25 ? 'D' : 'F';
    return { score, grade, snippet: lines.join('\n') || '# ⚠️ ZERO SECURITY HEADERS ENABLED' };
  }, [hdrHsts, hdrCspNonce, hdrNosniff, hdrFrameDeny, hdrReferrer, hdrPermissions]);

  const cvssResult = useMemo(() => {
    // Standard CVSS v3.1 base equation for educational triage accuracy
    const avW = av === 'N' ? 0.85 : av === 'A' ? 0.62 : 0.55;
    const acW = ac === 'L' ? 0.77 : 0.44;
    const prW =
      pr === 'N' ? 0.85 : pr === 'L' ? (scopeChanged ? 0.68 : 0.62) : scopeChanged ? 0.5 : 0.27;
    const uiW = ui === 'N' ? 0.85 : 0.62;
    const cW = confImpact === 'H' ? 0.56 : confImpact === 'L' ? 0.22 : 0;
    const iW = integImpact === 'H' ? 0.56 : integImpact === 'L' ? 0.22 : 0;
    const aW = availImpact === 'H' ? 0.56 : availImpact === 'L' ? 0.22 : 0;

    const iss = 1 - (1 - cW) * (1 - iW) * (1 - aW);
    if (iss <= 0) return { score: 0, severity: 'NONE', sla: 'Informational' };

    const impact = scopeChanged
      ? 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15)
      : 6.42 * iss;
    const exploitability = 8.22 * avW * acW * prW * uiW;
    const raw = scopeChanged
      ? Math.min(1.08 * (impact + exploitability), 10)
      : Math.min(impact + exploitability, 10);
    const score = Math.ceil(raw * 10) / 10;

    const severity =
      score >= 9.0 ? 'CRITICAL' : score >= 7.0 ? 'HIGH' : score >= 4.0 ? 'MEDIUM' : 'LOW';
    const sla =
      score >= 9.0
        ? pickLoc(locale, { ckb: 'چاککردنی دەستبەجێ (< ٢٤ کاتژمێر)', kmr: 'دەستبەجێ (< ٢٤ دەمژمێر)', ar: 'إصلاح فوري (< ٢٤ ساعة)', en: 'Emergency Hotfix (< 24 Hours)' })
        : score >= 7.0
          ? pickLoc(locale, { ckb: 'ئەولەویەتی بەرز (٣–٧ ڕۆژ)', kmr: 'گرنگ (٣–٧ ڕۆژ)', ar: 'أولوية قصوى (٣–٧ أيام)', en: 'High Priority (3–7 Days)' })
          : score >= 4.0
            ? pickLoc(locale, { ckb: 'پلانی Sprint (١٤–٣٠ ڕۆژ)', kmr: 'ناڤنجی (١٤–٣٠ ڕۆژ)', ar: 'خلال السبرنت (١٤–٣٠ يوماً)', en: 'Scheduled Sprint (14–30 Days)' })
            : pickLoc(locale, { ckb: 'باشترکردنی گشتی', kmr: 'باشترکرنا گشتی', ar: 'تحسين وقائي', en: 'Defense Hardening Backlog' });

    return { score, severity, sla };
  }, [av, ac, pr, ui, scopeChanged, confImpact, integImpact, availImpact, locale]);

  const toolsNav: { id: WorkbenchTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'entropy',
      label: pickLoc(locale, {
        ckb: '١. پشکنەری تێپەڕەوشە و Argon2id',
        kmr: '١. پشکنەرێ پەیڤا نهێنی و Argon2id',
        ar: '١. محلل قوة كلمات المرور و Argon2id',
        en: '1. Entropy & Argon2id Analyzer',
      }),
      icon: <KeyRound className="h-4 w-4" />,
    },
    {
      id: 'jwt',
      label: pickLoc(locale, {
        ckb: '٢. شیکەرەوەی ئەمنی JWT',
        kmr: '٢. شیکەرێ ئەمنی یێ JWT',
        ar: '٢. مدقق ثغرات توكنات JWT',
        en: '2. JWT Security Auditor',
      }),
      icon: <Lock className="h-4 w-4" />,
    },
    {
      id: 'headers',
      label: pickLoc(locale, {
        ckb: '٣. دروستکەری هێدەر و CSP',
        kmr: '٣. دروستکەرێ هێدەر و CSP',
        ar: '٣. مولد ومقيّم ترويسات CSP',
        en: '3. HTTP Headers & CSP Grader',
      }),
      icon: <FileCode2 className="h-4 w-4" />,
    },
    {
      id: 'cvss',
      label: pickLoc(locale, {
        ckb: '٤. ژمێرەری مەترسی CVSS 3.1',
        kmr: '٤. ژمێرەرێ مەترسییا CVSS 3.1',
        ar: '٤. حاسبة خطورة الثغرات CVSS',
        en: '4. CVSS Vulnerability Calculator',
      }),
      icon: <Gauge className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Tool Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {toolsNav.map((tool) => {
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveTool(tool.id)}
              className={`inline-flex items-center gap-2 rounded-[12px] border px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'border-[var(--kj-green)] bg-[var(--kj-green)] text-[var(--kj-btn-primary-ink)] shadow-xs'
                  : 'border-[var(--kj-border)] bg-[var(--kj-card)] text-[var(--kj-ink)] hover:border-[var(--kj-green)]'
              }`}
            >
              {tool.icon}
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* TOOL 1: ENTROPY & ARGON2ID */}
      {activeTool === 'entropy' && (
        <Surface className="p-5 sm:p-7 text-start space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-[var(--kj-ink)]">
              {pickLoc(locale, {
                ckb: 'پشکنەری زیندووی Entropy و بەراوردی کاتی شکاندنی MD5 بەرامبەر Argon2id',
                kmr: 'پشکنەرێ Entropy و بەراوردکرنا دەمێ شکاندنا MD5 هەمبەری Argon2id',
                ar: 'مختبر حساب الإنتروبيا ومقارنة زمن الكسر بين MD5 و Argon2id',
                en: 'Live Password Entropy & GPU Crack-Time Benchmark (MD5 vs. Argon2id)',
              })}
            </h3>
            <p className="mt-1 text-xs text-[var(--kj-muted)]">
              {pickLoc(locale, {
                ckb: '١٠٠٪ لەناو وێبگەڕەکەی خۆتدا کار دەکات (هیچ وشەیەک نانێردرێت بۆ سێرڤەر). ببینە بۆچی هەڵبژاردنی Argon2id لە کاتی دزەکردنی داتابەیسدا ملیۆنان هەژمار ڕزگار دەکات.',
                kmr: '١٠٠٪ د ناڤ وێبگەڕێ تە دا کار دکەت؛ جوداهییا مەزن د ناڤبەرا هاشا بلەز و Argon2id دا ببینە.',
                ar: 'يعمل محلياً بالكامل داخل متصفحك لتوضيح الفرق الهائل بين التجزئة السريعة وخوارزمية Argon2id.',
                en: 'Runs 100% locally in your browser. Witness why memory-hard Argon2id defeats multi-GPU cracking clusters.',
              })}
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--kj-ink)]">
              {pickLoc(locale, {
                ckb: 'وشەیەکی تاقیکاری بنووسە بۆ پێوانی هێزی کریپتۆگرافی:',
                kmr: 'پەیڤەکا تاقیکاری بنڤیسە:',
                ar: 'أدخل كلمة مرور تجريبية لقياس قوتها الرياضي:',
                en: 'Enter a sample password or passphrase to benchmark:',
              })}
            </label>
            <input
              type="text"
              dir="ltr"
              value={pwSample}
              onChange={(e) => setPwSample(e.target.value)}
              placeholder="e.g. horse-battery-kurdistan-99!"
              className="w-full rounded-[12px] border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-4 py-3 font-mono text-sm text-[var(--kj-ink)] focus:border-[var(--kj-green)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[14px] border border-[var(--kj-border)] bg-[var(--kj-soft)] p-4">
              <span className="text-[11px] font-bold text-[var(--kj-muted)]">ENTROPY BITS</span>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[var(--kj-green)]">
                {entropyStats.bits} bits
              </p>
              <small className="text-[11px] text-[var(--kj-muted-2)]">
                Pool: {entropyStats.pool} chars · Len: {pwSample.length}
              </small>
            </div>

            <div className="rounded-[14px] border border-red-500/30 bg-red-500/10 p-4">
              <span className="text-[11px] font-bold text-red-600 dark:text-red-300">
                ❌ UNSALTED MD5 / SHA-256 (80 GH/s GPU)
              </span>
              <p className="mt-1 font-mono text-xl font-extrabold text-red-600 dark:text-red-300">
                {formatDuration(entropyStats.md5Time, locale)}
              </p>
              <small className="text-[11px] text-[var(--kj-muted)]">4x RTX 4090 Offline Rig</small>
            </div>

            <div className="rounded-[14px] border border-[var(--kj-border-strong)] bg-[var(--kj-badge-bg)] p-4">
              <span className="text-[11px] font-bold text-[var(--kj-badge-ink)]">
                ✅ ARGON2ID (64 MiB RAM, t=3)
              </span>
              <p className="mt-1 font-mono text-xl font-extrabold text-[var(--kj-badge-ink)]">
                {formatDuration(entropyStats.argonTime, locale)}
              </p>
              <small className="text-[11px] text-[var(--kj-muted-2)]">Memory-Hard Throttled (~400 H/s)</small>
            </div>
          </div>

          {entropyStats.warnings.length > 0 && (
            <div className="space-y-1.5 rounded-[12px] border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
              {entropyStats.warnings.map((w, idx) => (
                <p key={idx} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}
        </Surface>
      )}

      {/* TOOL 2: JWT AUDITOR */}
      {activeTool === 'jwt' && (
        <Surface className="p-5 sm:p-7 text-start space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-[var(--kj-ink)]">
                {pickLoc(locale, {
                  ckb: 'شیکەرەوەی ئەمنی توکنی JWT (Offline Header, Payload & Claim Auditor)',
                  kmr: 'شیکەرێ ئەمنی یێ توکنا JWT',
                  ar: 'مدقق أمان توكنات JWT المحلي',
                  en: 'Offline JWT Token Security & Claim Auditor',
                })}
              </h3>
              <p className="mt-1 text-xs text-[var(--kj-muted)]">
                {pickLoc(locale, {
                  ckb: 'نموونە ئامادەکراوەکان تاقی بکەرەوە یان هەر توکنێک دابنێ بۆ دۆزینەوەی کەلێنەکانی `alg:none`، دزەکردنی PII، و کەمی `aud/exp`.',
                  kmr: 'نموونەیان تاقی بکە بۆ دیتنا کەلێنێن `alg:none`، دزەکرنا PII و دەمێ بسەرچوونێ.',
                  ar: 'اختبر النماذج الجاهزة لاكتشاف ثغرات `alg:none` وتسرب البيانات الشخصية وغياب المطالبات.',
                  en: 'Load a preset or paste any JWS token to audit algorithm safety, PII exposure, and replay claims.',
                })}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setJwtInput(SAMPLE_JWTS.algNone)}
                className="rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-bold text-red-600 dark:text-red-300 cursor-pointer"
              >
                Sample: alg=none
              </button>
              <button
                type="button"
                onClick={() => setJwtInput(SAMPLE_JWTS.piiLeak)}
                className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 cursor-pointer"
              >
                Sample: PII Leak
              </button>
              <button
                type="button"
                onClick={() => setJwtInput(SAMPLE_JWTS.hardened)}
                className="rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-badge-bg)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--kj-badge-ink)] cursor-pointer"
              >
                Sample: Hardened EdDSA
              </button>
            </div>
          </div>

          <textarea
            dir="ltr"
            rows={3}
            value={jwtInput}
            onChange={(e) => setJwtInput(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] p-3.5 font-mono text-xs text-[var(--kj-ink)] focus:border-[var(--kj-green)] focus:outline-none"
          />

          {!jwtAudit.validFormat ? (
            <p className="text-xs font-bold text-red-500">
              {pickLoc(locale, {
                ckb: 'فۆرماتی JWT دروست نییە (پێویستە Header.Payload.Signature بێت).',
                kmr: 'فۆرماتا JWT نەدروستە.',
                ar: 'صيغة التوكن غير صالحة (يجب أن تتكون من Header.Payload.Signature).',
                en: 'Invalid JWT structure (expected Base64URL Header.Payload.Signature).',
              })}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="min-w-0 space-y-3">
                <div className="rounded-[12px] border border-[var(--kj-code-border)] bg-[var(--kj-code-bg)] p-3.5 text-xs text-[var(--kj-code-ink)]">
                  <span className="block font-mono text-[10px] font-bold uppercase text-[var(--kj-code-kw)]">
                    DECODED HEADER & PAYLOAD
                  </span>
                  <pre dir="ltr" className="mt-2 max-w-full overflow-x-auto font-mono text-[11.5px] leading-relaxed">
                    {JSON.stringify({ header: jwtAudit.header, payload: jwtAudit.payload }, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="min-w-0 space-y-2.5">
                {jwtAudit.findings.map((f, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 rounded-[12px] border p-3.5 text-xs leading-relaxed ${
                      f.level === 'crit'
                        ? 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
                        : f.level === 'warn'
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                          : 'border-[var(--kj-border-strong)] bg-[var(--kj-badge-bg)] text-[var(--kj-badge-ink)]'
                    }`}
                  >
                    {f.level === 'ok' ? (
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span>{f.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Surface>
      )}

      {/* TOOL 3: HTTP HEADERS & CSP GRADER */}
      {activeTool === 'headers' && (
        <Surface className="p-5 sm:p-7 text-start space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-[var(--kj-ink)]">
                {pickLoc(locale, {
                  ckb: 'تاقیکەرەوە و دروستکەری هێدەرەکانی ئاسایش و CSP',
                  kmr: 'دروستکەر و هەڵسەنگێنەرێ هێدەرێن ئاسایشێ و CSP',
                  ar: 'مُقيّم ومولّد ترويسات أمن HTTP وسياسة CSP',
                  en: 'HTTP Security Headers & Nonce-CSP Builder / Grader',
                })}
              </h3>
              <p className="mt-1 text-xs text-[var(--kj-muted)]">
                {pickLoc(locale, {
                  ckb: 'هێدەرەکان چالاک و ناچالاک بکە بۆ بینینی نمرەی پاراستنی وێبگەڕ و وەرگرتنی کۆدی ئامادەکراوی پڕۆدەکشن.',
                  kmr: 'هێدەران هەلبژێرە دا کو نمرەیا ئاسایشا ماڵپەڕی و کۆدێ پڕۆدەکشن ببینی.',
                  ar: 'فعّل الترويسات لمشاهدة تقييم الحماية الفوري ونسخ إعدادات الإنتاج الجاهزة.',
                  en: 'Toggle defenses to see real-time posture impact and copy production response headers.',
                })}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-[14px] border border-[var(--kj-border-strong)] bg-[var(--kj-soft)] px-4 py-2.5">
              <span className="text-xs font-bold text-[var(--kj-muted-2)]">GRADE</span>
              <span className="font-mono text-2xl font-black text-[var(--kj-green)]">
                {headerEval.grade}
              </span>
              <span className="font-mono text-xs text-[var(--kj-muted)]">({headerEval.score}/100)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Strict-Transport-Security (HSTS Preload)', state: hdrHsts, set: setHdrHsts },
              { label: 'Strict Nonce Content-Security-Policy (CSP)', state: hdrCspNonce, set: setHdrCspNonce },
              { label: 'X-Content-Type-Options: nosniff', state: hdrNosniff, set: setHdrNosniff },
              { label: 'X-Frame-Options / Clickjacking Guard', state: hdrFrameDeny, set: setHdrFrameDeny },
              { label: 'Referrer-Policy (Token Leak Guard)', state: hdrReferrer, set: setHdrReferrer },
              { label: 'Permissions-Policy (Camera/Mic Lock)', state: hdrPermissions, set: setHdrPermissions },
            ].map((item) => (
              <label
                key={item.label}
                className={`flex items-center gap-2.5 rounded-[12px] border p-3 text-xs font-bold transition-colors cursor-pointer ${
                  item.state
                    ? 'border-[var(--kj-green)] bg-[var(--kj-badge-bg)] text-[var(--kj-badge-ink)]'
                    : 'border-[var(--kj-border)] bg-[var(--kj-paper)] text-[var(--kj-muted)]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={item.state}
                  onChange={(e) => item.set(e.target.checked)}
                  className="h-4 w-4 accent-[var(--kj-green)]"
                />
                <span dir="ltr">{item.label}</span>
              </label>
            ))}
          </div>

          <div className="rounded-[14px] border border-[var(--kj-code-border)] bg-[var(--kj-code-bg)] p-4 text-[var(--kj-code-ink)]">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-mono font-bold text-[var(--kj-code-kw)]">GENERATED PRODUCTION HEADERS</span>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(headerEval.snippet);
                  setCopiedHeaders(true);
                  setTimeout(() => setCopiedHeaders(false), 1800);
                }}
                className="inline-flex items-center gap-1 rounded bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                {copiedHeaders ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedHeaders ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre dir="ltr" className="max-w-full overflow-x-auto font-mono text-xs leading-relaxed">
              {headerEval.snippet}
            </pre>
          </div>
        </Surface>
      )}

      {/* TOOL 4: CVSS CALCULATOR */}
      {activeTool === 'cvss' && (
        <Surface className="p-5 sm:p-7 text-start space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-[var(--kj-ink)]">
                {pickLoc(locale, {
                  ckb: 'ژمێرەری ستانداردی مەترسی کەلێنەکان (CVSS v3.1 Severity & SLA Triage)',
                  kmr: 'ژمێرەرێ ستانداردێ مەترسییا کەلێنان (CVSS v3.1)',
                  ar: 'حاسبة تقييم خطورة الثغرات الأمنية (CVSS v3.1)',
                  en: 'CVSS v3.1 Base Severity & Remediation SLA Calculator',
                })}
              </h3>
              <p className="mt-1 text-xs text-[var(--kj-muted)]">
                {pickLoc(locale, {
                  ckb: 'وەک تیمەکانی SOC و HackerOne نمرەی وردی مەترسی هەر کەلێنێک هەژمار بکە بەپێی شێوازی هێرش و کاریگەری لەسەر CIA.',
                  kmr: 'وەک تیمێن جیهانی یێن ئاسایشێ نمرەیا مەترسییا هەر کەلێنەکێ حساب بکە.',
                  ar: 'احسب درجة الخطورة القياسية وأولوية الإصلاح تماماً كما تفعل فرق الأمن وبرامج المكافآت.',
                  en: 'Score vulnerability impact & exploitability using official industry triage metrics.',
                })}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-[14px] border border-[var(--kj-border-strong)] bg-[var(--kj-soft)] px-4 py-3">
              <div>
                <span className="block font-mono text-2xl font-black text-[var(--kj-green)]">
                  {cvssResult.score.toFixed(1)} / 10.0
                </span>
                <span className="text-[11px] font-extrabold uppercase text-[var(--kj-ink)]">
                  {cvssResult.severity} · {cvssResult.sla}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[var(--kj-ink)]">Attack Vector (AV)</label>
              <select
                value={av}
                onChange={(e) => setAv(e.target.value as 'N' | 'A' | 'L')}
                className="w-full rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-semibold text-[var(--kj-ink)]"
              >
                <option value="N">Network (Remote Internet)</option>
                <option value="A">Adjacent Network (Wi-Fi/LAN)</option>
                <option value="L">Local Access Required</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[var(--kj-ink)]">Attack Complexity (AC)</label>
              <select
                value={ac}
                onChange={(e) => setAc(e.target.value as 'L' | 'H')}
                className="w-full rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-semibold text-[var(--kj-ink)]"
              >
                <option value="L">Low (Repeatable / Reliable)</option>
                <option value="H">High (Race / Specific Cond.)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[var(--kj-ink)]">Privileges Required (PR)</label>
              <select
                value={pr}
                onChange={(e) => setPr(e.target.value as 'N' | 'L' | 'H')}
                className="w-full rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-semibold text-[var(--kj-ink)]"
              >
                <option value="N">None (Unauthenticated)</option>
                <option value="L">Low (Standard User Account)</option>
                <option value="H">High (Admin Account)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[var(--kj-ink)]">User Interaction (UI)</label>
              <select
                value={ui}
                onChange={(e) => setUi(e.target.value as 'N' | 'R')}
                className="w-full rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-semibold text-[var(--kj-ink)]"
              >
                <option value="N">None (Zero-Click)</option>
                <option value="R">Required (Victim Clicks Link)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[var(--kj-ink)]">Confidentiality (C)</label>
              <select
                value={confImpact}
                onChange={(e) => setConfImpact(e.target.value as 'N' | 'L' | 'H')}
                className="w-full rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-semibold text-[var(--kj-ink)]"
              >
                <option value="H">High (Full DB / Secrets Read)</option>
                <option value="L">Low (Limited Info Read)</option>
                <option value="N">None</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[var(--kj-ink)]">Integrity (I)</label>
              <select
                value={integImpact}
                onChange={(e) => setIntegImpact(e.target.value as 'N' | 'L' | 'H')}
                className="w-full rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-semibold text-[var(--kj-ink)]"
              >
                <option value="H">High (Modify Any Data / Code)</option>
                <option value="L">Low (Limited Modification)</option>
                <option value="N">None</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[var(--kj-ink)]">Availability (A)</label>
              <select
                value={availImpact}
                onChange={(e) => setAvailImpact(e.target.value as 'N' | 'L' | 'H')}
                className="w-full rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-semibold text-[var(--kj-ink)]"
              >
                <option value="N">None</option>
                <option value="L">Low (Degraded Performance)</option>
                <option value="H">High (Full Service Outage)</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex w-full items-center gap-2 rounded-lg border border-[var(--kj-border-strong)] bg-[var(--kj-paper)] px-3 py-2 font-bold text-[var(--kj-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={scopeChanged}
                  onChange={(e) => setScopeChanged(e.target.checked)}
                  className="h-4 w-4 accent-[var(--kj-green)]"
                />
                <span>Scope Changed (Container/Cloud Escape)</span>
              </label>
            </div>
          </div>
        </Surface>
      )}
    </div>
  );
};
