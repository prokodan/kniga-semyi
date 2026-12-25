// П1 (#2064, флаг kin_one_screen): согласие и запись голоса родного — на одном экране; кнопка записи закрыта, пока не всё заполнено.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Recorder } from "@/components/recorder/Recorder";
import { I18nProvider } from "@/lib/i18n/client";
import { VoiceRecordFlow } from "./[token]/VoiceRecordFlow";

const ru = (children: React.ReactNode) => renderToStaticMarkup(h(I18nProvider, { locale: "ru", enabled: true, children }));
const flow = (oneScreen?: boolean) => ru(h(VoiceRecordFlow, { token: "tok", max: 5, left: 5, relations: ["granddaughter", "other"], oneScreen }));

describe("голос родного: один экран", () => {
  it("флаг выключен — согласие и «Дальше», записи на экране нет", () => {
    expect(flow()).toBe(flow(false));
    expect(flow()).toContain('data-testid="voice-next"');
    expect(flow()).not.toContain('data-testid="voice-record"');
  });

  it("флаг включён — запись под согласием, «Дальше» нет; галочка заранее не стоит", () => {
    const on = flow(true);
    expect(on).toContain('data-testid="voice-agree"');
    expect(on).toContain('data-testid="voice-record"');
    expect(on).not.toContain('data-testid="voice-next"');
    expect(on).not.toContain("checked");
  });

  it("Recorder: locked — кнопки записи и файла не нажать, причина названа; без locked разметка прежняя", () => {
    for (const v3 of [true, false]) {
      const base = { maxSec: 60, onSend: async () => {}, sendLabel: "Отправить", v3 };
      const locked = ru(h(Recorder, { ...base, locked: "Отметьте согласие" }));
      expect(locked).toContain("Отметьте согласие");
      expect(locked).toMatch(/<button[^>]*disabled=""/);
      const open = ru(h(Recorder, base));
      expect(open).toBe(ru(h(Recorder, { ...base, locked: null })));
      expect(open).not.toContain("record-locked");
    }
  });
});
