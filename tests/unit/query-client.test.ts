import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-client";
import { createQueryClient } from "@/lib/query-client";

const failMutation = async (error: ApiError) => {
  const onUnauthenticated = vi.fn();
  const client = createQueryClient(onUnauthenticated);
  const mutation = client.getMutationCache().build(client, { mutationFn: () => Promise.reject(error) });
  await expect(mutation.execute(undefined)).rejects.toBe(error);
  return onUnauthenticated;
};

describe("createQueryClient", () => {
  it("reports an ended session", async () => {
    expect(await failMutation(new ApiError(401, "unauthenticated", "Ended"))).toHaveBeenCalledOnce();
  });

  it("does not treat a rejected sign-in as an ended session", async () => {
    expect(await failMutation(new ApiError(401, "invalid_credentials", "Incorrect"))).not.toHaveBeenCalled();
  });
});
