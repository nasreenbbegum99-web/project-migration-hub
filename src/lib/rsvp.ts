import { z } from "zod";

export const rsvpSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(100, "Please keep your name under 100 characters."),
  guestCount: z
    .number({ error: "Choose the number of guests." })
    .int("Guest count must be a whole number.")
    .min(1, "At least one guest is required.")
    .max(10, "For groups larger than 10, please contact the family."),
  attendance: z.enum(["yes", "no"], {
    error: "Please let us know whether you can attend.",
  }),
  message: z
    .string()
    .trim()
    .max(1000, "Please keep your message under 1,000 characters."),
  trap: z.string().max(200).optional(),
});

export type RsvpFormValues = z.infer<typeof rsvpSchema>;
