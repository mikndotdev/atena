import { ArrowLeftIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Postcard, PostcardPreview } from "@/components/Postcard";
import { PrintSettings, PrintSheet } from "@/components/PrintSettings";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ADDRESS_FIELDS } from "@/lib/addressFields";
import { isBlankAddress, newAddress } from "@/lib/db";
import { addressLineForPostcode } from "@/lib/postcode";
import { usePrintSettings } from "@/lib/usePrintSettings";

export function PrintOne() {
  const settings = usePrintSettings();
  const [recipient, setRecipient] = useState(newAddress);

  const fillAddressFromPostcode = async () => {
    if (recipient.address1) return;
    try {
      const address1 = await addressLineForPostcode(recipient.postcode);
      if (address1) setRecipient((r) => (r.address1 ? r : { ...r, address1 }));
    } catch (error) {
      console.error("Postcode autofill failed", error);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" render={<Link to="/print" />} nativeButton={false}>
          <ArrowLeftIcon data-icon="inline-start" />
          印刷メニューへ戻る
        </Button>
      </div>
      <h1 className="text-2xl font-bold">1枚だけ印刷</h1>
      <PrintSettings settings={settings} count={isBlankAddress(recipient) ? 0 : 1} />
      <div className="grid items-start gap-8 md:grid-cols-[1fr_auto]">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          {ADDRESS_FIELDS.map(({ id, label, placeholder }) => (
            <Field key={id} className={id === "address1" ? "sm:col-span-2" : undefined}>
              <FieldLabel htmlFor={`recipient-${id}`}>{label}</FieldLabel>
              <Input
                id={`recipient-${id}`}
                value={recipient[id]}
                placeholder={placeholder}
                onChange={(e) => setRecipient((r) => ({ ...r, [id]: e.target.value }))}
                onBlur={id === "postcode" ? () => void fillAddressFromPostcode() : undefined}
              />
            </Field>
          ))}
        </FieldGroup>
        <div className="flex justify-center md:sticky md:top-24">
          <PostcardPreview
            template={settings.template}
            recipient={recipient}
            sender={settings.sender}
            honorific={settings.honorific}
          />
        </div>
      </div>
      <PrintSheet>
        <Postcard
          template={settings.template}
          recipient={recipient}
          sender={settings.sender}
          honorific={settings.honorific}
          printer={settings.printer}
        />
      </PrintSheet>
    </div>
  );
}
