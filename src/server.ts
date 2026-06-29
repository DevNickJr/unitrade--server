import "reflect-metadata";
import { createServer } from "http";
import env from "@/configs/env.config";
import { connectDB } from "@/infrastructure/database/connect";
import { initializeSocket } from "@/infrastructure/socket/socket";
import { chatGateway } from "@/modules/chat/chat.module";
import { app } from "./app";

const PORT = Number(process.env.PORT) || env.PORT;

async function bootstrap() {
  await connectDB();

  const httpServer = createServer(app);

  // Initialize Socket.IO and register chat gateway
  const io = initializeSocket(httpServer);
  chatGateway.register(io);

  httpServer.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
}

bootstrap();
