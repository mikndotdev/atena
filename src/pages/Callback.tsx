import { useHandleSignInCallback } from "@logto/react";
import { useNavigate } from "react-router";
import { MikanLoading } from "@/components/MikanLoading";
import { takeReturnTo } from "@/lib/auth";

export function Callback() {
  const navigate = useNavigate();
  const { isLoading, error } = useHandleSignInCallback(() => {
    navigate(takeReturnTo(), { replace: true });
  });

  return (
    <div
      className="flex min-h-svh items-center justify-center"
      role="status"
      aria-label={isLoading ? "ログインしています" : undefined}
    >
      {isLoading && <MikanLoading className="size-16" />}
      {error && <p>ログインに失敗しました：{error.message}</p>}
    </div>
  );
}
