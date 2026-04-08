import { z } from "zod";
export const signInSchema = z.object({
  email: z
    .email()
    .max(50, "e-mail address must be at most 50 characters long."),
  password: z.string().min(8, "password must be at least 8 characters long."),
});
export const signUpSchema = signInSchema.extend({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters long")
    .max(50, "Name must be at most 50 characters long"),
});
export const resetPasswordSchema = signInSchema.pick({
  email: true,
});
export const verifyOtpSchema = resetPasswordSchema.extend({
  otp: z.string().length(6, "The otp must be exactly 6 digits long"),
});
