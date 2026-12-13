import { PencilLineIcon } from "lucide-react";
import { Link } from "react-router";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isBlankAddress } from "@/lib/db";
import { useDocs } from "@/lib/useDocs";

const linkCard =
  "relative transition-shadow hover:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-ring";
const stretchedLink = "outline-none after:absolute after:inset-0";

export function Print() {
  const books = useDocs("books");
  const recipients = useDocs("recipients");
  const countFor = (bookId: string) =>
    recipients?.filter((r) => r.bookId === bookId && !isBlankAddress(r)).length ?? 0;

  return (
    <div className="flex flex-col gap-3">
      <h1 className="sr-only">印刷</h1>
      <Card size="sm" className={linkCard}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PencilLineIcon className="size-4" />
            <Link to="/print/editor" className={stretchedLink}>
              1枚だけ印刷
            </Link>
          </CardTitle>
          <CardDescription>宛先をその場で入力して印刷します</CardDescription>
        </CardHeader>
      </Card>
      <h2 className="mt-4 text-sm font-semibold text-muted-foreground">住所録から印刷</h2>
      {books?.map((book) => (
        <Card key={book.id} size="sm" className={linkCard}>
          <CardHeader>
            <CardTitle>
              <Link to={`/print/${book.id}/editor`} className={stretchedLink}>
                {book.title}
              </Link>
            </CardTitle>
            <CardDescription>{countFor(book.id)}件の住所</CardDescription>
          </CardHeader>
        </Card>
      ))}
      {books?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          住所録がまだありません。
          <Link to="/addresses" className="underline underline-offset-4">
            住所録
          </Link>
          で作成してください。
        </p>
      )}
    </div>
  );
}
