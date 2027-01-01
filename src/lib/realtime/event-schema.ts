import { z } from "zod";
import { PROVIDER_STATUSES, REQUEST_STATUSES } from "../domain";
import type { HelloMessage, LiveEvent } from "./events";

const base = {
  eventId: z.string().min(1),
  sequence: z.number().int().positive(),
  entityId: z.string().min(1),
  occurredAt: z.string(),
};

export const liveEventSchema: z.ZodType<LiveEvent> = z.discriminatedUnion("type", [
  z.object({
    ...base,
    type: z.enum(["request.updated", "request.created"]),
    payload: z.object({
      status: z.enum(REQUEST_STATUSES),
      provider: z.object({ id: z.string(), name: z.string() }).nullable(),
      updatedAt: z.string(),
    }),
  }),
  z.object({
    ...base,
    type: z.literal("provider.updated"),
    payload: z.object({
      status: z.enum(PROVIDER_STATUSES),
      position: z.object({ lat: z.number(), lng: z.number() }),
      locationUpdatedAt: z.string(),
    }),
  }),
]);

export const helloSchema: z.ZodType<HelloMessage> = z.object({
  epoch: z.string(),
  sequence: z.number().int().nonnegative(),
  serverTime: z.string(),
});
