import { beforeEach, describe, expect, it } from "vitest";
import { GET as listRequests } from "@/app/api/requests/route";
import { GET as getRequest } from "@/app/api/requests/[id]/route";
import { POST as cancelRequest } from "@/app/api/requests/[id]/cancel/route";
import { GET as getSummary } from "@/app/api/requests/summary/route";
import type { RequestPage, RequestStatus } from "@/lib/domain";
import { getRuntime, resetRuntime } from "@/server/runtime";
import { apiRequest, signIn, withId } from "./helpers";

beforeEach(resetRuntime);

const idWithStatus = (status: RequestStatus) =>
  getRuntime().store.requests.find((request) => request.status === status)!.id;

const cancel = (id: string, options: { cookie?: string; origin?: string | null }) =>
  cancelRequest(apiRequest(`/requests/${id}/cancel`, { method: "POST", ...options }), withId(id));

const list = async (params: string): Promise<RequestPage> => {
  const response = await listRequests(apiRequest(`/requests?${params}`, { cookie: signIn("viewer") }));
  expect(response.status).toBe(200);
  return response.json();
};

describe("GET /requests", () => {
  it("seeds at least 30 requests across every status", async () => {
    const response = await getSummary(apiRequest("/requests/summary", { cookie: signIn("viewer") }));
    const counts = Object.values(await response.json()) as number[];
    expect(counts.length).toBe(4);
    expect(counts.every((count) => count > 0)).toBe(true);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBeGreaterThanOrEqual(30);
  });

  it("covers every matching row exactly once across pages", async () => {
    const first = await list("page=1&sort=status&order=asc");
    const ids = first.items.map(({ id }) => id);
    for (let page = 2; page <= first.meta.pageCount; page++) {
      ids.push(...(await list(`page=${page}&sort=status&order=asc`)).items.map(({ id }) => id));
    }
    expect(ids.length).toBe(first.meta.total);
    expect(new Set(ids).size).toBe(first.meta.total);
  });

  it("combines search with a status filter", async () => {
    const target = getRuntime().store.requests.find(({ status }) => status === "completed")!;
    const search = encodeURIComponent(target.customer.toUpperCase());
    const { items } = await list(`search=${search}&status=completed`);
    expect(items.map(({ id }) => id)).toContain(target.id);
    expect(items.every((item) => item.status === "completed" && item.customer === target.customer)).toBe(true);
  });

  it("sorts in both directions", async () => {
    const newest = await list("sort=createdAt&order=desc&pageSize=50");
    const oldest = await list("sort=createdAt&order=asc&pageSize=50");
    expect(newest.items.map(({ id }) => id)).toEqual(oldest.items.map(({ id }) => id).reverse());
  });

  it("returns the last page when the requested one no longer exists", async () => {
    const { items, meta } = await list("page=999");
    expect(meta.page).toBe(meta.pageCount);
    expect(items.length).toBeGreaterThan(0);
  });

  it("answers 400 for bad parameters and 401 without a session", async () => {
    const bad = await listRequests(apiRequest("/requests?page=0&sort=password", { cookie: signIn("viewer") }));
    expect(bad.status).toBe(400);
    expect((await bad.json()).error.details.length).toBe(2);
    expect((await listRequests(apiRequest("/requests"))).status).toBe(401);
  });
});

describe("GET /requests/:id", () => {
  it("returns a request, or 404", async () => {
    const cookie = signIn("viewer");
    const found = await getRequest(apiRequest("/requests/REQ-1001", { cookie }), withId("REQ-1001"));
    expect((await found.json()).id).toBe("REQ-1001");
    const missing = await getRequest(apiRequest("/requests/REQ-1", { cookie }), withId("REQ-1"));
    expect(missing.status).toBe(404);
  });
});

describe("POST /requests/:id/cancel", () => {
  it("lets an admin cancel a pending request once", async () => {
    const id = idWithStatus("pending");
    const cookie = signIn("admin");
    const before = getRuntime().store.summary();

    const response = await cancel(id, { cookie });
    expect(response.status).toBe(200);
    expect((await response.json()).status).toBe("cancelled");
    expect(getRuntime().store.summary()).toEqual({
      ...before,
      pending: before.pending - 1,
      cancelled: before.cancelled + 1,
    });

    expect((await cancel(id, { cookie })).status).toBe(409);
  });

  it("refuses everyone else and changes nothing", async () => {
    const id = idWithStatus("pending");
    expect((await cancel(id, { cookie: signIn("viewer") })).status).toBe(403);
    expect((await cancel(id, {})).status).toBe(401);
    expect((await cancel(id, { cookie: signIn("admin"), origin: "https://attacker.example" })).status).toBe(403);
    expect((await cancel(id, { cookie: signIn("admin"), origin: null })).status).toBe(403);
    expect(getRuntime().store.getRequest(id)?.status).toBe("pending");
  });

  it("answers 409 for other statuses and 404 for an unknown ID", async () => {
    const cookie = signIn("admin");
    for (const status of ["accepted", "completed", "cancelled"] as const) {
      expect((await cancel(idWithStatus(status), { cookie })).status).toBe(409);
    }
    expect((await cancel("REQ-1", { cookie })).status).toBe(404);
  });
});
