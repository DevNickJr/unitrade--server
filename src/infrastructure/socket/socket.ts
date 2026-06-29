import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import * as jwt from "jsonwebtoken";
import env from "@/configs/env.config";
import { AccessTokenPayload } from "@/shared/interfaces";
import logger from "@/shared/utils/logger";

let io: Server;

export const initializeSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: env.ALLOWED_HOSTS?.split(",") || [],
      credentials: true,
    },
  });

  // Auth middleware - verify JWT before allowing connection
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token as string;
    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
      socket.data.user = decoded;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const userId = socket.data.user.id;
    logger.info(`User connected: ${userId}`);

    // Join personal room for direct notifications
    socket.join(`user:${userId}`);

    socket.on("disconnect", () => {
      logger.info(`User disconnected: ${userId}`);
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.IO not initialized");
  }
  return io;
};
