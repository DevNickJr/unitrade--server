import { Server, Socket } from "socket.io";
import { ChatService } from "./chat.service";
import { SendMessageSchema } from "./chat.schema";
import logger from "@/shared/utils/logger";

export class ChatGateway {
  constructor(private readonly chatService: ChatService) {}

  register(io: Server) {
    io.on("connection", (socket: Socket) => {
      const userId = socket.data.user?.id;
      if (!userId) return;

      socket.on("join_conversation", ({ conversationId }: { conversationId: string }) => {
        socket.join(`conversation:${conversationId}`);
        logger.info(`User ${userId} joined conversation ${conversationId}`);
      });

      socket.on("leave_conversation", ({ conversationId }: { conversationId: string }) => {
        socket.leave(`conversation:${conversationId}`);
        logger.info(`User ${userId} left conversation ${conversationId}`);
      });

      socket.on("send_message", async (data: unknown) => {
        try {
          const parsed = SendMessageSchema.parse(data);
          const message = await this.chatService.sendMessage(
            userId,
            parsed.conversationId,
            parsed.content,
            parsed.type
          );

          // Broadcast to conversation room (frontend handles it)
          io.to(`conversation:${parsed.conversationId}`).emit(
            "new_message",
            message
          );
        } catch (error) {
          logger.error(`send_message error: ${error}`);
          socket.emit("error", { message: "Failed to send message" });
        }
      });

      socket.on("typing", ({ conversationId }: { conversationId: string }) => {
        socket
          .to(`conversation:${conversationId}`)
          .emit("user_typing", { conversationId, userId });
      });

      socket.on("stop_typing", ({ conversationId }: { conversationId: string }) => {
        socket
          .to(`conversation:${conversationId}`)
          .emit("user_stop_typing", { conversationId, userId });
      });

      socket.on("mark_read", async ({ conversationId }: { conversationId: string }) => {
        try {
          await this.chatService.markRead(conversationId, userId);
          socket
            .to(`conversation:${conversationId}`)
            .emit("messages_read", { conversationId, readBy: userId });
        } catch (error) {
          logger.error(`mark_read error: ${error}`);
        }
      });
    });
  }
}
