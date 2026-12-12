import { useTable, type ColumnDef } from "@tanstack/react-table";
import { Trash2Icon } from "lucide-react";
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  type DataGridCellsChangeDetails,
  type DataGridFeatures,
} from "@/components/reui/data-grid/data-grid";
import { DataGridCellSelection } from "@/components/reui/data-grid/data-grid-cell-selection";
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area";
import { DataGridTable } from "@/components/reui/data-grid/data-grid-table";
import { Button } from "@/components/ui/button";
import { autofillAddress } from "@/lib/autofill";
import { collection, newAddress, updateDoc, type Recipient } from "@/lib/db";
import { formatPostcode, normalizePostcode } from "@/lib/postcode";

type TextColumn = keyof Pick<
  Recipient,
  "surname" | "name" | "customFullName" | "postcode" | "address1" | "address2"
>;

const TEXT_COLUMNS: { id: TextColumn; header: string; size: number }[] = [
  { id: "surname", header: "姓", size: 96 },
  { id: "name", header: "名", size: 96 },
  { id: "customFullName", header: "宛名表記", size: 120 },
  { id: "postcode", header: "郵便番号", size: 100 },
  { id: "address1", header: "住所", size: 240 },
  { id: "address2", header: "建物名・部屋番号", size: 160 },
];

const isInvalidPostcode = (postcode: string) => postcode !== "" && !/^\d{7}$/.test(postcode);

const columns: ColumnDef<DataGridFeatures, Recipient>[] = [
  ...TEXT_COLUMNS.map(({ id, header, size }): ColumnDef<DataGridFeatures, Recipient> => ({
    accessorKey: id,
    header,
    size,
    cell: (info) => {
      const value = info.getValue() as string;
      return id === "postcode" ? formatPostcode(value) : value;
    },
    meta: {
      headerTitle: header,
      fillWidth: id === "address1",
      cellEdit: {
        control: "text",
        clearValue: "",
        format: (value) => (id === "postcode" ? formatPostcode(String(value)) : String(value)),
        parse: (raw) => (id === "postcode" ? (normalizePostcode(raw) ?? raw.trim()) : raw.trim()),
      },
    },
  })),
  {
    id: "actions",
    header: "",
    size: 44,
    enableSorting: false,
    cell: ({ row }) => (
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="この行を削除"
        onClick={() =>
          void collection("recipients").then((c) => c.findOne(row.original.id).remove())
        }
      >
        <Trash2Icon />
      </Button>
    ),
  },
];

async function applyChanges({ changes }: DataGridCellsChangeDetails<Recipient>) {
  const patches = new Map<string, Partial<Recipient>>();
  for (const { rowId, columnId, value } of changes) {
    patches.set(rowId, { ...patches.get(rowId), [columnId]: String(value ?? "") });
  }
  await Promise.all([...patches].map(([id, patch]) => updateDoc("recipients", id, patch)));
  for (const [id, patch] of patches) if (patch.postcode) void autofillAddress("recipients", id);
}

export function AddressGrid({ bookId, rows }: { bookId: string; rows: Recipient[] }) {
  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: rows,
    getRowId: (row: Recipient) => row.id,
    // The grid's feature bundle includes pagination; one page holds the whole book.
    initialState: { pagination: { pageIndex: 0, pageSize: 100_000 } },
    autoResetPageIndex: false,
  });

  const addRow = () =>
    void collection("recipients").then((c) => c.insert({ ...newAddress(), bookId }));

  return (
    <DataGrid
      table={table}
      recordCount={rows.length}
      onCellsChange={(details) => void applyChanges(details)}
      onRowCreate={addRow}
      getCellStatus={(row, columnId) =>
        columnId === "postcode" && isInvalidPostcode(row.postcode) ? "invalid" : undefined
      }
      i18n={{ labels: { rowCreate: "行を追加", empty: "まだ住所がありません" } }}
      tableLayout={{
        dense: true,
        cellBorder: true,
        cellSelection: true,
        cellEditEnterAdvance: true,
        columnsResizable: true,
        headerBackground: true,
        headerSticky: true,
      }}
    >
      <DataGridContainer className="rounded-xl border bg-card/40">
        <DataGridScrollArea>
          <DataGridTable />
        </DataGridScrollArea>
        <DataGridCellSelection />
      </DataGridContainer>
    </DataGrid>
  );
}
