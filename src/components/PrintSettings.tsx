import { PrinterIcon } from "lucide-react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { SettingSelect } from "@/components/SettingSelect";
import { Input } from "@/components/ui/input";
import {
  CUSTOM_HONORIFIC,
  displayName,
  HONORIFIC_CHOICES,
  TEMPLATES,
  type TemplateId,
} from "@/lib/postcard";
import type { usePrintSettings } from "@/lib/usePrintSettings";

const PAGE_STYLE =
  "@page { size: 100mm 148mm; margin: 0; } @media print { #root { display: none; } }";

export function PrintSettings({
  settings,
  count,
}: {
  settings: ReturnType<typeof usePrintSettings>;
  count: number;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-4">
        <Field className="w-auto">
          <FieldLabel htmlFor="print-sender">差出人</FieldLabel>
          <SettingSelect
            id="print-sender"
            value={settings.senderId}
            onChange={settings.setSenderId}
            items={[
              ...(settings.senders ?? []).map((s) => ({ value: s.id, label: displayName(s) })),
              { value: "", label: "印刷しない" },
            ]}
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="print-honorific">敬称</FieldLabel>
          <div className="flex gap-2">
            <SettingSelect
              id="print-honorific"
              value={settings.honorificChoice}
              onChange={settings.setHonorificChoice}
              items={[
                ...HONORIFIC_CHOICES.map((h) => ({ value: h, label: h || "なし" })),
                { value: CUSTOM_HONORIFIC, label: "その他" },
              ]}
            />
            {settings.honorificChoice === CUSTOM_HONORIFIC && (
              <Input
                aria-label="敬称を入力"
                placeholder="例：さん"
                className="w-24"
                value={settings.customHonorific}
                onChange={(e) => settings.setCustomHonorific(e.target.value)}
              />
            )}
          </div>
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="print-template">はがきの種類</FieldLabel>
          <SettingSelect
            id="print-template"
            value={settings.templateId}
            onChange={(id) => settings.setTemplateId(id as TemplateId)}
            items={Object.entries(TEMPLATES).map(([value, t]) => ({ value, label: t.label }))}
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="print-printer">プリンター設定</FieldLabel>
          <SettingSelect
            id="print-printer"
            value={settings.printerId}
            onChange={settings.setPrinterId}
            items={[
              { value: "", label: "調整なし" },
              ...(settings.printers ?? []).map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
        </Field>
        <Button className="ms-auto" disabled={count === 0} onClick={() => window.print()}>
          <PrinterIcon data-icon="inline-start" />
          {count}枚を印刷
        </Button>
      </div>
      <FieldDescription>
        印刷画面で用紙サイズを「はがき」、余白を「なし」、倍率を100%にしてください。赤い点線の枠は画面上の目安で、印刷されません。
      </FieldDescription>
    </div>
  );
}

/** What the printer gets: only these cards, one per postcard-sized page. */
export function PrintSheet({ children }: { children: ReactNode }) {
  return createPortal(
    <div className="hidden print:block [&>*:not(:last-child)]:break-after-page">
      <style>{PAGE_STYLE}</style>
      {children}
    </div>,
    document.body,
  );
}
