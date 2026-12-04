import { isAxiosError } from "axios";

// 공통 오류 화면(app/error.tsx)의 종류. "offline"은 W-E4, 숫자(5xx 상태 코드)는 W-E3.
// undefined면 화면마다 있는 실패 화면(W-2a · W-3j · W-4g)이 맡는다
export function commonError(error: unknown) {
  if (!isAxiosError(error)) return;
  const status = error.response?.status;
  if (status === undefined) return navigator.onLine ? undefined : "offline";
  return status >= 500 ? status : undefined;
}

// 화면을 처음 불러오는 쿼리의 공통 설정
export const loadQuery = {
  // 실패하면 기다리지 않고 바로 오류 화면을 띄운다. 다시 시도는 화면의 버튼으로 한다
  retry: false,
  // 기본값은 오프라인이면 요청을 미뤄 빈 화면에 멈추므로, 바로 보내서 실패하게 한다
  networkMode: "always",
  // 이미 받은 값이 있으면 자동 갱신이 실패해도 화면을 바꾸지 않는다
  throwOnError: (error: unknown, query: { state: { data: unknown } }) =>
    query.state.data === undefined && commonError(error) !== undefined,
} as const;
