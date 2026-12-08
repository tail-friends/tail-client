import { useQuery } from "@tanstack/react-query";
import { loadQuery } from "@/lib/loadError";
import { getStats } from "./api";

// 종 화면 숨기기 확인창도 개체 수를 위해 같은 캐시를 쓴다
export const useStats = (options?: {
  enabled?: boolean;
  throwOnError?: boolean;
}) =>
  useQuery({
    queryKey: ["admin", "stats"],
    queryFn: getStats,
    ...loadQuery,
    // 화면 문구("10분마다 갱신")와 맞춘다
    refetchInterval: 10 * 60 * 1000,
    ...options,
  });
