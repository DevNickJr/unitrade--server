import { z } from "zod";

export const RegisterSchema = z.object({
  body: z.object({
    email: z.email(),
    password: z.string().min(8),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
  }),
});

export type RegisterDTO = z.infer<typeof RegisterSchema>["body"];

export const LoginSchema = z.object({
  body: z.object({
    email: z.email(),
    password: z.string().min(1),
    rememberMe: z.boolean().default(false),
  }),
});

export type LoginDTO = z.infer<typeof LoginSchema>["body"];

export const RefreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1),
  }),
});

export type RefreshTokenDTO = z.infer<typeof RefreshTokenSchema>["body"];

export const GoogleAuthSchema = z.object({
  body: z.object({
    idToken: z.string().min(1),
  }),
});

export type GoogleAuthDTO = z.infer<typeof GoogleAuthSchema>["body"];
