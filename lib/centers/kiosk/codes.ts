import "server-only";
// Ц4 (docs/v3/CENTERS.md §3.3, §12.2, угроза У6): коды планшета и волонтёра. В базе — только HMAC с AUTH_PEPPER; у кода волонтёра внутри
// подписи ещё id центра, поэтому одинаковые «4821» двух центров хранятся разными строками, а база без ключа не перебирается.
import { createHmac, randomInt } from "node:crypto";
import { authEnv } from "@/lib/auth/config";
import { CENTER } from "@/lib/centers/settings";

/** Без I, L, O, 0 и 1: код читают с экрана и набирают на другом устройстве. */
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const TABLET_CODE_LENGTH = 8;

/** Кириллица, которая выглядит как латиница: на планшете центра открыта русская клавиатура. */
const LOOKALIKE: Record<string, string> = { А: "A", В: "B", Е: "E", К: "K", М: "M", Н: "H", Р: "P", С: "C", Т: "T", У: "Y", Х: "X" };

/** Ключ подписи кодов; вход по почте не настроен — кодов нет. */
export function codeKey(): string | null {
  const a = authEnv();
  return a.ok ? a.keys.pepper : null;
}

export function newTabletCode(): string {
  return Array.from({ length: TABLET_CODE_LENGTH }, () => LETTERS[randomInt(LETTERS.length)]).join("");
}

/** «abcd-2345» → «ABCD2345»; не похоже на код — null. */
export function cleanTabletCode(input: string): string | null {
  const code = [...input.toUpperCase()].map((c) => LOOKALIKE[c] ?? c).join("").replace(/[^A-Z0-9]/g, "");
  return code.length === TABLET_CODE_LENGTH && [...code].every((c) => LETTERS.includes(c)) ? code : null;
}

/** На экране код читается двумя группами: «ABCD 2345». */
export const showTabletCode = (code: string): string => `${code.slice(0, 4)} ${code.slice(4)}`;

/** 0000 и 1234 угадывают первыми. */
const weak = (code: string) => new Set(code).size === 1 || "01234567890".includes(code) || "09876543210".includes(code);

export function newVolunteerCode(): string {
  for (;;) {
    const code = String(randomInt(10 ** CENTER.volunteerCodeLength)).padStart(CENTER.volunteerCodeLength, "0");
    if (!weak(code)) return code;
  }
}

export const isVolunteerCode = (code: string): boolean => /^\d+$/.test(code) && code.length === CENTER.volunteerCodeLength;

const mac = (key: string, text: string) => createHmac("sha256", key).update(text).digest("hex");
export const tabletCodeHmac = (key: string, code: string): string => mac(key, `tablet-code|${code}`);
export const volunteerCodeHmac = (key: string, orgId: string, code: string): string => mac(key, `volunteer-code|${orgId}|${code}`);
