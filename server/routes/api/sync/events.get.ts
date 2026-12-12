import { defineHandler } from "nitro";
import { EventStream } from "nitro/h3";
import { requireUserId } from "../../../lib/auth";
import { onUserChange } from "../../../lib/events";

const HEARTBEAT_INTERVAL = 25_000;

/** Tells the user's devices which collection changed, so they pull it. */
export default defineHandler(async (event) => {
  const userId = await requireUserId(event);
  const stream = new EventStream(event);
  // Sends the response headers now, so the client knows it is connected and can catch up.
  void stream.pushComment("connected");
  const unsubscribe = onUserChange(userId, (collection) => void stream.push(collection));
  // Keeps proxies from closing an idle connection.
  const heartbeat = setInterval(() => void stream.pushComment("ping"), HEARTBEAT_INTERVAL);
  stream.onClosed(() => {
    clearInterval(heartbeat);
    unsubscribe();
  });
  return stream;
});
