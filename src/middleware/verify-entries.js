import {
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  verifyOtpSchema,
} from "@/schemas/index.js";
export const dynamic = (params) => {
  switch (params) {
    case "sign-in":
      validate(signInSchema);
      break;
    case "sign-up":
      validate(signUpSchema);
      break;
    case "verify":
      validate(verifyOtpSchema);
      break;
    case "reset":
      validate(resetPasswordSchema);
      break;
    default:
      break;
  }
};
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: "Invalid inputs",
      details: result.error.flatten(),
    });
  }
  req.body = result.data;
  next();
};
