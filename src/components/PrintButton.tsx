import { type ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import printInstructions from "@/assets/img/print-instructions.png";

const SEEN_KEY = "atena:print-instructions-seen";

/** Opens the print dialog; the first time, explains the print settings before it. */
export function PrintButton(props: Omit<ComponentProps<typeof Button>, "onClick">) {
  const [open, setOpen] = useState(false);

  const print = () => {
    if (localStorage.getItem(SEEN_KEY)) window.print();
    else setOpen(true);
  };

  const continueToPrint = () => {
    localStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
    // Let the dialog close before the browser's print dialog blocks the page.
    setTimeout(() => window.print(), 200);
  };

  return (
    <>
      <Button {...props} onClick={print} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>印刷の前に</DialogTitle>
            <DialogDescription>
              次の画面で「カラー」を「白黒」に、「用紙サイズ」を「はがき」にしてから印刷してください。
            </DialogDescription>
          </DialogHeader>
          <img
            src={printInstructions}
            alt="印刷画面の例。カラーが白黒、用紙サイズがはがきになっている"
            className="w-full rounded-lg border"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              キャンセル
            </Button>
            <Button onClick={continueToPrint}>続ける</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
