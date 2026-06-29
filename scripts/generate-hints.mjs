/**
 * Gera 3 dicas progressivas por questão do CLF-C02 usando a API da Anthropic e
 * salva em src/data/question-hints.json (usado por src/lib/hints.ts no lugar
 * das dicas heurísticas). As dicas levam o aluno até a resposta sem citar letras.
 *
 * Lê todas as questões de src/data/questions/*.json (schema AWS: discipline =
 * domínio, topic, correct = array, alternatives [{letter,text}]).
 *
 * Uso:
 *   ANTHROPIC_API_KEY=sk-... node scripts/generate-hints.mjs           # todas
 *   ANTHROPIC_API_KEY=sk-... node scripts/generate-hints.mjs --limit 50
 *   HINTS_MODEL=claude-haiku-4-5 ANTHROPIC_API_KEY=sk-... node scripts/generate-hints.mjs
 *
 * - Retoma de onde parou (pula ids já presentes no JSON) e salva a cada lote.
 * - Modelo padrão: claude-sonnet-4-6 (override via HINTS_MODEL).
 */

import fs from "node:fs/promises";
import path from "node:path";

const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.HINTS_MODEL || "claude-sonnet-4-6";
const DATA_DIR = path.join(process.cwd(), "src", "data", "questions");
const OUT_FILE = path.join(process.cwd(), "src", "data", "question-hints.json");
const SAVE_EVERY = 20;
const DELAY_MS = 300;

const SYSTEM = String.raw`Você é um instrutor experiente preparando alunos para o exame AWS Certified Cloud Practitioner (CLF-C02). Para cada questão (cenário, alternativas e gabarito), crie EXATAMENTE 3 dicas progressivas que, juntas, levam o aluno até a resposta correta, como um instrutor raciocinando em voz alta. Em português claro e direto.

As 3 dicas, nesta ordem:
1) POR ONDE COMEÇAR: reformule com suas palavras o que a questão realmente pede e diga qual conceito ou serviço da AWS está em jogo.
2) ELIMINANDO E COMPARANDO: aponte a distinção decisiva que separa a resposta certa das erradas (ex.: serverless vs gerenciar servidor; armazenamento de objeto vs de bloco; responsabilidade da AWS vs do cliente; On-Demand vs Reserved vs Spot).
3) CHEGANDO NA RESPOSTA: conclua o raciocínio de modo que o aluno identifique sozinho a alternativa correta. Pode reescrever com outras palavras o conteúdo da resposta certa.

REGRAS:
- Use os fatos reais da AWS e seja específico (cite o serviço/conceito certo). NÃO dê conselhos genéricos como "leia com atenção" ou "elimine alternativas".
- NUNCA mencione letras de alternativas (A, B, C...). Se for de múltipla resposta, oriente para as DUAS (ou TRÊS) ideias corretas.
- Cada dica tem de 1 a 3 frases.

FORMATAÇÃO: Markdown simples. Pode usar **negrito** para destacar o termo-chave. (LaTeX entre $...$ é suportado, mas raramente necessário.)

Responda EXATAMENTE neste formato, sem mais nada antes ou depois:
===DICA1===
(texto da dica 1)
===DICA2===
(texto da dica 2)
===DICA3===
(texto da dica 3)`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildPrompt(q) {
  const alternativas = q.alternatives.map((a) => `${a.letter}) ${a.text}`).join("\n");
  const correct = Array.isArray(q.correct) ? q.correct : [];
  const multi = correct.length > 1;
  const comando = q.alternativesIntroduction || "(sem comando separado)";
  return `QUESTÃO (CLF-C02 · domínio: ${q.discipline} · tópico: ${q.topic}):

${q.context}

COMANDO: ${comando}${multi ? ` [MÚLTIPLA RESPOSTA: selecione ${correct.length}]` : ""}

ALTERNATIVAS:
${alternativas}

GABARITO: ${correct.join(", ")}

Gere as 3 dicas progressivas no formato pedido.`;
}

function parseHints(text) {
  const m = text.match(
    /===\s*DICA\s*1\s*===([\s\S]*?)===\s*DICA\s*2\s*===([\s\S]*?)===\s*DICA\s*3\s*===([\s\S]*)/i
  );
  if (!m) throw new Error(`Resposta fora do formato: ${text.slice(0, 120)}`);
  const dicas = [m[1].trim(), m[2].trim(), m[3].trim()];
  if (dicas.some((d) => !d)) throw new Error("Dica vazia");
  return dicas;
}

async function generateFor(q, attempt = 1) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      system: SYSTEM,
      messages: [{ role: "user", content: buildPrompt(q) }],
    }),
  });

  if (res.status === 429 || res.status >= 500) {
    if (attempt > 5) throw new Error(`Falha após 5 tentativas (${res.status})`);
    await sleep(attempt * 3000);
    return generateFor(q, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

  const data = await res.json();
  const text = data.content?.[0]?.text ?? "";
  return parseHints(text);
}

async function main() {
  if (!API_KEY) {
    console.error("Defina ANTHROPIC_API_KEY no ambiente.");
    process.exit(1);
  }

  const args = process.argv.slice(2);
  const limitIdx = args.indexOf("--limit");
  const limit = limitIdx >= 0 ? Number(args[limitIdx + 1]) : Infinity;
  const yearFilter = args.find((a) => /^\d{4}$/.test(a));

  const files = (await fs.readdir(DATA_DIR)).filter(
    (f) => f.endsWith(".json") && f !== "manifest.json" && (!yearFilter || f === `${yearFilter}.json`)
  );

  const questions = [];
  for (const file of files) {
    questions.push(...JSON.parse(await fs.readFile(path.join(DATA_DIR, file), "utf8")));
  }

  let hints = {};
  try {
    hints = JSON.parse(await fs.readFile(OUT_FILE, "utf8"));
  } catch {
    // arquivo ainda não existe ou vazio
  }

  const pending = questions.filter((q) => !hints[q.id]).slice(0, limit);
  console.log(`Modelo: ${MODEL}`);
  console.log(`Total: ${questions.length} questões; já geradas: ${questions.length - pending.length}; pendentes nesta execução: ${pending.length}\n`);

  let done = 0;
  for (const q of pending) {
    try {
      hints[q.id] = await generateFor(q);
      done += 1;
      if (done % SAVE_EVERY === 0) {
        await fs.writeFile(OUT_FILE, JSON.stringify(hints, null, 1), "utf8");
        console.log(`  ${done}/${pending.length} salvas...`);
      }
    } catch (err) {
      console.error(`  ERRO em ${q.id}: ${err.message}`);
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(OUT_FILE, JSON.stringify(hints, null, 1), "utf8");
  console.log(`\nConcluído: ${done} dicas geradas nesta execução. Total no arquivo: ${Object.keys(hints).length}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
