import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { AddCard } from "@/components/AddCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { readAddressCsv, TEMPLATE_URL } from "@/lib/csv";
import { collection } from "@/lib/db";

export function NewBookDialog() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("csv");
    const csv = file instanceof File && file.size > 0 ? file : undefined;
    setPending(true);
    setError(undefined);
    try {
      const imported = csv ? await readAddressCsv(csv) : { addresses: [] };
      if ("error" in imported) return setError(imported.error);
      const id = crypto.randomUUID();
      const title =
        String(form.get("title")).trim() || csv?.name.replace(/\.csv$/i, "") || "新しい住所録";
      await (await collection("books")).insert({ id, title, createdAt: Date.now() });
      await (
        await collection("recipients")
      ).bulkInsert(imported.addresses.map((address) => ({ ...address, bookId: id })));
      setOpen(false);
      navigate(`/addresses/${id}`);
    } catch {
      setError("CSVを読み込めませんでした。");
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(undefined);
      }}
    >
      <DialogTrigger render={<AddCard />}>住所録を作成</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={create} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>住所録を作成</DialogTitle>
            <DialogDescription>
              名前を付けて作成します。CSVから住所をまとめて取り込むこともできます。
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="new-book-title">名前</FieldLabel>
              <Input
                id="new-book-title"
                name="title"
                placeholder={`${new Date().getFullYear() + 1} 年賀状`}
                autoFocus
              />
            </Field>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="new-book-csv">CSVから取り込む（任意）</FieldLabel>
              <Input
                id="new-book-csv"
                name="csv"
                type="file"
                accept=".csv,text/csv"
                aria-invalid={error ? true : undefined}
                onChange={() => setError(undefined)}
              />
              <FieldDescription>
                <a href={TEMPLATE_URL} download="住所録テンプレート.csv">
                  テンプレート
                </a>
                に住所を入力して取り込めます。
              </FieldDescription>
              {error && <FieldError>{error}</FieldError>}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>キャンセル</DialogClose>
            <Button type="submit" disabled={pending}>
              作成
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
