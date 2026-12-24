// Р5а (ROD.md §10.8): в Production rod_v1 и rod_discount не работают, чем их ни включай, пока нет ROD_LEGAL_OK.
import { afterEach, describe, expect, it, vi } from "vitest";
import { envFlags, flagsOnEnv, isLegalHold, isOn, legalYes, valuesFor, type EnvFlags } from "./core";
import { FLAG_NAMES, FLAGS, type FlagName } from "./registry";
import type { FlagInfo } from "./info";

vi.mock("server-only", () => ({}));

const ROD: FlagName[] = ["rod_v1", "rod_discount"];

describe("защита от случайного включения", () => {
  it("закрыты ровно эти два флага", () => {
    expect(FLAG_NAMES.filter((n) => (FLAGS[n] as FlagInfo).legal).sort()).toEqual([...ROD].sort());
  });

  it.each(ROD)("%s: в Production не включают ни FLAGS_ON, ни «*», ни labs, ни предпросмотр", (name) => {
    for (const on of [undefined, "", "none", name, `x, ${name}`, "*", `*,${name}`]) {
      for (const ok of [undefined, "", " ", "0", "false", "no", "off", "нет", "скоро"]) {
        const e = envFlags("production", on, ok);
        for (const ctx of [undefined, { labs: [name] }, { labs: [name], preview: [name] }]) {
          expect(isOn(name, e, ctx), `${on} / ${ok}`).toBe(false);
          expect(valuesFor(e, ctx)[name]).toBe(false);
        }
        expect(flagsOnEnv(e)).not.toContain(name);
        expect(isLegalHold(name, e)).toBe(true);
      }
    }
  });

  it.each(ROD)("%s: и пометка «всем» (everyone, v2plus) в Production его не откроет", (name) => {
    const info = FLAGS[name] as FlagInfo;
    try {
      info.everyone = true;
      info.v2plus = true;
      expect(isOn(name, envFlags("production", "*"), { labs: [name] })).toBe(false);
      expect(isOn(name, envFlags("production", undefined, "1"))).toBe(true);
    } finally {
      delete info.everyone;
      delete info.v2plus;
    }
  });

  it.each(ROD)("%s: ROD_LEGAL_OK сам ничего не включает, только снимает запрет", (name) => {
    expect(isOn(name, envFlags("production", undefined, "1"))).toBe(false);
    for (const ok of ["1", "true", " YES "]) expect(isOn(name, envFlags("production", name, ok))).toBe(true);
    expect(legalYes("1")).toBe(true);
  });

  it("окружение собрано руками и про юриста не сказано — закрыто", () => {
    const e: EnvFlags = { all: true, names: new Set(ROD), source: "FLAGS_ON" };
    for (const n of ROD) expect(isOn(n, e, { labs: [n] })).toBe(false);
  });

  it("staging и локально — как у остальных флагов; прочие флаги защита не трогает", () => {
    for (const n of ROD) {
      expect(isOn(n, envFlags("preview", "*"))).toBe(true);
      expect(isOn(n, envFlags("development", undefined))).toBe(true);
      expect(isOn(n, envFlags("preview", "none"))).toBe(false);
    }
    expect(isOn("family_tree", envFlags("production", "family_tree"))).toBe(true);
  });
});

describe("flag() на сервере", () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it("Production читает ROD_LEGAL_OK из окружения", async () => {
    const { flag, flagsOn, flagValues } = await import("./index");
    process.env.VERCEL_ENV = "production";
    process.env.FLAGS_ON = "*";
    delete process.env.ROD_LEGAL_OK;
    for (const n of ROD) {
      expect(flag(n, { labs: [n] })).toBe(false);
      expect(flagsOn()).not.toContain(n);
      expect(flagValues({ labs: [n] })[n]).toBe(false);
    }
    process.env.ROD_LEGAL_OK = "1";
    for (const n of ROD) expect(flag(n)).toBe(true);
  });
});
