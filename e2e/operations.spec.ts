import { expect, test, type Page } from "@playwright/test";

const ACCOUNTS = {
  admin: { email: "admin@example.com", password: "Operations#2027" },
  viewer: { email: "viewer@example.com", password: "Viewer#2027" },
};

const signIn = async (page: Page, role: keyof typeof ACCOUNTS) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ACCOUNTS[role].email);
  await page.getByLabel("Password").fill(ACCOUNTS[role].password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Operations dashboard" })).toBeVisible();
};

const openPendingRequest = async (page: Page): Promise<string> => {
  await expect(page.getByRole("list", { name: "Providers" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible();
  await page.getByRole("combobox", { name: "Filter by status" }).click();
  await page.getByRole("option", { name: "Pending" }).click();
  await expect(page).toHaveURL(/status=pending/);
  await expect(page.getByRole("cell", { name: "Completed" })).toHaveCount(0);
  const link = page.getByRole("link", { name: /^REQ-/ }).first();
  const id = (await link.textContent())!;
  await page.getByRole("link", { name: id }).click();
  await expect(page.getByRole("heading", { name: id })).toBeVisible();
  return id;
};

test.beforeEach(async ({ page }) => {
  await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
});

test("an admin signs in, opens a pending request and cancels it", async ({ page }) => {
  await signIn(page, "admin");
  const id = await openPendingRequest(page);

  await page.getByRole("button", { name: "Cancel request" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText(id);
  await dialog.getByRole("button", { name: "Cancel request" }).click();

  await expect(page.getByText(`Request ${id} cancelled`)).toBeVisible();
  await expect(page.getByRole("article").getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel request" })).toHaveCount(0);
});

test("an admin cancels a pending request from the table", async ({ page }) => {
  await signIn(page, "admin");
  await page.goto("/?status=pending");
  const button = page.getByRole("button", { name: /^Cancel request REQ-/ }).first();
  const id = (await button.getAttribute("aria-label"))!.replace("Cancel request ", "");
  await page.getByRole("button", { name: `Cancel request ${id}` }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancel request" }).click();

  await expect(page.getByText(`Request ${id} cancelled`)).toBeVisible();
  await expect(page.getByRole("link", { name: id })).toHaveCount(0);
});

test("a viewer can read a request but cannot cancel it, even through the API", async ({ page, baseURL }) => {
  await signIn(page, "viewer");
  const id = await openPendingRequest(page);
  await expect(page.getByRole("button", { name: "Cancel request" })).toHaveCount(0);

  const response = await page.request.post(`/api/requests/${id}/cancel`, { headers: { origin: baseURL! } });
  expect(response.status()).toBe(403);
});

test("protected pages need a session, and an ended session returns to the same page", async ({ page, context }) => {
  await page.goto("/requests/REQ-1001");
  await expect(page).toHaveURL(/\/login\?next=/);

  await signIn(page, "viewer");
  await page.getByRole("searchbox", { name: "Search requests" }).click();
  await context.clearCookies();
  await page.keyboard.type("REQ-1002");
  await expect(page).toHaveURL(/\/login\?reason=expired/);
  await expect(page.getByText("Your session has ended. Sign in again to continue.")).toBeVisible();
});

test("the account menu shows who is signed in and signs them out", async ({ page }) => {
  await signIn(page, "admin");
  await page.getByRole("button", { name: "Account menu" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toContainText("Alex Morgan");
  await expect(menu).toContainText("Operations Admin");
  await menu.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});

test("the request list recovers after the API fails", async ({ page }) => {
  await page.route("**/api/requests?**", (route) => route.fulfill({ status: 500, json: {} }));
  await signIn(page, "viewer");
  await expect(page.getByText("Requests could not be loaded")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("list", { name: "Providers" })).toBeVisible();

  await page.unroute("**/api/requests?**");
  await page.getByRole("button", { name: "Try again" }).click({ timeout: 2_000 }).catch(() => {});
  await expect(page.getByRole("link", { name: /^REQ-/ }).first()).toBeVisible();
});

test("live updates move providers, skip bad events, and reconnect", async ({ page }) => {
  await page.route("**/api/events", (route) => route.abort());
  await signIn(page, "viewer");
  const state = page.getByTestId("connection-state");
  await expect(state).toHaveText("Connection lost, reconnecting");

  await page.unroute("**/api/events");
  await expect(state).toHaveText("Live", { timeout: 20_000 });

  const marker = page.locator(".leaflet-marker-icon").first();
  const before = await marker.getAttribute("style");
  await expect(marker).not.toHaveAttribute("style", before!, { timeout: 15_000 });
  await expect(page.getByTestId("ignored-events")).not.toContainText(" 0 repeated", { timeout: 15_000 });

  await page.getByRole("button", { name: "Pause updates" }).click();
  await expect(state).toHaveText("Live updates paused");
  await page.getByRole("button", { name: "Resume updates" }).click();
  await expect(state).toHaveText("Live");
});
