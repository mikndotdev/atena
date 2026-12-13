import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  PrinterIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { Postcard, PostcardPreview } from "@/components/Postcard";
import { PrintButton } from "@/components/PrintButton";
import { PrintSheet } from "@/components/PrintSettings";
import { SettingSelect } from "@/components/SettingSelect";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { newAddress, type Printer, updateDoc } from "@/lib/db";
import { TEMPLATES, type TemplateId } from "@/lib/postcard";
import { useDocs } from "@/lib/useDocs";

type Setting = "up" | "down" | "left" | "right" | "zoom";
type Direction = Exclude<Setting, "zoom">;

const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};
const SHIFT_STEP = 0.1;
const ZOOM_STEP = 0.5;
const round = (n: number) => Math.round(n * 10) / 10;

const PAD: { direction: Direction; label: string; icon: typeof ArrowUpIcon; cell: string }[] = [
  { direction: "up", label: "上へ", icon: ArrowUpIcon, cell: "col-start-2 row-start-1" },
  { direction: "left", label: "左へ", icon: ArrowLeftIcon, cell: "col-start-1 row-start-2" },
  { direction: "right", label: "右へ", icon: ArrowRightIcon, cell: "col-start-3 row-start-2" },
  { direction: "down", label: "下へ", icon: ArrowDownIcon, cell: "col-start-2 row-start-3" },
];

const SETTINGS: { id: Setting; label: string; unit: string }[] = [
  { id: "up", label: "上へ", unit: "mm" },
  { id: "down", label: "下へ", unit: "mm" },
  { id: "left", label: "左へ", unit: "mm" },
  { id: "right", label: "右へ", unit: "mm" },
  { id: "zoom", label: "倍率", unit: "%" },
];

const SAMPLE_RECIPIENT = {
  ...newAddress(),
  surname: "山田",
  name: "太郎",
  postcode: "1000001",
  address1: "東京都千代田区千代田1-1",
};
const SAMPLE_SENDER = {
  ...newAddress(),
  surname: "佐藤",
  name: "花子",
  postcode: "5300001",
  address1: "大阪府大阪市北区梅田1-1",
};

/** A usable setting value, or null while the field is empty or nonsense. */
function parse(id: Setting, raw: string) {
  const n = Number(raw);
  if (raw.trim() === "" || !Number.isFinite(n) || (id === "zoom" && n <= 0)) return null;
  return n;
}

function PrinterForm({ printer }: { printer: Printer }) {
  const [draft, setDraft] = useState(
    () =>
      Object.fromEntries(SETTINGS.map(({ id }) => [id, String(printer[id])])) as Record<
        Setting,
        string
      >,
  );
  const values = Object.fromEntries(
    SETTINGS.map(({ id }) => [id, parse(id, draft[id]) ?? printer[id]]),
  ) as Record<Setting, number>;

  const change = (id: Setting, raw: string) => {
    setDraft((d) => ({ ...d, [id]: raw }));
    const n = parse(id, raw);
    if (n !== null) void updateDoc("printers", printer.id, { [id]: n });
  };
  const [templateId, setTemplateId] = useState<TemplateId>("standard");
  const card = {
    template: TEMPLATES[templateId],
    recipient: SAMPLE_RECIPIENT,
    sender: SAMPLE_SENDER,
    printer: { ...printer, ...values },
  };
  const set = (id: Setting, n: number) => change(id, String(round(n)));

  // Undo the opposite shift before adding to this one, so the values stay small and non-negative.
  const nudge = (direction: Direction) => {
    const opposite = OPPOSITE[direction];
    if (values[opposite] > 0) set(opposite, Math.max(0, values[opposite] - SHIFT_STEP));
    else set(direction, values[direction] + SHIFT_STEP);
  };

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1fr_auto] md:grid-rows-[auto_1fr] md:gap-8">
      <div className="flex flex-col gap-4 md:col-start-1 md:row-start-1">
        <FieldGroup className="grid grid-cols-2 gap-4">
          {SETTINGS.map(({ id, label, unit }) => (
            <Field key={id}>
              <FieldLabel htmlFor={`printer-${id}`}>
                {label}（{unit}）
              </FieldLabel>
              <Input
                id={`printer-${id}`}
                type="number"
                inputMode="decimal"
                step={id === "zoom" ? 0.5 : 0.1}
                min={id === "zoom" ? 1 : undefined}
                value={draft[id]}
                aria-invalid={parse(id, draft[id]) === null}
                onChange={(e) => change(id, e.target.value)}
              />
            </Field>
          ))}
        </FieldGroup>
        <FieldDescription>
          印刷すると文字が左にずれる場合は「右へ」を、上にずれる場合は「下へ」を増やします。倍率は印刷面の中心を基準に拡大・縮小します。見本は赤い枠（はがきの郵便番号枠）に対して、この設定で文字がどう動くかを示します。テスト印刷で実際のはがきに印刷して確かめてください。
        </FieldDescription>
      </div>
      <div className="-order-1 flex flex-col items-center gap-4 [--preview-zoom:0.62] md:sticky md:top-24 md:order-none md:col-start-2 md:row-span-2 md:row-start-1">
        <PostcardPreview {...card} />
        <div className="flex items-center gap-8 md:hidden">
          <div className="grid grid-cols-3 grid-rows-3 gap-1">
            {PAD.map(({ direction, label, icon: Icon, cell }) => (
              <Button
                key={direction}
                variant="outline"
                size="icon-lg"
                aria-label={`${label}${SHIFT_STEP}mm`}
                className={cell}
                onClick={() => nudge(direction)}
              >
                <Icon />
              </Button>
            ))}
          </div>
          <div className="flex flex-col items-center gap-1">
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="拡大"
              onClick={() => set("zoom", values.zoom + ZOOM_STEP)}
            >
              <ZoomInIcon />
            </Button>
            <span className="text-sm tabular-nums">{values.zoom}%</span>
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="縮小"
              disabled={values.zoom <= ZOOM_STEP}
              onClick={() => set("zoom", values.zoom - ZOOM_STEP)}
            >
              <ZoomOutIcon />
            </Button>
          </div>
        </div>
        <PrintSheet>
          <Postcard {...card} />
        </PrintSheet>
      </div>
      <div className="-order-1 flex items-center justify-center gap-3 md:order-none md:col-start-1 md:row-start-2 md:justify-start">
        <SettingSelect
          id="printer-template"
          aria-label="はがきの種類"
          value={templateId}
          onChange={(id) => setTemplateId(id as TemplateId)}
          items={Object.entries(TEMPLATES).map(([value, t]) => ({ value, label: t.label }))}
        />
        <PrintButton variant="outline">
          <PrinterIcon data-icon="inline-start" />
          テスト印刷
        </PrintButton>
      </div>
    </div>
  );
}

export function PrinterConfig() {
  const { printerId = "" } = useParams();
  const printers = useDocs("printers", { id: printerId });
  const printer = printers?.[0];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" render={<Link to="/print/config" />} nativeButton={false}>
          <ArrowLeftIcon data-icon="inline-start" />
          プリンター設定一覧へ戻る
        </Button>
      </div>
      {printers && !printer && (
        <p className="text-sm text-muted-foreground">このプリンター設定は見つかりません。</p>
      )}
      {printer && (
        <>
          <Input
            key={printer.name}
            defaultValue={printer.name}
            aria-label="プリンター設定の名前"
            className="-mx-2 h-auto border-transparent bg-transparent px-2 py-1 text-2xl font-bold hover:border-input md:text-2xl"
            onBlur={(event) => {
              const name = event.target.value.trim();
              if (name && name !== printer.name) void updateDoc("printers", printer.id, { name });
            }}
          />
          <PrinterForm key={printer.id} printer={printer} />
        </>
      )}
    </div>
  );
}
