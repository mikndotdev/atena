import { useLogto } from "@logto/react";
import { useState, type ReactNode } from "react";

export function AuthReady({ children }: { children: ReactNode }) {
  const { isLoading } = useLogto();
  const [ready, setReady] = useState(false);
  if (!ready && !isLoading) setReady(true);
  return ready ? children : null;
}
