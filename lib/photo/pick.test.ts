// #1966 / #1940: снимок, который браузер не открывает, не принимаем — иначе в книге и на планшете значок битой картинки.
import { afterEach, describe, expect, it, vi } from "vitest";
import { pickPhoto } from "./pick";

/** Браузер, в котором картинка открывается (или нет) и ужимается (или нет). */
function browser({ opens, shrinks }: { opens: boolean; shrinks: boolean }) {
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      complete = true;
      naturalWidth = opens ? 4000 : 0;
      naturalHeight = opens ? 3000 : 0;
      decode = () => (opens ? Promise.resolve() : Promise.reject(new Error("EncodingError")));
    },
  );
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({ drawImage: () => undefined }),
    toBlob: (done: (b: Blob | null) => void) => done(shrinks ? new Blob(["jpeg"], { type: "image/jpeg" }) : null),
  };
  vi.stubGlobal("document", { createElement: () => canvas });
  return canvas;
}
const file = (size = 10, type = "image/jpeg") => new File([new Uint8Array(size)], "foto.jpg", { type });

describe("pickPhoto", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("обычный снимок — ужатый, длинная сторона 1280", async () => {
    const canvas = browser({ opens: true, shrinks: true });
    expect(await (await pickPhoto(file()))!.text()).toBe("jpeg");
    expect([canvas.width, canvas.height]).toEqual([1280, 960]);
  });
  it("битый файл с расширением картинки — null, даже маленький", async () => {
    browser({ opens: false, shrinks: true });
    expect(await pickPhoto(file())).toBeNull();
  });
  it("открылся, но не ужался — сам файл, пока он не больше 3,5 МБ", async () => {
    browser({ opens: true, shrinks: false });
    const small = file();
    expect(await pickPhoto(small)).toBe(small);
    expect(await pickPhoto(file(3.6 * 1024 * 1024))).toBeNull();
    expect(await pickPhoto(file(10, "application/pdf"))).toBeNull();
  });
});
