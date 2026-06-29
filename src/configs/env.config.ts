import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(4002),

  // Database (PostgreSQL)
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().default(5432),
  DB_USER: z.string().default("postgres"),
  DB_PASS: z.string().default("postgres"),
  DB_NAME: z.string().default("unitrade"),

  // Auth
  JWT_SECRET: z.string(),
  JWT_REFRESH_SECRET: z.string(),

  // Google OAuth
  GOOGLE_CLIENT_ID: z.string().default(""),

  // CORS
  ALLOWED_HOSTS: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "Invalid environment variables:",
    parsed.error.flatten().fieldErrors
  );
  process.exit(1);
}

const env = parsed.data;

export default env;
