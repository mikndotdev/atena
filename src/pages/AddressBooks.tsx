import { Link } from "react-router";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { NewBookDialog } from "@/components/NewBookDialog";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { collection } from "@/lib/db";
import { useDocs } from "@/lib/useDocs";

async function deleteBook(bookId: string) {
  await (await collection("recipients")).find({ selector: { bookId } }).remove();
  await (await collection("books")).findOne(bookId).remove();
}

const FILLED_FIELDS = [
  "surname",
  "name",
  "customFullName",
  "postcode",
  "address1",
  "address2",
] as const;

export function AddressBooks() {
  const books = useDocs("books");
  const recipients = useDocs("recipients");
  const countFor = (bookId: string) =>
    recipients?.filter((r) => r.bookId === bookId && FILLED_FIELDS.some((f) => r[f].trim()))
      .length ?? 0;

  return (
    <div className="flex flex-col gap-3">
      <h1 className="sr-only">住所録</h1>
      <div className="flex flex-col gap-3">
        {books?.map((book) => (
          <Card
            key={book.id}
            size="sm"
            className="relative transition-shadow hover:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <CardHeader>
              <CardTitle>
                <Link
                  to={`/addresses/${book.id}`}
                  className="outline-none after:absolute after:inset-0"
                >
                  {book.title}
                </Link>
              </CardTitle>
              <CardDescription>{countFor(book.id)}件の住所</CardDescription>
              <CardAction className="relative self-center">
                <ConfirmDelete
                  label={`${book.title}を削除`}
                  title="住所録を削除しますか？"
                  description={`「${book.title}」とその中の住所がすべて削除されます。`}
                  onConfirm={() => void deleteBook(book.id)}
                />
              </CardAction>
            </CardHeader>
          </Card>
        ))}
        {books && <NewBookDialog />}
      </div>
    </div>
  );
}
