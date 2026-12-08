"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { commonError } from "@/lib/loadError";

// Figma W-E3 · W-E4
export default function LoadError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // 화면이 뜬 뒤에 연결이 돌아와도 안내가 바뀌지 않게 처음 값을 쓴다
  const [kind] = useState(() => commonError(error));
  const queryClient = useQueryClient();

  // 다시 시도하거나 다른 메뉴로 갔다 오면 실패한 요청을 다시 보내게 한다
  // 실패한 쿼리를 지워 두면 다음에 그 화면이 뜰 때 새로 요청한다
  useEffect(() => {
    queryClient.removeQueries({
      predicate: (q) => q.state.status === "error" && !q.getObserversCount(),
    });
  }, [queryClient]);

  // 요청 실패가 아닌 에러(화면 버그)는 Next 기본 오류 화면에 맡긴다
  if (kind === undefined) throw error;

  return (
    <div className="flex h-screen gap-4 p-4">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <TopBar title="오류" />
        <main className="flex flex-1 p-2">
          <div
            role="alert"
            className="glass flex flex-1 flex-col items-center justify-center gap-3 rounded-xl [--glass-from:0.78] [--glass-to:0.4] px-8 py-12"
          >
            <span
              aria-hidden
              className="bg-sunken text-display-md text-fg-secondary flex size-12 items-center justify-center rounded-full"
            >
              !
            </span>
            <h2 className="text-title-lg">
              {kind === "offline"
                ? "인터넷 연결이 끊겼어요"
                : "일시적인 오류가 생겼어요"}
            </h2>
            <p className="text-body text-fg-secondary text-center">
              {kind === "offline" ? (
                "연결을 확인한 뒤 다시 시도해 주세요."
              ) : (
                <>
                  서버가 응답하지 않아요. 잠시 후 다시 시도해 주세요.
                  <br />
                  계속되면 개발팀에 알려 주세요 · 오류 코드 {kind}
                </>
              )}
            </p>
            <Button type="button" onClick={() => retry()}>
              다시 시도
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}
