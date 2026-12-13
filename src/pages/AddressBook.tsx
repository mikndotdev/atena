import { ArrowLeftIcon } from "lucide-react";
import { Link, useParams } from "react-router";
import { AddressGrid } from "@/components/AddressGrid";
import { Button } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { updateDoc } from "@/lib/db";
import { useDocs } from "@/lib/useDocs";

export function AddressBook() {
  const { bookId = "" } = useParams();
  const books = useDocs("books", { id: bookId });
  const rows = useDocs("recipients", { bookId });
  const book = books?.[0];

  if (books && !book) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>住所録が見つかりません</EmptyTitle>
        </EmptyHeader>
        <Button variant="outline" nativeButton={false} render={<Link to="/addresses" />}>
          住所録の一覧へ
        </Button>
      </Empty>
    );
  }
  if (!book || !rows) return null;

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="ghost"
        className="-ml-2.5 self-start"
        nativeButton={false}
        render={<Link to="/addresses" />}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        住所録一覧へ戻る
      </Button>
      <Input
        key={book.title}
        defaultValue={book.title}
        aria-label="住所録の名前"
        className="-mx-2 h-auto border-transparent bg-transparent px-2 py-1 text-2xl font-bold hover:border-input md:text-2xl"
        onBlur={(event) => {
          const title = event.target.value.trim();
          if (title && title !== book.title) void updateDoc("books", book.id, { title });
        }}
      />
      <AddressGrid bookId={book.id} rows={rows} />
    </div>
  );
}
