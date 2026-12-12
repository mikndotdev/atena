import { useLogto } from "@logto/react";

const RETURN_KEY = "atena:return-to";

export function useSignIn() {
  const { signIn } = useLogto();
  return (returnTo = window.location.pathname) => {
    sessionStorage.setItem(RETURN_KEY, returnTo);
    void signIn(`${window.location.origin}/callback`);
  };
}

export function takeReturnTo() {
  const returnTo = sessionStorage.getItem(RETURN_KEY) ?? "/";
  sessionStorage.removeItem(RETURN_KEY);
  return returnTo;
}
