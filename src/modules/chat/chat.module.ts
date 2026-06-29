import { AppDataSource } from "@/infrastructure/database/data-source";
import { ConversationEntity } from "./conversation.entity";
import { MessageEntity } from "./message.entity";
import { ChatService } from "./chat.service";
import { ChatController } from "./chat.controller";
import { ChatGateway } from "./chat.gateway";
import { chatRoutes } from "./chat.routes";

const conversationRepo = AppDataSource.getRepository(ConversationEntity);
const messageRepo = AppDataSource.getRepository(MessageEntity);

const chatService = new ChatService(conversationRepo, messageRepo);
const chatController = new ChatController(chatService);

export const chatGateway = new ChatGateway(chatService);
export const chatRouter = chatRoutes(chatController);
