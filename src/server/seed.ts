import type { Place, Provider, RequestStatus, ServiceRequest } from "@/lib/domain";
import { createRandom } from "./random";

const MINUTE = 60_000;

export const PLACES: readonly Place[] = [
  { label: "Mitte", lat: 52.5208, lng: 13.4095 },
  { label: "Kreuzberg", lat: 52.4986, lng: 13.4034 },
  { label: "Friedrichshain", lat: 52.5155, lng: 13.454 },
  { label: "Prenzlauer Berg", lat: 52.5388, lng: 13.4244 },
  { label: "Charlottenburg", lat: 52.5166, lng: 13.3041 },
  { label: "Schöneberg", lat: 52.4836, lng: 13.3549 },
  { label: "Neukölln", lat: 52.4811, lng: 13.435 },
  { label: "Wedding", lat: 52.5497, lng: 13.3551 },
  { label: "Tempelhof", lat: 52.4675, lng: 13.3846 },
  { label: "Moabit", lat: 52.5301, lng: 13.3424 },
];

export const CUSTOMERS: readonly string[] = [
  "Amara Okafor", "Jonas Lindqvist", "Priya Raman", "Mateo Fuentes", "Hana Kobayashi", "Leila Haddad",
  "Tomasz Zielinski", "Grace Mbeki", "Oliver Brandt", "Sofia Marchetti", "Daniel Osei", "Yara Nasser",
  "Freya Nilsen", "Bilal Chaudhry", "Camille Laurent", "Viktor Horvat", "Nadia Petrova", "Samuel Adeyemi",
];

const PROVIDERS: readonly { name: string; status: Provider["status"] }[] = [
  { name: "Northside Transport", status: "busy" },
  { name: "Spree Couriers", status: "busy" },
  { name: "Falke Logistics", status: "busy" },
  { name: "Greenline Movers", status: "busy" },
  { name: "Kompass Dispatch", status: "busy" },
  { name: "Lindenhof Services", status: "available" },
  { name: "Ostkreuz Runners", status: "available" },
  { name: "Tiergarten Fleet", status: "available" },
  { name: "Havel Express", status: "offline" },
];

const STATUS_COUNTS: readonly [RequestStatus, number][] = [
  ["pending", 12],
  ["accepted", 5],
  ["completed", 14],
  ["cancelled", 7],
];

const pick = <T>(items: readonly T[], index: number): T => {
  return items[index % items.length] as T;
};

export const requestId = (number: number): string => {
  return `REQ-${number}`;
};

export const FIRST_REQUEST_NUMBER = 1001;

export const createSeed = (now: number): { requests: ServiceRequest[]; providers: Provider[] } => {
  const random = createRandom(42);

  const providers = PROVIDERS.map(({ name, status }, index): Provider => {
    const place = pick(PLACES, index);
    return {
      id: `PRV-${String(index + 1).padStart(2, "0")}`,
      name,
      status,
      position: { lat: place.lat + (random() - 0.5) * 0.01, lng: place.lng + (random() - 0.5) * 0.016 },
      locationUpdatedAt: new Date(now - (status === "offline" ? 47 * MINUTE : 0)).toISOString(),
      version: 0,
    };
  });
  const busy = providers.filter((provider) => provider.status === "busy");

  const remaining = new Map(STATUS_COUNTS);
  const total = STATUS_COUNTS.reduce((sum, [, count]) => sum + count, 0);
  let acceptedCount = 0;

  const requests = Array.from({ length: total }, (_, index): ServiceRequest => {
    const open = [...remaining].filter(([, count]) => count > 0);
    const [status, count] = pick(open, index);
    remaining.set(status, count - 1);

    let provider: Provider | null = null;
    if (status === "accepted") provider = pick(busy, acceptedCount++);
    if (status === "completed") provider = pick(providers, index);

    const createdAt = now - (total - index) * 11 * MINUTE;
    const updatedAt = status === "pending" ? createdAt : createdAt + Math.round((2 + random() * 8) * MINUTE);
    const pickup = Math.floor(random() * PLACES.length);

    return {
      id: requestId(FIRST_REQUEST_NUMBER + index),
      customer: pick(CUSTOMERS, index * 7),
      provider: provider && { id: provider.id, name: provider.name },
      status,
      pickup: pick(PLACES, pickup),
      destination: pick(PLACES, pickup + 1 + Math.floor(random() * (PLACES.length - 1))),
      createdAt: new Date(createdAt).toISOString(),
      updatedAt: new Date(updatedAt).toISOString(),
      version: 0,
    };
  });

  return { requests, providers };
};
