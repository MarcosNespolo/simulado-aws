import type { Discipline, Letter, Question, Recommendation, SimuladoQuestion } from "./types";
import { isAnswered, isCorrect } from "./answer";

/**
 * Taxonomia de tópicos por domínio do CLF-C02. Diferente do ENEM (que
 * adivinhava o tópico por palavras-chave), aqui cada questão traz o tópico
 * explícito no campo `topic`. Este registro guarda o texto de "o que revisar"
 * por tópico (recomendações) e a lista de tópicos por domínio (filtro avançado).
 */
interface TopicDef {
  topic: string;
  hint: string;
}

const TOPICS: Record<Discipline, TopicDef[]> = {
  "cloud-concepts": [
    { topic: "Benefícios da nuvem", hint: "Revise os 6 benefícios da nuvem (agilidade, elasticidade, economia de escala, sem adivinhar capacidade, parar de gastar com datacenter, alcance global em minutos)." },
    { topic: "Modelo de responsabilidade compartilhada", hint: "Quem cuida do quê: AWS = segurança DA nuvem (hardware, infra); cliente = segurança NA nuvem (dados, IAM, patches do SO em EC2)." },
    { topic: "AWS Well-Architected Framework", hint: "Revise os 6 pilares: excelência operacional, segurança, confiabilidade, eficiência de performance, otimização de custos e sustentabilidade." },
    { topic: "Tipos de implantação", hint: "Compare nuvem, híbrida e on-premises e quando cada um faz sentido." },
    { topic: "Infraestrutura global da AWS", hint: "Entenda Regiões, Zonas de Disponibilidade (AZs) e locais de borda (edge/CloudFront)." },
  ],
  "security-compliance": [
    { topic: "IAM", hint: "Usuários, grupos, funções (roles) e políticas; princípio do menor privilégio; MFA; usuário root." },
    { topic: "Conformidade e AWS Artifact", hint: "Onde obter relatórios de conformidade (Artifact) e como a responsabilidade é compartilhada na conformidade." },
    { topic: "Criptografia e KMS", hint: "Criptografia em repouso e em trânsito; AWS KMS para gerenciar chaves." },
    { topic: "Serviços de proteção", hint: "Para que servem Shield (DDoS), WAF (camada 7), GuardDuty (ameaças) e Inspector (vulnerabilidades)." },
    { topic: "AWS Organizations e SCPs", hint: "Gestão de múltiplas contas e políticas de controle de serviço (SCPs)." },
  ],
  "cloud-technology": [
    { topic: "Computação", hint: "EC2, Lambda (serverless) e contêineres (ECS/EKS) e quando usar cada um." },
    { topic: "Armazenamento", hint: "S3 (objetos), EBS (blocos para EC2) e EFS (arquivos) e suas classes/casos de uso." },
    { topic: "Banco de dados", hint: "RDS (relacional gerenciado) vs DynamoDB (NoSQL); managed vs auto-gerenciado." },
    { topic: "Rede e entrega de conteúdo", hint: "VPC, Route 53 (DNS) e CloudFront (CDN)." },
    { topic: "Formas de interagir com a AWS", hint: "Console, AWS CLI, SDKs e infraestrutura como código (CloudFormation)." },
    { topic: "Monitoramento e gerenciamento", hint: "CloudWatch (métricas/logs/alarmes) e CloudTrail (auditoria de chamadas de API)." },
  ],
  "billing-pricing": [
    { topic: "Modelos de precificação do EC2", hint: "On-Demand, Reserved Instances, Spot e Savings Plans e quando cada um economiza." },
    { topic: "Ferramentas de custo", hint: "Cost Explorer, AWS Budgets e o Cost and Usage Report." },
    { topic: "Planos de suporte da AWS", hint: "Basic, Developer, Business e Enterprise: o que muda (tempo de resposta, TAM, etc.)." },
    { topic: "Faturamento consolidado", hint: "Como o AWS Organizations consolida a fatura e gera descontos por volume." },
  ],
};

/** Lista de tópicos de um domínio, na ordem do registro. */
export function listTopics(discipline: Discipline): string[] {
  return TOPICS[discipline].map((t) => t.topic);
}

const FALLBACK_TOPIC: Record<Discipline, string> = {
  "cloud-concepts": "Conceitos de nuvem",
  "security-compliance": "Segurança e conformidade",
  "cloud-technology": "Tecnologia e serviços",
  "billing-pricing": "Custos e suporte",
};

/** Tópico da questão: vem explícito no campo `topic`. */
export function tagQuestion(q: Question): string {
  return q.topic && q.topic.trim() !== "" ? q.topic : FALLBACK_TOPIC[q.discipline];
}

const topicCache = new Map<string, string>();

/** tagQuestion com cache por id. */
export function topicOfCached(q: Question): string {
  let topic = topicCache.get(q.id);
  if (topic === undefined) {
    topic = tagQuestion(q);
    topicCache.set(q.id, topic);
  }
  return topic;
}

function hintFor(discipline: Discipline, topic: string): string {
  const def = TOPICS[discipline].find((t) => t.topic === topic);
  return def?.hint ?? "Revise esse assunto na documentação da AWS e em questões comentadas.";
}

/**
 * Recomendações de estudo a partir das questões erradas, em branco, acertadas
 * com dica ou estudadas durante a prova. Pesos: erro/branco = 1; cada dica
 * gasta = 0,25; abrir o modo estudo = 0,35.
 */
export function buildRecommendations(
  questions: SimuladoQuestion[],
  answers: Record<number, Letter[]>,
  hints: Record<number, number> = {},
  studied: number[] = []
): Recommendation[] {
  const byTopic = new Map<string, Recommendation>();

  for (const q of questions) {
    const topic = tagQuestion(q);
    const key = `${q.discipline}::${topic}`;
    let rec = byTopic.get(key);
    if (!rec) {
      rec = {
        discipline: q.discipline,
        topic,
        missed: 0,
        hintedCorrect: 0,
        studiedCount: 0,
        total: 0,
        weight: 0,
        hint: hintFor(q.discipline, topic),
      };
      byTopic.set(key, rec);
    }
    rec.total += 1;

    const answer = answers[q.number];
    const hintLevel = hints[q.number] ?? 0;
    const wasStudied = studied.includes(q.number);
    const isMissed = !isAnswered(answer) || !isCorrect(answer, q.correct);

    if (wasStudied) rec.studiedCount += 1;
    if (isMissed) {
      rec.missed += 1;
      rec.weight += 1 + hintLevel * 0.25 + (wasStudied ? 0.35 : 0);
    } else if (hintLevel > 0 || wasStudied) {
      if (hintLevel > 0) rec.hintedCorrect += 1;
      rec.weight += hintLevel * 0.25 + (wasStudied ? 0.35 : 0);
    }
  }

  return Array.from(byTopic.values())
    .filter((r) => r.weight > 0)
    .sort((a, b) => b.weight - a.weight || b.weight / b.total - a.weight / a.total)
    .slice(0, 8);
}
