export const sections = ["습성", "먹이", "환경", "건강"] as const;

export type Section = (typeof sections)[number];
export type Content = Record<Section, string>;

export type Guide = {
  id: number;
  name: string;
  content: Content;
  // 작성 전이면 없다. "2026.10.20" 형식
  updatedAt?: string;
  // 서버가 마지막으로 저장한 시각(ISO). 저장할 때 보내 그 사이 다른 저장이 있었는지 확인한다
  savedAt?: string | null;
};

const savedAtFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// "2026-10-21T05:02:00Z" → "10월 21일 14:02" (한국 시각)
export const formatSavedAt = (savedAt: string) =>
  savedAtFormat.format(new Date(savedAt));
