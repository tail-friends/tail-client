import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { sent, setServer } from "@/test/fakeServer";
import GuidesManager from "./components/GuidesManager";

const guide = (savedAt: string, body: string) => ({
  speciesId: 1,
  name: "레오파드 게코",
  savedAt,
  sections: [{ key: "HABIT", body, updatedAt: "2026-10-21" }],
});
const before = "2026-10-20T01:00:00Z";
const after = "2026-10-21T05:02:00Z";

test("다른 운영자가 먼저 저장했으면 확인창에서 불러오거나 덮어쓴다", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  let server = guide(before, "처음");
  setServer(({ url, method, data }) => {
    if (url === "/admin/species")
      return [200, { data: { species: [{ id: 1 }] } }];
    if (method !== "put") return [200, { data: server }];
    const request = JSON.parse(data);
    if (request.baseSavedAt !== server.savedAt) return [409, {}];
    server = guide("2026-10-22T00:00:00Z", request.sections[0].body);
    return [200, { data: server }];
  });

  const root = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(root).render(
      createElement(
        QueryClientProvider,
        { client: new QueryClient() },
        createElement(GuidesManager),
      ),
    ),
  );
  const habit = () => root.querySelector("textarea")!;
  const click = (label: string) =>
    act(async () =>
      [...root.querySelectorAll("button")]
        .find((b) => b.textContent === label)!
        .click(),
    );
  // React가 입력을 알아채도록 원래 value setter로 넣는다
  const type = (value: string) =>
    act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )!.set!.call(habit(), value);
      habit().dispatchEvent(new Event("input", { bubbles: true }));
    });
  const dialog = () => root.querySelector('[role="dialog"]');
  await vi.waitFor(() => expect(habit()).not.toBeNull());

  await type("내 내용");
  server = guide(after, "남의 내용");
  await click("저장");
  await vi.waitFor(() => expect(dialog()).not.toBeNull());
  expect(dialog()!.textContent).toContain(
    "10월 21일 14:02에 다른 운영자가 레오파드 게코 가이드를 저장했어요.",
  );

  await click("최신 내용 불러오기");
  expect(dialog()).toBeNull();
  expect(habit().value).toBe("남의 내용");

  await type("다시 고침");
  server = guide("2026-10-21T06:00:00Z", "또 남의 내용");
  await click("저장");
  await vi.waitFor(() => expect(dialog()).not.toBeNull());
  await click("내 내용으로 덮어쓰기");
  await vi.waitFor(() => expect(server.sections[0].body).toBe("다시 고침"));
  expect(dialog()).toBeNull();
  expect(habit().value).toBe("다시 고침");
  expect(
    sent("/admin/species/1/guide").filter((r) => r.method === "put"),
  ).toHaveLength(3);
});
