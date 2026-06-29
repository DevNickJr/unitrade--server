import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { UserEntity } from "@/modules/users/user.entity";
import { ListingEntity } from "@/modules/listings/listing.entity";
import { MessageEntity } from "./message.entity";

@Entity("conversations")
export class ConversationEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: "participant1Id" })
  participant1!: UserEntity;

  @Column()
  participant1Id!: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: "participant2Id" })
  participant2!: UserEntity;

  @Column()
  participant2Id!: string;

  @ManyToOne(() => ListingEntity, { nullable: true })
  @JoinColumn({ name: "listingId" })
  listing!: ListingEntity | null;

  @Column({ nullable: true })
  listingId!: string;

  @Column({ type: "text", nullable: true })
  lastMessage!: string;

  @Column({ type: "timestamp", nullable: true })
  lastMessageAt!: Date;

  @OneToMany(() => MessageEntity, (message) => message.conversation)
  messages!: MessageEntity[];

  @CreateDateColumn()
  createdAt!: Date;
}
