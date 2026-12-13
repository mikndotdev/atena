import type { CSSProperties } from "react";
import type { Address, Printer } from "@/lib/db";
import {
  displayName,
  fitSize,
  postcodeDigits,
  recipientName,
  type Template,
  toVertical,
} from "@/lib/postcard";

const MINCHO = '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", serif';
const RECIPIENT_TOP = 27;
const ADDRESS2_INDENT = 8;
// The sender block sits centred above the sender's postcode boxes, the same size on every card.
const SENDER_HEIGHT = 58;
const SENDER_GAP = 3;
const SENDER_NAME_SPACE = 3;

const mm = (value: number) => `${value}mm`;

function PostcodeRow({
  boxes,
  postcode,
  guide = false,
}: {
  boxes: Template["recipientPostcode"];
  postcode: string;
  guide?: boolean;
}) {
  const digits = postcodeDigits(postcode);
  return boxes.centers.map((x, i) => (
    <span
      key={x}
      className="absolute grid -translate-1/2 place-items-center font-sans tabular-nums"
      style={{
        left: mm(x),
        top: mm(boxes.y),
        width: mm(boxes.width),
        height: mm(boxes.height),
        fontSize: mm(boxes.height * 0.65),
        outline: guide ? "0.2mm dashed rgb(220 38 38 / 0.5)" : undefined,
      }}
    >
      {digits[i]}
    </span>
  ));
}

function Column({
  text,
  length,
  max,
  min = max * 0.7,
  style,
}: {
  text: string;
  length: number;
  max: number;
  min?: number;
  style?: CSSProperties;
}) {
  if (!text) return null;
  return <p style={{ fontSize: mm(fitSize(text, length, max, min)), ...style }}>{text}</p>;
}

/** The address side of one postcard, drawn to scale in mm so it prints 1:1. */
export function Postcard({
  template,
  recipient,
  sender,
  printer,
  honorific = "様",
  guides = false,
}: {
  template: Template;
  recipient: Address;
  sender?: Address;
  /** Corrects for where this printer actually puts the page; the guides stay on the card's real boxes. */
  printer?: Printer;
  honorific?: string;
  guides?: boolean;
}) {
  const recipientLength = template.recipientBottom - RECIPIENT_TOP;
  const senderBoxes = template.senderPostcode;
  const senderBottom = senderBoxes.y - senderBoxes.height / 2 - SENDER_GAP;
  const senderCenter = (senderBoxes.centers[0] + senderBoxes.centers.at(-1)!) / 2;
  const vertical: CSSProperties = { writingMode: "vertical-rl", lineHeight: 1.25 };

  return (
    <div
      className="relative shrink-0 overflow-hidden bg-white text-black"
      style={{ width: "100mm", height: "148mm", fontFamily: MINCHO }}
    >
      {guides && (
        <>
          {template.printed.map((area) => (
            <span
              key={`${area.x},${area.y}`}
              className="absolute grid place-items-center font-sans text-black/35"
              style={{
                left: mm(area.x),
                top: mm(area.y),
                width: mm(area.width),
                height: mm(area.height),
                fontSize: mm(2.8),
                outline: "0.2mm dashed rgb(0 0 0 / 0.3)",
              }}
            >
              {area.label}
            </span>
          ))}
          <PostcodeRow boxes={template.recipientPostcode} postcode="" guide />
          <PostcodeRow boxes={template.senderPostcode} postcode="" guide />
        </>
      )}
      <div
        className="absolute inset-0"
        style={
          printer && {
            transform: `translate(${mm(printer.right - printer.left)}, ${mm(printer.down - printer.up)}) scale(${printer.zoom / 100})`,
          }
        }
      >
        <PostcodeRow boxes={template.recipientPostcode} postcode={recipient.postcode} />
        <div
          className="absolute flex flex-col gap-[1.5mm]"
          style={{ ...vertical, right: mm(8), top: mm(RECIPIENT_TOP), height: mm(recipientLength) }}
        >
          <Column text={toVertical(recipient.address1)} length={recipientLength} max={5.5} />
          <Column
            text={toVertical(recipient.address2)}
            length={recipientLength - ADDRESS2_INDENT}
            max={5}
            style={{ paddingInlineStart: mm(ADDRESS2_INDENT) }}
          />
        </div>
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{ ...vertical, top: mm(RECIPIENT_TOP + 3), height: mm(recipientLength - 3) }}
        >
          <Column
            text={toVertical(recipientName(recipient, honorific))}
            length={recipientLength - 3}
            max={11}
          />
        </div>

        <PostcodeRow boxes={template.senderPostcode} postcode={sender?.postcode ?? ""} />
        {sender && (
          <div
            className="absolute flex -translate-x-1/2 flex-col gap-[1mm]"
            style={{
              ...vertical,
              left: mm(senderCenter),
              top: mm(senderBottom - SENDER_HEIGHT),
              height: mm(SENDER_HEIGHT),
            }}
          >
            <Column text={toVertical(sender.address1)} length={SENDER_HEIGHT} max={4} />
            <Column
              text={toVertical(sender.address2)}
              length={SENDER_HEIGHT - ADDRESS2_INDENT}
              max={3.5}
              style={{ paddingInlineStart: mm(ADDRESS2_INDENT) }}
            />
            <Column
              text={toVertical(displayName(sender))}
              length={SENDER_HEIGHT}
              max={6}
              style={{ textAlign: "end", marginBlockStart: mm(SENDER_NAME_SPACE) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/** An on-screen card with the postcode box guides, shrunk a little on phones. */
export function PostcardPreview(props: Omit<Parameters<typeof Postcard>[0], "guides">) {
  return (
    <div className="w-fit rounded-sm shadow-lg max-md:[zoom:var(--preview-zoom,0.8)]">
      <Postcard {...props} guides />
    </div>
  );
}
