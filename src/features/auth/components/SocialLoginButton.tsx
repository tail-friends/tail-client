"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { canLogin, startLogin } from "../api";

const providers = {
  apple: {
    label: "Apple로 계속하기",
    className: "bg-[#111] text-white",
    iconLeft: "left-5.5",
  },
  kakao: {
    label: "카카오로 계속하기",
    className: "bg-[#fee500] text-fg",
    iconLeft: "left-5.5",
  },
  google: {
    label: "Google로 계속하기",
    className: "border-line text-fg border bg-white",
    iconLeft: "left-5.25",
  },
};

// Figma Button/Social. 웹에서 연결하지 않은 방식(애플)은 비활성으로 보인다
export default function SocialLoginButton({
  provider,
}: {
  provider: keyof typeof providers;
}) {
  const { label, className, iconLeft } = providers[provider];
  const [pending, setPending] = useState(false);

  // 뒤로 가기로 돌아오면 브라우저가 로딩 중인 화면을 그대로 되살린다
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => e.persisted && setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  return (
    <button
      type="button"
      disabled={!canLogin(provider) || pending}
      aria-busy={pending}
      onClick={() => {
        if (!canLogin(provider)) return;
        setPending(true);
        startLogin(provider);
      }}
      className={`text-button enabled:hover:brightness-95 enabled:active:scale-[0.98] enabled:active:brightness-90 focus-visible:outline-primary relative flex h-12.5 w-full cursor-pointer items-center justify-center rounded-full transition duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {pending ? (
        <span
          className={`absolute size-4.5 animate-spin rounded-full border-2 border-current border-t-transparent ${iconLeft}`}
        />
      ) : (
        <Image
          src={`/icons/${provider}.svg`}
          alt=""
          width={18}
          height={18}
          className={`absolute size-4.5 ${iconLeft}`}
        />
      )}
      {pending ? "연결 중…" : label}
    </button>
  );
}
