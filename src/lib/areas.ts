import type { Discipline } from "./types";

/** Ordem dos domínios do CLF-C02 (Domínio 1 → 4). */
export const AREA_ORDER: Discipline[] = [
  "cloud-concepts",
  "security-compliance",
  "cloud-technology",
  "billing-pricing",
];

export interface AreaStyle {
  label: string;
  short: string;
  /** Peso do domínio na prova oficial (%). */
  weight: number;
  /** Classes Tailwind estáticas (necessário para o JIT detectar). */
  dot: string;
  bar: string;
  chipBg: string;
  chipText: string;
  softBg: string;
  border: string;
}

export const AREAS: Record<Discipline, AreaStyle> = {
  "cloud-concepts": {
    label: "Cloud Concepts",
    short: "Conceitos",
    weight: 24,
    dot: "bg-sky-500",
    bar: "bg-sky-500",
    chipBg: "bg-sky-100",
    chipText: "text-sky-700",
    softBg: "bg-sky-50",
    border: "border-sky-200",
  },
  "security-compliance": {
    label: "Security and Compliance",
    short: "Segurança",
    weight: 30,
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    chipBg: "bg-rose-100",
    chipText: "text-rose-700",
    softBg: "bg-rose-50",
    border: "border-rose-200",
  },
  "cloud-technology": {
    label: "Cloud Technology and Services",
    short: "Tecnologia",
    weight: 34,
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    chipBg: "bg-emerald-100",
    chipText: "text-emerald-700",
    softBg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  "billing-pricing": {
    label: "Billing, Pricing, and Support",
    short: "Custos e Suporte",
    weight: 12,
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    chipBg: "bg-amber-100",
    chipText: "text-amber-700",
    softBg: "bg-amber-50",
    border: "border-amber-200",
  },
};

/** Tamanho da prova oficial e tempo. */
export const OFFICIAL_QUESTION_COUNT = 65;
export const OFFICIAL_MINUTES = 90;

export const MAX_PER_AREA = 30;
// ~90 min / 65 questões ≈ 83 s por questão (ritmo da prova real).
export const SECONDS_PER_QUESTION = 83;

/** Nota oficial vai de 100 a 1000; o corte de aprovação é 700. */
export const PASS_SCORE = 700;
export const PASS_PCT = 70;

/**
 * Distribuição "oficial": 65 questões repartidas pelos pesos dos domínios,
 * corrigindo o arredondamento para somar exatamente OFFICIAL_QUESTION_COUNT.
 */
export function officialCounts(): Record<Discipline, number> {
  const counts = {} as Record<Discipline, number>;
  let assigned = 0;
  for (const d of AREA_ORDER) {
    counts[d] = Math.round((AREAS[d].weight / 100) * OFFICIAL_QUESTION_COUNT);
    assigned += counts[d];
  }
  let diff = OFFICIAL_QUESTION_COUNT - assigned;
  const byWeightDesc = [...AREA_ORDER].sort((a, b) => AREAS[b].weight - AREAS[a].weight);
  let i = 0;
  while (diff !== 0) {
    const d = byWeightDesc[i % byWeightDesc.length];
    const delta = diff > 0 ? 1 : -1;
    counts[d] += delta;
    diff -= delta;
    i++;
  }
  return counts;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h${String(m).padStart(2, "0")}`;
  if (m > 0) return sec > 0 && m < 10 ? `${m}min ${sec}s` : `${m}min`;
  return `${sec}s`;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
