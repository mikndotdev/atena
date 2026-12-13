import { Link, useNavigate } from "react-router";
import { AddCard } from "@/components/AddCard";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { collection, type Printer } from "@/lib/db";
import { useDocs } from "@/lib/useDocs";

function describePrinter(p: Printer) {
  return `上${p.up} 下${p.down} 左${p.left} 右${p.right}mm・倍率${p.zoom}%`;
}

export function PrinterConfigs() {
  const printers = useDocs("printers");
  const navigate = useNavigate();

  const add = async () => {
    const printer: Printer = {
      id: crypto.randomUUID(),
      name: "新しいプリンター",
      up: 0,
      down: 0,
      left: 0,
      right: 0,
      zoom: 100,
      createdAt: Date.now(),
    };
    await (await collection("printers")).insert(printer);
    await navigate(`/print/config/${printer.id}`);
  };

  return (
    <div className="flex flex-col gap-3">
      <h1 className="sr-only">プリンター設定</h1>
      {printers?.map((printer) => (
        <Card
          key={printer.id}
          size="sm"
          className="relative transition-shadow hover:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-ring"
        >
          <CardHeader>
            <CardTitle>
              <Link
                to={`/print/config/${printer.id}`}
                className="outline-none after:absolute after:inset-0"
              >
                {printer.name}
              </Link>
            </CardTitle>
            <CardDescription>{describePrinter(printer)}</CardDescription>
            <CardAction className="relative self-center">
              <ConfirmDelete
                label={`${printer.name}を削除`}
                title="プリンター設定を削除しますか？"
                description={`「${printer.name}」を削除します。`}
                onConfirm={() =>
                  void collection("printers").then((c) => c.findOne(printer.id).remove())
                }
              />
            </CardAction>
          </CardHeader>
        </Card>
      ))}
      {printers && <AddCard onClick={() => void add()}>プリンター設定を作成</AddCard>}
    </div>
  );
}
