// Scenario → pipeline/recipe routing for the skill-composition prompt, kept free of
// server side effects so it can be unit-tested. Rules are ordered; the first match wins.

export interface ScenarioRoute {
    kind: "recipe" | "pipeline";
    /** Display label: "Production Hotfix" or "Pipeline 2 (Structured Debugging & Troubleshooting)". */
    label: string;
    /** Section slug in docs/skill-compositions.md. */
    slug: string;
}

interface Rule extends ScenarioRoute {
    /** English: word-anchored so "reNEWal" cannot select a pipeline. */
    en: RegExp;
    /**
     * Other languages, matched against the lowercased text. CJK has no word
     * boundaries, so those terms are matched as substrings; Latin-script terms
     * (es, pt) are anchored with Unicode-aware lookarounds instead of \b, which
     * does not understand accented letters.
     */
    other: RegExp;
}

// Not preceded / followed by a letter or digit (Unicode-aware replacement for \b).
const L = "(?<![\\p{L}\\p{N}])";
const R = "(?![\\p{L}\\p{N}])";
const u = (src: string): RegExp => new RegExp(src, "u");

// Quick Fix is only recommended on an explicit "small/quick" signal; a bare
// "fix a bug" still goes to the fuller debugging pipeline (Pipeline 2). Recipes are
// lighter variants of the pipelines; their label says "Recipe" (not "Pipeline N") so
// anything parsing the pipeline number is unaffected.
const RULES: Rule[] = [
    {
        kind: "recipe", label: "Production Hotfix", slug: "recipe-production-hotfix",
        en: /\bhot[- ]?fix\w*\b/,
        other: u(`热修复|熱修復|紧急修复|緊急修復|线上故障|線上故障|ホットフィックス|緊急修正|핫픽스|긴급 ?수정|${L}(?:hotfix|correcci[oó]n urgente|corre[cç][aã]o urgente)${R}`),
    },
    {
        kind: "recipe", label: "Performance Optimization", slug: "recipe-performance-optimization",
        en: /\b(?:performance|perf|optimi[sz]\w*|latency|lag(?:gy|ging|s)?|jank(?:y)?|stutter\w*|unresponsive|slow(?:er|ness)?|speed[- ]?up)\b|\b(?:ui|app|page|browser|screen|server|editor|site|system)\s+(?:(?:is|gets|keeps|always|often)\s+)*(?:stuck|freez(?:e|es|ing)|hang(?:s|ing)?|frozen)\b/,
        other: u(`性能|效能|优化|優化|变慢|變慢|太慢|很卡|卡卡|卡頓|卡顿|延迟|延遲|不順|不顺|パフォーマンス|最適化|遅い|${L}ラグ|성능|최적화|느[리려]|${L}렉|${L}(?:rendimiento|optimizaci[oó]n|optimizar|lento|lag|travado|desempenho|otimiza[cç][aã]o|otimizar)${R}`),
    },
    {
        kind: "recipe", label: "Review Feedback Response", slug: "recipe-review-feedback-response",
        en: /\b(?:review (?:feedback|comments?)|pr (?:feedback|comments?)|address(?:ing)? (?:the )?review)\b/,
        other: u(`审查意见|審查意見|评审意见|評審意見|代码评审|程式碼審查回饋|レビュー(?:コメント|指摘|対応)|리뷰 ?(?:피드백|코멘트|의견)|${L}(?:comentarios de revisi[oó]n|coment[aá]rios de revis[aã]o)${R}`),
    },
    {
        kind: "recipe", label: "Spike / Prototype", slug: "recipe-spike-prototype",
        en: /\b(?:spike|prototype|proof[- ]of[- ]concept|poc)\b/,
        other: u(`原型|概念验证|概念驗證|技术预研|技術預研|プロトタイプ|試作|프로토타입|${L}(?:prototipo|prot[oó]tipo)${R}`),
    },
    {
        kind: "recipe", label: "Resume Interrupted Work", slug: "recipe-resume-interrupted-work",
        en: /\b(?:resume|resuming|continue|pick up|handoff|hand-off)\b/,
        other: u(`继续之前|繼續之前|接着做|接著做|恢复工作|恢復工作|中断的|中斷的|交接|作業を再開|続きから|引き継ぎ|이어서|작업 ?재개|${L}(?:reanudar|retomar|continuar)${R}`),
    },
    {
        kind: "pipeline", label: "Pipeline 5 (Quick Fix)", slug: "pipeline-5-quick-fix",
        en: /\b(?:quick|small|minor|trivial|simple|one-line)[- ]?(?:fix|bug)\b|\bquick[- ]?fix\b/,
        other: u(`小(?:问题|問題|bug|错误|錯誤)|简单(?:修复|修復)|簡單(?:修復|修正)|快速修(?:复|復|正)|小さな(?:バグ|修正)|簡単な修正|작은 ?(?:버그|수정)|간단한 ?수정|${L}(?:arreglo r[aá]pido|peque[nñ]o error|corre[cç][aã]o r[aá]pida|pequeno bug)${R}`),
    },
    {
        kind: "pipeline", label: "Pipeline 2 (Structured Debugging & Troubleshooting)", slug: "pipeline-2-structured-troubleshooting-multi-failure-debugging",
        en: /\b(debug\w*|troubleshoot\w*|bug|fix(?:ing|ed)?)\b/,
        other: u(`调试|調試|除错|排查|故障|报错|報錯|修复|修復|修正|错误|錯誤|バグ|デバッグ|不具合|エラー|버그|디버그|오류|${L}(?:depurar|depuraci[oó]n|error|fallo|corregir|erro|falha|corrigir)${R}`),
    },
    {
        kind: "pipeline", label: "Pipeline 3 (Large Refactoring & System Migration)", slug: "pipeline-3-large-refactoring-system-migration",
        en: /\b(refactor\w*|migrat\w*|upgrad\w*)/,
        other: u(`重构|重構|迁移|遷移|升级|升級|リファクタ|移行|アップグレード|리팩터|리팩토링|마이그레이션|${L}(?:refactorizar|refactorizaci[oó]n|migrar|migraci[oó]n|actualizar|refatorar|refatora[cç][aã]o|migra[cç][aã]o|atualizar)${R}`),
    },
    {
        kind: "pipeline", label: "Pipeline 4 (Legacy Codebase Safety Net)", slug: "pipeline-4-legacy-codebase-safety-net",
        en: /\b(legacy|safety)\b/,
        other: u(`遗留|遺留|老旧代码|老舊程式碼|历史代码|レガシー|레거시|${L}(?:heredado|obsoleto|legado)${R}`),
    },
    {
        kind: "pipeline", label: "Pipeline 1 (New Feature Development)", slug: "pipeline-1-end-to-end-feature-development",
        en: /\b(feature|new)\b|\b\w*build\w*\b/,
        other: u(`新功能|新特[性征]|新需求|新增|开发|開發|实现|實作|実装|新機能|開発|新기능|신규 ?기능|개발|구현|${L}(?:nueva funcionalidad|nueva caracter[ií]stica|desarrollar|nova funcionalidade|desenvolver)${R}`),
    },
];

/** Picks the lightest matching pipeline or recipe, or null when nothing matches. */
export function routeScenario(raw: string): ScenarioRoute | null {
    const lower = raw.toLowerCase();
    for (const rule of RULES) {
        if (rule.en.test(lower) || rule.other.test(lower)) {
            return { kind: rule.kind, label: rule.label, slug: rule.slug };
        }
    }
    return null;
}
