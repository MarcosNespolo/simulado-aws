// Domínios do exame AWS Certified Cloud Practitioner (CLF-C02). O template do
// ENEM chamava isso de "área/disciplina"; mantivemos os nomes internos
// (Discipline / AREAS / perArea) para reduzir churn — semanticamente é "domínio".
export type Discipline =
  | "cloud-concepts"
  | "security-compliance"
  | "cloud-technology"
  | "billing-pricing";

// Até 6 alternativas (multi-resposta pode ter 5–6 opções).
export type Letter = "A" | "B" | "C" | "D" | "E" | "F";

export interface Alternative {
  letter: Letter;
  text: string;
}

export interface Question {
  id: string;
  discipline: Discipline;
  /** Tópico/serviço específico, ex.: "Amazon S3", "Modelo de responsabilidade compartilhada". */
  topic: string;
  context: string;
  alternativesIntroduction: string;
  alternatives: Alternative[];
  /** Gabarito. 1 letra = single-answer; 2+ = multi-resposta ("escolha DUAS/TRÊS"). */
  correct: Letter[];
  /** Explicação do gabarito, mostrada na revisão. */
  explanation: string;
  /** Imagens de apoio (raras). */
  files?: string[];
}

/** Questão dentro de um simulado, com numeração sequencial própria. */
export interface SimuladoQuestion extends Question {
  number: number;
}

export interface SimuladoConfig {
  counts: Record<Discipline, number>;
  timerEnabled: boolean;
  /** Filtro do modo avançado: tópicos selecionados por domínio (ausente/vazio = todos). */
  topics?: Partial<Record<Discipline, string[]>>;
}

export type SimuladoStatus = "in-progress" | "finished";

export interface Simulado {
  id: string;
  createdAt: string;
  config: SimuladoConfig;
  questions: SimuladoQuestion[];
  /** Resposta(s) marcada(s) por questão (number → letras). Vazio/ausente = em branco. */
  answers: Record<number, Letter[]>;
  flagged: number[];
  /** Níveis de dica usados por questão (number → 0 a 3). */
  hints: Record<number, number>;
  /** Questões em que o modo estudo foi aberto. */
  studied: number[];
  currentIndex: number;
  elapsedSeconds: number;
  totalSeconds: number; // limite quando config.timerEnabled
  status: SimuladoStatus;
}

export interface AreaResult {
  discipline: Discipline;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
}

export interface Recommendation {
  discipline: Discipline;
  topic: string;
  /** Questões erradas ou em branco. */
  missed: number;
  /** Questões acertadas com ajuda de dicas. */
  hintedCorrect: number;
  /** Questões em que o modo estudo foi usado. */
  studiedCount: number;
  total: number;
  /** Peso de revisão: erro vale mais que dica (usado para ordenar). */
  weight: number;
  hint: string;
}

export interface SimuladoResult {
  id: string;
  finishedAt: string;
  durationSeconds: number;
  timedOut: boolean;
  config: SimuladoConfig;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  perArea: AreaResult[];
  recommendations: Recommendation[];
  questions: SimuladoQuestion[];
  answers: Record<number, Letter[]>;
  hints: Record<number, number>;
  studied: number[];
}

export interface HistoryEntry {
  id: string;
  finishedAt: string;
  total: number;
  correct: number;
  durationSeconds: number;
  perArea: { discipline: Discipline; total: number; correct: number }[];
}
