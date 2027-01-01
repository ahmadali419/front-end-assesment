import { z } from "zod";

export const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email.")
    .max(200, "Use at most 200 characters.")
    .pipe(z.email("Enter a full email address, such as name@example.com.")),
  password: z.string().min(1, "Enter your password.").max(200, "Use at most 200 characters."),
});

export type Credentials = z.infer<typeof credentialsSchema>;
