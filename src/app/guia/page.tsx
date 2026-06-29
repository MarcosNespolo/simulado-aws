import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import {
  AREA_ORDER,
  AREAS,
  OFFICIAL_MINUTES,
  OFFICIAL_QUESTION_COUNT,
  PASS_SCORE,
} from "@/lib/areas";

export const metadata: Metadata = {
  title: "Guia do exame",
  description:
    "Domínios e pesos do AWS Certified Cloud Practitioner (CLF-C02), modelo de responsabilidade compartilhada, planos de suporte, modelos de precificação e dicas de prova.",
};

function cx(...classes: (string | false | undefined)[]): string {
  return classes.filter((c) => typeof c === "string" && c !== "").join(" ");
}

const SECOES: { titulo: string; itens: { termo: string; texto: string }[] }[] = [
  {
    titulo: "Modelo de responsabilidade compartilhada",
    itens: [
      { termo: "AWS (segurança DA nuvem)", texto: "Hardware, software da infraestrutura, rede e instalações físicas dos data centers." },
      { termo: "Cliente (segurança NA nuvem)", texto: "Seus dados, IAM, configuração de rede/firewall e patches do sistema operacional em instâncias EC2." },
    ],
  },
  {
    titulo: "Planos de suporte da AWS",
    itens: [
      { termo: "Basic", texto: "Gratuito: documentação, fóruns e suporte para conta e faturamento." },
      { termo: "Developer", texto: "Suporte técnico por e-mail em horário comercial." },
      { termo: "Business", texto: "Suporte 24/7 por chat/telefone e acesso total ao Trusted Advisor." },
      { termo: "Enterprise", texto: "Technical Account Manager (TAM) dedicado e os menores tempos de resposta para casos críticos." },
    ],
  },
  {
    titulo: "Modelos de precificação do EC2",
    itens: [
      { termo: "On-Demand", texto: "Paga por hora/segundo, sem compromisso. Mais caro; bom para cargas imprevisíveis." },
      { termo: "Reserved / Savings Plans", texto: "Desconto em troca de compromisso de 1 a 3 anos. Para uso estável e previsível." },
      { termo: "Spot", texto: "Grande desconto usando capacidade ociosa; pode ser interrompido. Para cargas tolerantes a falha." },
    ],
  },
  {
    titulo: "Dicas de prova",
    itens: [
      { termo: "Leia o que é pedido", texto: "Palavras como MAIS econômico, MENOR esforço operacional ou ALTA disponibilidade definem a resposta certa." },
      { termo: "Multi-resposta", texto: "Quando pedir 'escolha DUAS/TRÊS', só acerta marcando exatamente o número certo (sem crédito parcial)." },
      { termo: "Elimine extremos", texto: "Alternativas absolutas ('sempre', 'nunca', 'desativar a segurança') costumam estar erradas." },
    ],
  },
];

export default function GuiaPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader active="guia" />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 pb-16">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Guia do exame</h1>
        <p className="mt-2 text-zinc-600">
          O <strong>AWS Certified Cloud Practitioner (CLF-C02)</strong> tem{" "}
          {OFFICIAL_QUESTION_COUNT} questões em {OFFICIAL_MINUTES} minutos. A nota
          vai de 100 a 1000 e o corte de aprovação é {PASS_SCORE}. As questões são
          de escolha única ou de múltipla resposta.
        </p>

        {/* Domínios e pesos */}
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold text-zinc-900">Os 4 domínios</h2>
          <div className="space-y-2">
            {AREA_ORDER.map((d) => {
              const style = AREAS[d];
              return (
                <div
                  key={d}
                  className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-surface p-3"
                >
                  <span className={cx("h-2.5 w-2.5 shrink-0 rounded-full", style.dot)} aria-hidden />
                  <span className="min-w-0 flex-1 text-sm font-medium text-zinc-800">
                    {style.label}
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-zinc-500">
                    {style.weight}%
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Seções de referência */}
        {SECOES.map((secao) => (
          <section key={secao.titulo} className="mt-8">
            <h2 className="mb-3 text-lg font-semibold text-zinc-900">{secao.titulo}</h2>
            <dl className="space-y-2">
              {secao.itens.map((item) => (
                <div
                  key={item.termo}
                  className="rounded-xl border border-zinc-200 bg-surface p-4"
                >
                  <dt className="text-sm font-semibold text-zinc-900">{item.termo}</dt>
                  <dd className="mt-0.5 text-sm leading-relaxed text-zinc-600">{item.texto}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        <p className="mt-8 text-xs text-zinc-400">
          Guia em evolução: mais conteúdo por domínio e serviço será adicionado.
        </p>

        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          Praticar com um simulado
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </main>

      <SiteFooter />
    </div>
  );
}
