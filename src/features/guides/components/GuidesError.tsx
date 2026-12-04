import Button from "@/components/Button";

// Figma W-4g
// shortcut: 목록과 가이드를 한 번에 불러와서 실패하면 종 목록은 비워 둔다, 따로 불러오게 되면 시안처럼 목록을 보여 줌
export default function GuidesError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-1 gap-4 p-2">
      <section className="glass flex w-60 shrink-0 flex-col rounded-xl [--glass-angle:107deg] [--glass-from:0.78] [--glass-to:0.4] px-3 py-4.5">
        <h2 className="text-button px-2.5">종 선택</h2>
      </section>
      <section className="glass flex min-w-0 flex-1 flex-col gap-3.5 rounded-xl [--glass-angle:126deg] [--glass-from:0.78] [--glass-to:0.4] px-6 py-5.5">
        <h2 className="text-display-md">가이드</h2>
        <div
          role="alert"
          className="flex h-90 shrink-0 flex-col items-center justify-center gap-3 rounded-xl border border-white px-8 py-12"
        >
          <span
            aria-hidden
            className="bg-sunken text-display-md text-fg-secondary flex size-12 items-center justify-center rounded-full"
          >
            !
          </span>
          <p className="text-title-lg">가이드를 불러오지 못했어요</p>
          <p className="text-body text-fg-secondary">
            잠시 후 다시 시도해 주세요. 저장된 가이드는 그대로예요.
          </p>
          <Button type="button" onClick={onRetry}>
            다시 불러오기
          </Button>
        </div>
        <div className="mt-auto flex items-center gap-2.5">
          <p className="text-caption text-fg-tertiary flex-1">
            불러오지 못했어요
          </p>
          <Button variant="ghost" disabled className="w-20">
            되돌리기
          </Button>
          <Button disabled className="w-14.5">
            저장
          </Button>
        </div>
      </section>
      <aside className="w-80 shrink-0">
        <h2 className="text-button">앱 카드 미리보기</h2>
      </aside>
    </div>
  );
}
