import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { AddCard } from "@/components/AddCard";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { autofillAddress } from "@/lib/autofill";
import { collection, newAddress, updateDoc, type Sender } from "@/lib/db";
import { formatPostcode, normalizePostcode } from "@/lib/postcode";
import { useDocs } from "@/lib/useDocs";

type SenderField = keyof Omit<Sender, "id" | "createdAt">;

const FIELDS: { id: SenderField; label: string; placeholder?: string }[] = [
  { id: "surname", label: "姓" },
  { id: "name", label: "名" },
  { id: "customFullName", label: "宛名表記（任意）", placeholder: "空欄の場合は姓名を使います" },
  { id: "postcode", label: "郵便番号", placeholder: "123-4567" },
  { id: "address1", label: "住所" },
  { id: "address2", label: "建物名・部屋番号" },
];

function displayName(sender: Sender) {
  return sender.customFullName || `${sender.surname} ${sender.name}`.trim() || "名前未入力";
}

function SenderCard({ sender, defaultOpen }: { sender: Sender; defaultOpen: boolean }) {
  const save = (field: SenderField, raw: string) => {
    const value = field === "postcode" ? (normalizePostcode(raw) ?? raw.trim()) : raw.trim();
    if (value === sender[field]) return;
    void updateDoc("senders", sender.id, { [field]: value }).then(() => {
      if (field === "postcode") void autofillAddress("senders", sender.id);
    });
  };

  return (
    <Collapsible
      defaultOpen={defaultOpen}
      render={<Card />}
      className="transition-shadow has-[[data-slot=card-header]:hover]:ring-primary"
    >
      <CardHeader className="relative">
        <CardTitle>{displayName(sender)}</CardTitle>
        <CardDescription>
          {sender.postcode && `〒${formatPostcode(sender.postcode)} `}
          {sender.address1}
          {sender.address2 && ` ${sender.address2}`}
        </CardDescription>
        <CardAction className="flex gap-1 self-center">
          <div className="relative z-10">
            <ConfirmDelete
              label={`${displayName(sender)}を削除`}
              title="差出人を削除しますか？"
              description={`「${displayName(sender)}」を削除します。`}
              skip={FIELDS.every(({ id }) => !sender[id].trim())}
              onConfirm={() =>
                void collection("senders").then((c) => c.findOne(sender.id).remove())
              }
            />
          </div>
          <CollapsibleTrigger
            render={<Button variant="ghost" size="icon" aria-label="編集" />}
            className="after:absolute after:inset-x-0 after:-inset-y-(--card-spacing) active:not-aria-[haspopup]:translate-none [&[data-panel-open]>svg]:rotate-180"
          >
            <ChevronDownIcon />
          </CollapsibleTrigger>
        </CardAction>
      </CardHeader>
      <CollapsibleContent>
        <CardContent>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ id, label, placeholder }) => (
              <Field key={id}>
                <FieldLabel htmlFor={`${sender.id}-${id}`}>{label}</FieldLabel>
                <Input
                  id={`${sender.id}-${id}`}
                  key={sender[id]}
                  defaultValue={id === "postcode" ? formatPostcode(sender[id]) : sender[id]}
                  placeholder={placeholder}
                  aria-invalid={
                    id === "postcode" && sender.postcode !== "" && !/^\d{7}$/.test(sender.postcode)
                  }
                  onBlur={(event) => save(id, event.target.value)}
                />
              </Field>
            ))}
          </FieldGroup>
        </CardContent>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function Senders() {
  const senders = useDocs("senders");
  const [addedId, setAddedId] = useState<string>();

  const add = async () => {
    const sender = newAddress();
    setAddedId(sender.id);
    await (await collection("senders")).insert(sender);
  };

  return (
    <div className="flex flex-col gap-3">
      <h1 className="sr-only">差出人</h1>
      {senders?.map((sender) => (
        <SenderCard key={sender.id} sender={sender} defaultOpen={sender.id === addedId} />
      ))}
      {senders && <AddCard onClick={() => void add()}>差出人を追加</AddCard>}
    </div>
  );
}
