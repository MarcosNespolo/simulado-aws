/**
 * Material de estudo por tópico (src/lib/topics.ts), usado como FALLBACK do
 * modo estudo quando ainda não há conteúdo curado por questão.
 *
 * Por ora está vazio — o conteúdo por tópico/questão é gerado depois (Passo 8
 * do plano). As chaves precisam bater exatamente com os nomes dos tópicos.
 */

export interface ConteudoEstudo {
  ideiaCentral: string;
  aula: { titulo: string; texto: string }[];
  exemplo?: { enunciado: string; passos: string[]; resposta: string };
  pontosChave: string[];
  comoCaiNaProva: string;
  /** Como atacar uma questão desse tópico; usada como Dica 1 no fallback. */
  estrategia: string;
}

export const CONTEUDOS: Record<string, ConteudoEstudo> = {};

/** Prompt para o aluno se aprofundar no conteúdo com a IA que preferir. */
export function promptAprofundar(topico: string, dominioLabel: string): string {
  return `Você é um instrutor experiente preparando um aluno para o exame AWS Certified Cloud Practitioner (CLF-C02). Explique o tópico "${topico}" (domínio "${dominioLabel}") de forma didática e direta, em português.

Estruture assim:
1. Os conceitos essenciais explicados em linguagem simples.
2. Os serviços, definições e diferenças que eu realmente preciso memorizar.
3. Dois exemplos no estilo das questões do exame (cenário curto + alternativas), com o gabarito comentado.
4. As pegadinhas e confusões mais comuns que a prova explora nesse assunto.
5. Um mini-checklist do que dominar antes da prova.

Seja objetivo e foque no que cai no CLF-C02.`;
}
