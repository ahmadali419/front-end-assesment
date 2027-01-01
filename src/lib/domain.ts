export const REQUEST_STATUSES = ["pending", "accepted", "completed", "cancelled"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PROVIDER_STATUSES = ["available", "busy", "offline"] as const;
export type ProviderStatus = (typeof PROVIDER_STATUSES)[number];

export type Role = "operations_admin" | "viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Place extends Coordinates {
  label: string;
}

export interface ServiceRequest {
  id: string;
  customer: string;
  provider: { id: string; name: string } | null;
  status: RequestStatus;
  pickup: Place;
  destination: Place;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface Provider {
  id: string;
  name: string;
  status: ProviderStatus;
  position: Coordinates;
  locationUpdatedAt: string;
  version: number;
}

export type RequestSummary = Record<RequestStatus, number>;

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
}

export interface RequestPage {
  items: ServiceRequest[];
  meta: PageMeta;
}

export interface SessionInfo {
  user: User;
  expiresAt: string;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: string[] };
}
