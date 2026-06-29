import type { Letter } from "./types";

/** A questão tem múltiplas respostas corretas? ("escolha DUAS/TRÊS") */
export function isMulti(correct: Letter[]): boolean {
  return correct.length > 1;
}

/** Foi respondida (pelo menos uma alternativa marcada). */
export function isAnswered(answer: Letter[] | undefined): boolean {
  return Array.isArray(answer) && answer.length > 0;
}

/**
 * Acerto = conjunto marcado idêntico ao gabarito (tudo ou nada, como na prova
 * AWS: multi-resposta não dá crédito parcial).
 */
export function isCorrect(answer: Letter[] | undefined, correct: Letter[]): boolean {
  if (!answer || answer.length !== correct.length) return false;
  const a = [...answer].sort();
  const c = [...correct].sort();
  return a.every((letter, i) => letter === c[i]);
}
