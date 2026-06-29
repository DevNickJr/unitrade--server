import { Router } from "express";
import { ChatController } from "./chat.controller";
import { AuthGuard } from "@/shared/middlewares/auth.middleware";
import validateRequest from "@/shared/middlewares/validate-request";
import { CreateConversationSchema, GetMessagesQuerySchema } from "./chat.schema";
import { IdParam } from "@/shared/schemas";

export const chatRoutes = (controller: ChatController) => {
  const router = Router();

  router.get("/", AuthGuard, controller.getConversations);
  router.post(
    "/",
    AuthGuard,
    validateRequest([CreateConversationSchema]),
    controller.createConversation
  );
  router.get(
    "/:id/messages",
    AuthGuard,
    validateRequest([IdParam, GetMessagesQuerySchema]),
    controller.getMessages
  );

  return router;
};
