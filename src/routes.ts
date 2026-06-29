import { Express } from "express";

import { authRouter } from "@/modules/auth/auth.module";
import { userRouter } from "@/modules/users/user.module";
import { listingRouter } from "@/modules/listings/listing.module";
import { chatRouter } from "@/modules/chat/chat.module";

const V1 = "/api/v1";

export function registerRoutes(app: Express) {
  app.use(`${V1}/auth`, authRouter);
  app.use(`${V1}/users`, userRouter);
  app.use(`${V1}/listings`, listingRouter);
  app.use(`${V1}/conversations`, chatRouter);
}
