import { expect, test } from "vitest";
import { withObject } from "./josa";

test("받침에 맞춰 을/를, 한글이 아니면 을(를)", () => {
  expect(withObject("콘 스네이크")).toBe("콘 스네이크를");
  expect(withObject("레오파드 게코")).toBe("레오파드 게코를");
  expect(withObject("볼 파이톤")).toBe("볼 파이톤을");
  expect(withObject("Gecko")).toBe("Gecko을(를)");
  expect(withObject("게코 2")).toBe("게코 2을(를)");
  expect(withObject("")).toBe("을(를)");
});
