import { useLogto } from "@logto/react";
import { CloudIcon, MonitorIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSignIn } from "@/lib/auth";
import mikan from "@/assets/img/mikan-show.png";
import postcard from "@/assets/img/postcard.png";

const START = "/addresses";

function StartDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const signIn = useSignIn();
  const navigate = useNavigate();
  const choice = "h-auto w-full justify-start gap-3 px-4 py-3 text-left whitespace-normal";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>はじめかたを選んでください</DialogTitle>
          <DialogDescription>あとからいつでもログインできます。</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Button className={choice} onClick={() => signIn(START)}>
            <CloudIcon data-icon="inline-start" />
            <span className="flex flex-col gap-0.5">
              <span>ログインして使う</span>
              <span className="text-xs font-normal opacity-80">
                住所録をアカウントに保存して、ほかの端末と同期します
              </span>
            </span>
          </Button>
          <Button variant="outline" className={choice} onClick={() => void navigate(START)}>
            <MonitorIcon data-icon="inline-start" />
            <span className="flex flex-col gap-0.5">
              <span>ログインせずに使う</span>
              <span className="text-xs font-normal text-muted-foreground">
                データはこのブラウザだけに保存されます
              </span>
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** The character holding a postcard, cropped from the wide transparent render. */
function Hero() {
  const reduceMotion = useReducedMotion();
  return (
    <div className="relative mx-auto aspect-[880/1020] w-full max-w-xs overflow-hidden mask-b-from-75% md:max-w-md">
      <img
        src={mikan}
        alt=""
        draggable={false}
        className="absolute max-w-none select-none"
        style={{ width: "218.2%", left: "-59.1%", top: "-5.9%" }}
      />
      <motion.img
        src={postcard}
        alt="宛名を印刷したはがき"
        draggable={false}
        className="absolute rounded-sm shadow-[0_0_24px] shadow-primary ring-4 ring-primary select-none"
        style={{ width: "24%", left: "71%", top: "44%", rotate: -6 }}
        animate={reduceMotion ? undefined : { y: ["0%", "-6%", "0%"] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

export function Landing() {
  const { isAuthenticated } = useLogto();
  const [open, setOpen] = useState(false);

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <Hero />
      <div className="flex flex-col items-center gap-6 text-center md:items-start md:text-start">
        <div className="flex flex-col gap-2">
          <p className="text-xl font-bold text-primary md:text-2xl">Webでカンタン！</p>
          <h1 className="text-5xl font-bold md:text-7xl">宛名印刷</h1>
        </div>
        {isAuthenticated ? (
          <Button size="lg" render={<Link to={START} />} nativeButton={false}>
            はじめる
          </Button>
        ) : (
          <Button size="lg" onClick={() => setOpen(true)}>
            はじめる
          </Button>
        )}
        <p className="text-sm text-muted-foreground">
          会員登録不要！年賀ハガキ・通常ハガキの両方に対応
        </p>
      </div>
      <StartDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
