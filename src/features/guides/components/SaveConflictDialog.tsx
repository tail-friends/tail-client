import Button from "@/components/Button";
import Dialog from "@/components/Dialog";
import { formatSavedAt, type Guide } from "../data";

// Figma W-4h 다른 운영자가 먼저 저장
export default function SaveConflictDialog({
  latest,
  onLoad,
  onOverwrite,
}: {
  latest: Guide;
  onLoad: () => void;
  onOverwrite: () => void;
}) {
  return (
    <Dialog
      title="다른 운영자가 먼저 저장했어요"
      message={
        <>
          {latest.savedAt && `${formatSavedAt(latest.savedAt)}에 `}다른 운영자가{" "}
          {latest.name} 가이드를 저장했어요.
          <br />
          지금 저장하면 그 내용을 덮어써요.
        </>
      }
    >
      <Button variant="ghost" onClick={onLoad}>
        최신 내용 불러오기
      </Button>
      <Button variant="danger" onClick={onOverwrite}>
        내 내용으로 덮어쓰기
      </Button>
    </Dialog>
  );
}
