import { isBlankAddress, newAddress, type Address } from "@/lib/db";
import { formatPostcode, normalizePostcode } from "@/lib/postcode";

type AddressField = keyof Omit<Address, "id" | "createdAt">;

const COLUMNS: { field: AddressField; header: string }[] = [
  { field: "surname", header: "姓" },
  { field: "name", header: "名" },
  { field: "customFullName", header: "宛名表記" },
  { field: "postcode", header: "郵便番号" },
  { field: "address1", header: "住所" },
  { field: "address2", header: "建物名・部屋番号" },
];

const HEADERS = COLUMNS.map((c) => c.header);

const quote = (value: string) =>
  /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;

/** CSV text with a BOM, so Excel reads it as UTF-8 rather than Shift_JIS. */
const toCsv = (rows: string[][]) =>
  `\uFEFF${rows.map((row) => row.map(quote).join(",")).join("\r\n")}\r\n`;

/** The import template: just the header row. */
export const TEMPLATE_URL = `data:text/csv;charset=utf-8,${encodeURIComponent(toCsv([HEADERS]))}`;

/** Downloads the addresses that have anything in them, in the template's columns. */
export function downloadAddressCsv(fileName: string, addresses: Address[]) {
  const rows = addresses
    .filter((address) => !isBlankAddress(address))
    // Hyphenated, so Excel keeps a postcode's leading zero instead of reading it as a number.
    .map((address) =>
      COLUMNS.map(({ field }) =>
        field === "postcode" ? formatPostcode(address[field]) : address[field],
      ),
    );
  const url = URL.createObjectURL(
    new Blob([toCsv([HEADERS, ...rows])], { type: "text/csv;charset=utf-8" }),
  );
  Object.assign(document.createElement("a"), { href: url, download: `${fileName}.csv` }).click();
  URL.revokeObjectURL(url);
}

/** RFC 4180: quoted fields may hold commas, newlines and doubled quotes. */
function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') field += text[++i];
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
}

/** Excel in Japan saves CSV as Shift_JIS unless told otherwise, so fall back to it when UTF-8 fails. */
function decode(bytes: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("shift_jis").decode(bytes);
  }
}

export type CsvImport = { addresses: Address[] } | { error: string };

/** Reads addresses from a CSV whose first row holds the template's headers, in any order. */
export async function readAddressCsv(file: File): Promise<CsvImport> {
  const [header = [], ...rows] = parseCsv(decode(await file.arrayBuffer()).replace(/^﻿/, ""));
  const columns = COLUMNS.map((c) => ({
    ...c,
    index: header.findIndex((h) => h.trim() === c.header),
  })).filter((c) => c.index !== -1);
  if (columns.length === 0) {
    return {
      error:
        "1行目に見出し（姓・名・郵便番号など）が見つかりません。テンプレートを使ってください。",
    };
  }

  const createdAt = Date.now();
  const addresses = rows
    .map((cells) => Object.fromEntries(columns.map((c) => [c.field, cells[c.index]?.trim() ?? ""])))
    .filter((values) => Object.values(values).some(Boolean))
    .map((values, i) => ({
      ...newAddress(),
      ...values,
      postcode: normalizePostcode(values.postcode ?? "") ?? values.postcode ?? "",
      createdAt: createdAt + i,
    }));
  return addresses.length > 0 ? { addresses } : { error: "CSVに住所がありません。" };
}
