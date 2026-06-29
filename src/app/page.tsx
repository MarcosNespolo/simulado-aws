import HomeClient, { type TopicCount } from "@/components/home/HomeClient";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { POOL } from "@/lib/pool";
import { AREA_ORDER } from "@/lib/areas";
import { listTopics, topicOfCached } from "@/lib/topics";
import type { Discipline } from "@/lib/types";

/** Contagem de questões por tópico em cada domínio, para o filtro de conteúdo. */
function buildTopicCounts(): Record<Discipline, TopicCount[]> {
  const counts = {} as Record<Discipline, Record<string, number>>;
  for (const area of AREA_ORDER) counts[area] = {};

  for (const q of POOL) {
    const topic = topicOfCached(q);
    counts[q.discipline][topic] = (counts[q.discipline][topic] ?? 0) + 1;
  }

  const result = {} as Record<Discipline, TopicCount[]>;
  for (const area of AREA_ORDER) {
    const known = listTopics(area);
    const seen = new Set<string>();
    const list: TopicCount[] = [];
    // Tópicos conhecidos primeiro (ordem do registro), depois quaisquer extras.
    for (const topic of known) {
      const count = counts[area][topic] ?? 0;
      if (count > 0) { list.push({ topic, count }); seen.add(topic); }
    }
    for (const [topic, count] of Object.entries(counts[area])) {
      if (!seen.has(topic) && count > 0) list.push({ topic, count });
    }
    result[area] = list.sort((a, b) => b.count - a.count);
  }
  return result;
}

export default function Home() {
  const totalQuestions = POOL.length;
  const topicCounts = buildTopicCounts();

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader active="simulado" />

      <main className="flex-1">
        <HomeClient totalQuestions={totalQuestions} topicCounts={topicCounts} />
      </main>

      <SiteFooter />
    </div>
  );
}
