import type { Address } from "@/lib/db";

export type AddressField = keyof Omit<Address, "id" | "createdAt">;

/** The editable fields of an address, in form order. */
export const ADDRESS_FIELDS: { id: AddressField; label: string; placeholder?: string }[] = [
  { id: "surname", label: "姓" },
  { id: "name", label: "名" },
  { id: "customFullName", label: "宛名表記（任意）", placeholder: "空欄の場合は姓名を使います" },
  { id: "postcode", label: "郵便番号", placeholder: "123-4567" },
  { id: "address1", label: "住所" },
  { id: "address2", label: "建物名・部屋番号" },
];
