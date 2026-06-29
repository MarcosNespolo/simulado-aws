import "server-only";
import type { Question } from "./types";
import clf from "@/data/questions/clf.json";

/**
 * Pool de questões do CLF-C02, carregada do JSON versionado no repo.
 * Por ora é um mock pequeno para exercitar os mecanismos; o banco completo
 * é gerado depois (ver scripts/ e o plano).
 */
export const POOL: Question[] = clf as unknown as Question[];
