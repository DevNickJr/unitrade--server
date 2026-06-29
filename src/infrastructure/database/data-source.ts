import env from "@/configs/env.config";
import { DataSource } from "typeorm";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASS,
  database: env.DB_NAME,
  entities: [__dirname + "/../../modules/**/*.entity.{js,ts}"],
  logging: env.NODE_ENV === "development",
  synchronize: env.NODE_ENV === "development",
  ssl: {
    rejectUnauthorized: false // Required for serverless hosts like Neon
  },
});
