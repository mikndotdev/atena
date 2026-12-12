import { defineHandler } from "nitro";
import { requireUserId } from "../../../lib/auth";
import { recordConsent } from "../../../lib/docs";

export default defineHandler(async (event) => {
  recordConsent(await requireUserId(event));
  return { accepted: true };
});
