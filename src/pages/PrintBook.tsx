import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { Postcard, PostcardPreview } from "@/components/Postcard";
import { PrintSettings, PrintSheet } from "@/components/PrintSettings";
import { Button } from "@/components/ui/button";
import { isBlankAddress } from "@/lib/db";
import { recipientName } from "@/lib/postcard";
import { useDocs } from "@/lib/useDocs";
import { usePrintSettings } from "@/lib/usePrintSettings";

export function PrintBook() {
  const { bookId = "" } = useParams();
  const book = useDocs("books", { id: bookId })?.[0];
  const recipients = useDocs("recipients", { bookId })?.filter((r) => !isBlankAddress(r));
  const settings = usePrintSettings();
  const [page, setPage] = useState(0);

  const count = recipients?.length ?? 0;
  const current = Math.min(page, Math.max(0, count - 1));
  const recipient = recipients?.[current];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" render={<Link to="/print" />} nativeButton={false}>
          <ArrowLeftIcon data-icon="inline-start" />
          印刷メニューへ戻る
        </Button>
      </div>
      <h1 className="text-2xl font-bold">{book?.title}</h1>
      <PrintSettings settings={settings} count={count} />

      {recipients && count === 0 && (
        <p className="text-sm text-muted-foreground">
          この住所録には印刷できる宛先がありません。
          <Link to={`/addresses/${bookId}`} className="underline underline-offset-4">
            住所録を編集
          </Link>
        </p>
      )}

      {count > 0 && (
        <>
          <nav
            aria-label="宛先"
            className="max-h-40 overflow-y-auto rounded-xl border bg-card/40 p-1"
          >
            <ol className="grid gap-0.5 sm:grid-cols-2 lg:grid-cols-3">
              {recipients?.map((r, i) => (
                <li key={r.id}>
                  <Button
                    variant={i === current ? "secondary" : "ghost"}
                    size="sm"
                    aria-current={i === current ? "page" : undefined}
                    className="w-full justify-start"
                    onClick={() => setPage(i)}
                  >
                    <span className="w-6 text-end text-muted-foreground tabular-nums">{i + 1}</span>
                    <span className="truncate">{recipientName(r, settings.honorific)}</span>
                  </Button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="icon"
              aria-label="前の宛先"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <span className="min-w-16 text-center text-sm tabular-nums">
              {current + 1} / {count}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label="次の宛先"
              disabled={current === count - 1}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>

          {recipient && (
            <div className="flex justify-center">
              <PostcardPreview
                template={settings.template}
                recipient={recipient}
                sender={settings.sender}
                honorific={settings.honorific}
              />
            </div>
          )}
        </>
      )}

      <PrintSheet>
        {recipients?.map((r) => (
          <Postcard
            key={r.id}
            template={settings.template}
            recipient={r}
            sender={settings.sender}
            honorific={settings.honorific}
            printer={settings.printer}
          />
        ))}
      </PrintSheet>
    </div>
  );
}
