// S1в: права — одно место (ADR 0003 §4, docs/AUTHZ.md). Здесь — чистая часть (типы, can); вход в ручку — "@/lib/authz/server".
export * from "./types";
export { can, DANGEROUS, familyVerdict, VERDICT_MESSAGE, type FamilyAccess } from "./can";
