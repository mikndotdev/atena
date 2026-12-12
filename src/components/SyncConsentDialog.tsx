import { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

const PRIVACY_POLICY_URL = "https://docs.mikn.dev/legal/privacy";

export function SyncConsentDialog({
  open,
  onAllow,
  onSignOut,
}: {
  open: boolean;
  onAllow: () => Promise<void>;
  onSignOut: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const allow = async () => {
    setPending(true);
    setFailed(false);
    try {
      await onAllow();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>住所データの同期</AlertDialogTitle>
          <AlertDialogDescription>
            同期を有効にすると、この端末の住所データが当社のサーバーに保存され、同じアカウントでログインした他の端末と共有されます。データは
            <a href={PRIVACY_POLICY_URL} target="_blank" rel="noreferrer" className="underline">
              プライバシーポリシー
            </a>
            に従って取り扱われます。
          </AlertDialogDescription>
          <AlertDialogDescription>
            同期しない場合はログアウトしてください。データはこの端末にのみ保存されます。
          </AlertDialogDescription>
          {failed && (
            <AlertDialogDescription className="text-destructive">
              同期を有効にできませんでした。もう一度お試しください。
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" onClick={onSignOut} disabled={pending}>
            ログアウト
          </Button>
          <Button onClick={allow} disabled={pending}>
            同期を許可
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
