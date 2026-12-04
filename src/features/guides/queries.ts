import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchGuides, saveGuide } from "./api";
import type { Content, Guide } from "./data";

export const useGuides = () =>
  useQuery({
    queryKey: ["guides"],
    queryFn: fetchGuides,
    // 대시보드(useStats)처럼 실패하면 기다리지 않고 바로 실패로 둔다.
    // 다시 시도하면 종 수만큼 요청이 또 나가는 것도 막는다
    retry: false,
    // 창에 돌아오거나 화면에 다시 들어올 때마다 종 수만큼 다시 불러오지 않게 5분은 새것으로 본다
    staleTime: 5 * 60 * 1000,
  });

// 서버에서 받은 가이드 하나를 목록 캐시에 넣는다
export function useSetGuide() {
  const queryClient = useQueryClient();
  return (guide: Guide) =>
    queryClient.setQueryData<Guide[]>(["guides"], (list) =>
      list?.map((g) => (g.id === guide.id ? guide : g)),
    );
}

// 저장한 가이드를 목록 캐시에도 넣어, 다른 화면에 갔다 와도 저장한 내용이 보이게 한다
export function useSaveGuide() {
  return useMutation({
    mutationFn: ({
      id,
      content,
      baseSavedAt,
    }: {
      id: number;
      content: Content;
      baseSavedAt?: string | null;
    }) => saveGuide(id, content, baseSavedAt),
    onSuccess: useSetGuide(),
  });
}
