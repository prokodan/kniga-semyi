// Ф1: шесть вымышленных аккаунтов на staging для заходов Данила (docs/qa/DANIL.md). ИИ не зовёт, 0 $. Общий хвост адресов случайный;
// в журнал уходит только зашифрованным открытым ключом, адреса целиком Данил получает в чате. Книг не создаёт.
import { constants, createPublicKey, publicEncrypt, randomBytes } from "node:crypto";
import { osmotr } from "../stand";

const KEY = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuZvoxpMh5doPYI6539vjGee1e1JkfmWRm1W3BiS5KBFidQkRB8OIYAykSffiaylQKhYvEGUP+JQpp0HcGW0KjJcm/K00lCVvd5De52tA93VeIDCXnSbvO4cjqjmLUDzN7A14GgygChqNTCHiKvLyEBij9Z0pFOSzfzn5jrzYyELlrtiR55d3srTj9Itl6gIJZaItKjL0toLYskwP/Q5xo1sbi8eE53PXBP2s9jPPk+W7n41r4HoCyrczZ0kpbzEfd6dDx6ZKEylP/tYXLuwIaj2xM5TUX68jx2ziKXmt2TEWVsv9jtX7Ya+tlVYCt2ZMoCA7hOAIf2BxO8wRXV5D2wIDAQAB";
const KTO = ["semya", "rod-a", "rod-b", "centr", "sotrudnik", "chitatel"];

osmotr("Аккаунты для заходов", { role: "владелец", places: ["staging-live"], timeoutMin: 10 }, async ({ osm }) => {
  const hvost = randomBytes(4).toString("hex");
  osm.secret(hvost);
  for (const kto of KTO) {
    const email = `zahod-${kto}-${hvost}@example.com`;
    osm.secret(email);
    await osm.step(`Вход: ${kto}`, async () => {
      const okno = await osm.person();
      await osm.login(email, okno);
      await okno.close();
    });
  }
  const key = createPublicKey({ key: Buffer.from(KEY, "base64"), format: "der", type: "spki" });
  const shifr = publicEncrypt({ key, padding: constants.RSA_PKCS1_OAEP_PADDING }, Buffer.from(hvost)).toString("hex");
  // длинные строки стенд вырезает из журнала — печатаем кусками по 8 знаков
  shifr.match(/.{1,8}/g)!.forEach((k, i) => console.log(`F1-HVOST ${i} ${k.match(/.{1,4}/g)!.join("-")}`));
});
