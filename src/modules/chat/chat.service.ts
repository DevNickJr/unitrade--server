import crypto from "crypto";
import { Repository } from "typeorm";
import { ConversationEntity } from "./conversation.entity";
import { MessageEntity, MessageType } from "./message.entity";
import CustomError from "@/shared/utils/custom-error";
import { CreateConversationDTO } from "./chat.schema";

export class ChatService {
  constructor(
    private readonly conversationRepo: Repository<ConversationEntity>,
    private readonly messageRepo: Repository<MessageEntity>
  ) {}

  async createOrGetConversation(userId: string, dto: CreateConversationDTO) {
    if (userId === dto.participantId) {
      throw new CustomError("Cannot create conversation with yourself", 400);
    }

    // Check for existing conversation between these two users
    const existing = await this.conversationRepo
      .createQueryBuilder("c")
      .where(
        "(c.participant1Id = :userId AND c.participant2Id = :participantId) OR (c.participant1Id = :participantId AND c.participant2Id = :userId)",
        { userId, participantId: dto.participantId }
      )
      .leftJoinAndSelect("c.participant1", "p1")
      .leftJoinAndSelect("c.participant2", "p2")
      .leftJoinAndSelect("c.listing", "listing")
      .getOne();

    if (existing) return existing;

    // Create new conversation
    const conversation = this.conversationRepo.create({
      id: crypto.randomUUID(),
      participant1Id: userId,
      participant2Id: dto.participantId,
      listingId: dto.listingId || undefined,
    });

    const saved = await this.conversationRepo.save(conversation);

    return this.conversationRepo.findOne({
      where: { id: saved.id },
      relations: {
        participant1: true,
        participant2: true,
        listing: true,
      },
    });
  }

  async getConversations(userId: string) {
    const conversations = await this.conversationRepo
      .createQueryBuilder("c")
      .where("c.participant1Id = :userId OR c.participant2Id = :userId", {
        userId,
      })
      .leftJoinAndSelect("c.participant1", "p1")
      .leftJoinAndSelect("c.participant2", "p2")
      .leftJoinAndSelect("c.listing", "listing")
      .orderBy("c.lastMessageAt", "DESC", "NULLS LAST")
      .addOrderBy("c.createdAt", "DESC")
      .getMany();

    // Add unread count for each conversation
    const results = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await this.messageRepo.count({
          where: {
            conversationId: conv.id,
            isRead: false,
            senderId: conv.participant1Id === userId ? conv.participant2Id : conv.participant1Id,
          },
        });
        return { ...conv, unreadCount };
      })
    );

    return results;
  }

  async getMessages(
    conversationId: string,
    userId: string,
    page: number,
    limit: number
  ) {
    // Verify user is a participant
    const conversation = await this.conversationRepo.findOne({
      where: { id: conversationId },
    });

    if (!conversation) throw new CustomError("Conversation not found", 404);
    if (
      conversation.participant1Id !== userId &&
      conversation.participant2Id !== userId
    ) {
      throw new CustomError("Not authorized to view this conversation", 403);
    }

    const [messages, total] = await this.messageRepo.findAndCount({
      where: { conversationId },
      relations: { sender: true },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: "DESC" },
    });

    return {
      data: messages,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async sendMessage(
    senderId: string,
    conversationId: string,
    content: string,
    type: MessageType = MessageType.TEXT
  ) {
    // Verify sender is a participant
    const conversation = await this.conversationRepo.findOne({
      where: { id: conversationId },
    });

    if (!conversation) throw new CustomError("Conversation not found", 404);
    if (
      conversation.participant1Id !== senderId &&
      conversation.participant2Id !== senderId
    ) {
      throw new CustomError("Not authorized", 403);
    }

    const message = this.messageRepo.create({
      id: crypto.randomUUID(),
      conversationId,
      senderId,
      content,
      type,
    });

    const saved = await this.messageRepo.save(message);

    // Update conversation's last message
    conversation.lastMessage = content;
    conversation.lastMessageAt = new Date();
    await this.conversationRepo.save(conversation);

    // Reload with sender relation
    return this.messageRepo.findOne({
      where: { id: saved.id },
      relations: { sender: true },
    });
  }

  async markRead(conversationId: string, userId: string) {
    await this.messageRepo
      .createQueryBuilder()
      .update(MessageEntity)
      .set({ isRead: true })
      .where("conversationId = :conversationId", { conversationId })
      .andWhere("senderId != :userId", { userId })
      .andWhere("isRead = false")
      .execute();
  }
}
