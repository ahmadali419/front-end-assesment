import { json, requireSession, route } from "@/server/http";

export const GET = route((request) => json(requireSession(request)));
