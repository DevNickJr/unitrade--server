import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { UserEntity } from "@/modules/users/user.entity";
import { ConversationEntity } from "./conversation.entity";

export enum MessageType {
  TEXT = "text",
  IMAGE = "image",
}

@Entity("messages")
export class MessageEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @ManyToOne(() => ConversationEntity, (conv) => conv.messages)
  @JoinColumn({ name: "conversationId" })
  conversation!: ConversationEntity;

  @Column()
  conversationId!: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: "senderId" })
  sender!: UserEntity;

  @Column()
  senderId!: string;

  @Column({ type: "text" })
  content!: string;

  @Column({ type: "enum", enum: MessageType, default: MessageType.TEXT })
  type!: MessageType;

  @Column({ default: false })
  isRead!: boolean;

  @CreateDateColumn()
  createdAt!: Date;
}
