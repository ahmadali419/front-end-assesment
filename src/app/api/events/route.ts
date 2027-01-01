import type { HelloMessage } from "@/lib/realtime/events";
import { readSessionToken, requirePermission, route } from "@/server/http";
import { getRuntime } from "@/server/runtime";

export const dynamic = "force-dynamic";

const HEARTBEAT_MS = 10_000;

export const GET = route((request) => {
  requirePermission(request, "request:read");
  const token = readSessionToken(request);
  const { store, simulator, sessions } = getRuntime();
  const encoder = new TextEncoder();
  let stop = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: string, data: unknown) =>
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));

      const sendIfSignedIn = (event: string, data: unknown) => {
        if (sessions.get(token)) return send(event, data);
        send("session_expired", {});
        stop();
        controller.close();
      };

      const unsubscribe = store.subscribe((event) => sendIfSignedIn("change", event));
      const release = simulator.acquire();
      const heartbeat = setInterval(
        () => sendIfSignedIn("heartbeat", { serverTime: new Date().toISOString() }),
        HEARTBEAT_MS,
      );
      stop = () => {
        unsubscribe();
        release();
        clearInterval(heartbeat);
      };
      request.signal.addEventListener("abort", () => stop());

      const hello: HelloMessage = {
        epoch: store.epoch,
        sequence: store.sequence,
        serverTime: new Date().toISOString(),
      };
      send("hello", hello);
    },
    cancel() {
      stop();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
});
