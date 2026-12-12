import { collection } from "@/lib/db";
import { addressLineForPostcode } from "@/lib/postcode";

/** Fills an empty address from the document's postcode; an address typed meanwhile is kept. */
export async function autofillAddress(name: "senders" | "recipients", id: string) {
  const doc = await (await collection(name)).findOne(id).exec();
  if (!doc || doc.address1) return;
  try {
    const address1 = await addressLineForPostcode(doc.postcode);
    if (!address1) return;
    await doc.getLatest().incrementalModify((d) => (d.address1 ? d : { ...d, address1 }));
  } catch (error) {
    console.error("Postcode autofill failed", error);
  }
}
