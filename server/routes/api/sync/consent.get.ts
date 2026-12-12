import { defineHandler } from "nitro";
import { requireUserId } from "../../../lib/auth";
import { hasConsent } from "../../../lib/docs";

export default defineHandler(async (event) => ({
  accepted: hasConsent(await requireUserId(event)),
}));
