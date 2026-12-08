"use client";

import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import Button from "@/components/Button";
import Dialog from "@/components/Dialog";
import Toast from "@/components/Toast";
import { fetchGuide } from "../api";
import { sections, type Content, type Guide, type Section } from "../data";
import { useGuides, useSaveGuide, useSetGuide } from "../queries";
import AppCardPreview from "./AppCardPreview";
import GuideEditor from "./GuideEditor";
import GuidesError from "./GuidesError";
import SpeciesList from "./SpeciesList";
import SaveConflictDialog from "./SaveConflictDialog";

export default function GuidesManager() {
  const { data, isError, refetch } = useGuides();
  // 이미 받은 목록이 있으면 갱신이 실패해도 편집 화면(고치던 내용)을 그대로 둔다
  if (isError && !data) return <GuidesError onRetry={() => refetch()} />;
  // shortcut: 불러오는 중 화면은 시안이 없어 비워 둔다, 시안 나오면 추가
  return data?.length ? <Editor guides={data} /> : null;
}

// 목록은 쿼리 캐시 값을 그대로 쓰고, 고치는 중인 내용만 edit로 따로 둔다.
// savedAt은 고치기 시작한 때의 값이라, 그 뒤에 목록을 다시 불러와도 바뀌지 않는다
function Editor({ guides }: { guides: Guide[] }) {
  const { mutateAsync, isPending } = useSaveGuide();
  const [selectedId, setSelectedId] = useState(guides[0].id);
  const [edit, setEdit] = useState<{
    id: number;
    content: Content;
    savedAt?: string | null;
  }>();
  // 저장이 409로 막혔을 때 서버에 있는 가이드
  const [conflict, setConflict] = useState<Guide>();
  const setGuide = useSetGuide();
  const [pendingId, setPendingId] = useState<number>();
  const [toast, setToast] = useState<{
    tone: "success" | "error";
    text: string;
  }>();

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(undefined), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  const guide = guides.find((g) => g.id === selectedId)!;
  const draft = edit?.content ?? guide.content;
  const dirty = sections.some((s) => draft[s] !== guide.content[s]);

  function select(id: number) {
    setSelectedId(id);
    setEdit(undefined);
    setConflict(undefined);
    setPendingId(undefined);
  }

  function change(section: Section, value: string) {
    setEdit((e) => ({
      id: selectedId,
      savedAt: e ? e.savedAt : guide.savedAt,
      content: { ...(e?.content ?? guide.content), [section]: value },
    }));
  }

  async function save(baseSavedAt = edit?.savedAt) {
    // 저장 중에 다시 누르면 요청이 두 번 가지 않게 막는다
    if (isPending) return;
    setConflict(undefined);
    // 수정 날짜와 내용은 서버가 저장한 값으로 맞춘다 (useSaveGuide가 캐시를 바꾼다)
    try {
      const saved = await mutateAsync({
        id: selectedId,
        content: draft,
        baseSavedAt,
      });
      // 저장하는 동안 더 고친 내용은 남기고, 방금 저장한 가이드를 기준으로 삼는다
      setEdit((e) => {
        if (e?.id !== saved.id) return e;
        return sections.some((s) => e.content[s] !== draft[s])
          ? { ...e, savedAt: saved.savedAt }
          : undefined;
      });
      setToast({ tone: "success", text: `${guide.name} 가이드를 저장했어요` });
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        try {
          setConflict(await fetchGuide(selectedId));
          return;
        } catch {
          // 최신 가이드를 못 불러오면 아래 저장 실패 안내를 보여 준다
        }
      }
      // edit는 건드리지 않아 고친 내용이 그대로 남는다
      setToast({
        tone: "error",
        text: "저장하지 못했어요 · 고친 내용은 그대로예요",
      });
    }
  }

  function loadLatest(latest: Guide) {
    setGuide(latest);
    setEdit(undefined);
    setConflict(undefined);
  }

  const pending = guides.find((g) => g.id === pendingId);

  return (
    <div className="flex flex-1 gap-4 p-2">
      <SpeciesList
        guides={guides}
        selectedId={selectedId}
        onSelect={(id) =>
          id === selectedId ? undefined : dirty ? setPendingId(id) : select(id)
        }
      />
      <GuideEditor
        name={guide.name}
        content={draft}
        status={dirty ? "dirty" : guide.updatedAt ? "saved" : "empty"}
        updatedAt={guide.updatedAt}
        onChange={change}
        onRevert={() => setEdit(undefined)}
        onSave={() => save()}
      />
      <AppCardPreview name={guide.name} content={draft} />
      {pending && (
        <Dialog
          title="저장하지 않은 내용이 있어요"
          message={
            <>
              {pending.name}으로 바꾸면 {guide.name} 가이드에서
              <br />
              고친 내용이 사라져요.
            </>
          }
        >
          <Button variant="ghost" onClick={() => setPendingId(undefined)}>
            계속 편집
          </Button>
          <Button variant="danger" onClick={() => select(pending.id)}>
            저장 안 하고 이동
          </Button>
        </Dialog>
      )}
      {conflict?.id === selectedId && (
        <SaveConflictDialog
          latest={conflict}
          onLoad={() => loadLatest(conflict)}
          onOverwrite={() => save(conflict.savedAt)}
        />
      )}
      {toast && (
        <Toast tone={toast.tone} position="top-[1.65625rem] left-211">
          {toast.text}
        </Toast>
      )}
    </div>
  );
}
