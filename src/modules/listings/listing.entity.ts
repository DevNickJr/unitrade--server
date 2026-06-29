import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { UserEntity } from "@/modules/users/user.entity";

export enum ListingCategory {
  ELECTRONICS = "electronics",
  CLOTHING = "clothing",
  BOOKS = "books",
  FURNITURE = "furniture",
  SERVICES = "services",
  OTHER = "other",
}

export enum ListingCondition {
  NEW = "new",
  LIKE_NEW = "like_new",
  USED = "used",
  WORN = "worn",
}

export enum ListingStatus {
  ACTIVE = "active",
  SOLD = "sold",
  ARCHIVED = "archived",
}

@Entity("listings")
export class ListingEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @Column()
  title!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "decimal" })
  price!: number;

  @Column("text", { array: true, default: [] })
  images!: string[];

  @Column({ type: "enum", enum: ListingCategory, default: ListingCategory.OTHER })
  category!: ListingCategory;

  @Column({ type: "enum", enum: ListingCondition, default: ListingCondition.USED })
  condition!: ListingCondition;

  @Column({ type: "enum", enum: ListingStatus, default: ListingStatus.ACTIVE })
  status!: ListingStatus;

  @Column({ type: "decimal", nullable: true })
  latitude!: number;

  @Column({ type: "decimal", nullable: true })
  longitude!: number;

  @ManyToOne(() => UserEntity, { eager: true })
  @JoinColumn({ name: "userId" })
  user!: UserEntity;

  @Column()
  userId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
