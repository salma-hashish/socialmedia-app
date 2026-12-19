import { z } from "zod";

export const registerationSchema = z
  .object({
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name is too long"),
    email: z.string().email("Invalid email address"),
    dateOfBirth: z
      .string()
      .min(1, "Date of birth is required")
      .refine(
        (value) => new Date(value) <= new Date(),
        "Date of birth cannot be in the future",
      ),
    gender: z.enum(["male", "female"]),
    password: z
      .string()
      .regex(
        /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
        "Password must contain at least 8 characters, one uppercase, one lowercase and one number",
      ),
    rePassword: z.string(),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });
