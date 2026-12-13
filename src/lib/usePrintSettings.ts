import { useState } from "react";
import { isBlankAddress } from "@/lib/db";
import { CUSTOM_HONORIFIC, TEMPLATES, type TemplateId } from "@/lib/postcard";
import { useDocs } from "@/lib/useDocs";

/** State remembered on this device. The printer belongs to the device, so these choices don't sync. */
function useStoredState(key: string, initial: string) {
  const [value, setValue] = useState(() => localStorage.getItem(`atena:${key}`) ?? initial);
  const set = (next: string) => {
    localStorage.setItem(`atena:${key}`, next);
    setValue(next);
  };
  return [value, set] as const;
}

/** The sender, honorific, card type and printer every print editor offers; the first saved sender is picked by default. */
export function usePrintSettings() {
  const senders = useDocs("senders")?.filter((s) => !isBlankAddress(s));
  const printers = useDocs("printers");
  const [senderChoice, setSenderId] = useState<string>();
  const [templateId, setTemplateId] = useState<TemplateId>("standard");
  const [honorificChoice, setHonorificChoice] = useStoredState("honorific", "様");
  const [customHonorific, setCustomHonorific] = useStoredState("customHonorific", "");
  const [printerId, setPrinterId] = useStoredState("printer", "");
  const senderId = senderChoice ?? senders?.[0]?.id ?? "";
  const printer = printers?.find((p) => p.id === printerId);

  return {
    senders,
    senderId,
    setSenderId,
    sender: senders?.find((s) => s.id === senderId),
    templateId,
    setTemplateId,
    honorificChoice,
    setHonorificChoice,
    customHonorific,
    setCustomHonorific,
    honorific: honorificChoice === CUSTOM_HONORIFIC ? customHonorific.trim() : honorificChoice,
    template: TEMPLATES[templateId],
    printers,
    printerId: printer ? printerId : "",
    setPrinterId,
    printer,
  };
}
