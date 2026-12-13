import { ArrowLeftIcon, DownloadIcon, UploadIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { AddressGrid } from "@/components/AddressGrid";
import { Button } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { downloadAddressCsv, readAddressCsv } from "@/lib/csv";
import { collection, updateDoc } from "@/lib/db";
import { useDocs } from "@/lib/useDocs";

export function AddressBook() {
  const { bookId = "" } = useParams();
  const books = useDocs("books", { id: bookId });
  const rows = useDocs("recipients", { bookId });
  const book = books?.[0];
  const fileInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ message: string; error?: boolean }>();

  const importCsv = async (file: File) => {
    try {
      const imported = await readAddressCsv(file);
      if ("error" in imported) return setStatus({ message: imported.error, error: true });
      await (
        await collection("recipients")
      ).bulkInsert(imported.addresses.map((address) => ({ ...address, bookId })));
      setStatus({ message: `${imported.addresses.length}件の住所を取り込みました。` });
    } catch {
      setStatus({ message: "CSVを読み込めませんでした。", error: true });
    }
  };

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          className="-ml-2.5"
          nativeButton={false}
          render={<Link to="/addresses" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          住所録一覧へ戻る
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => fileInput.current?.click()}>
            <UploadIcon data-icon="inline-start" />
            CSVを取り込む
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void importCsv(file);
            }}
          />
          <Button variant="outline" onClick={() => downloadAddressCsv(book.title, rows)}>
            <DownloadIcon data-icon="inline-start" />
            CSVに書き出す
          </Button>
        </div>
      </div>
      {status && (
        <p
          role="status"
          className={status.error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
        >
          {status.message}
        </p>
      )}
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
