import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { afterEach, expect, test, vi } from "vitest";
import { setServer } from "@/test/fakeServer";
import { api } from "./api";
import { commonError, loadQuery } from "./loadError";

afterEach(() => vi.restoreAllMocks());

const failure = (status: number) => {
  setServer(() => [status, {}]);
  return api.get("/admin/stats").catch((e: unknown) => e);
};

test("5xx는 상태 코드, 4xx와 그 밖의 에러는 화면별 실패 화면", async () => {
  expect(commonError(await failure(500))).toBe(500);
  expect(commonError(await failure(503))).toBe(503);
  expect(commonError(await failure(404))).toBeUndefined();
  expect(commonError(new Error("render"))).toBeUndefined();
});

test("응답이 없으면 브라우저가 오프라인일 때만 연결 끊김", async () => {
  const { AxiosError } = await import("axios");
  const noResponse = new AxiosError("Network Error");
  expect(commonError(noResponse)).toBeUndefined();
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  expect(commonError(noResponse)).toBe("offline");
});

test("받은 값이 있으면 갱신이 실패해도 공통 오류 화면으로 보내지 않는다", async () => {
  const error = await failure(500);
  expect(loadQuery.throwOnError(error, { state: { data: undefined } })).toBe(
    true,
  );
  expect(loadQuery.throwOnError(error, { state: { data: {} } })).toBe(false);
});

test("오프라인이어도 요청을 미루지 않고 실패한다", async () => {
  const { onlineManager } = await import("@tanstack/react-query");
  onlineManager.setOnline(false);
  const observer = new QueryObserver(new QueryClient(), {
    ...loadQuery,
    queryKey: ["x"],
    queryFn: () => Promise.reject(new Error("offline")),
  });
  const unsubscribe = observer.subscribe(() => {});
  await vi.waitFor(() =>
    expect(observer.getCurrentResult().isError).toBe(true),
  );
  unsubscribe();
  onlineManager.setOnline(true);
});
