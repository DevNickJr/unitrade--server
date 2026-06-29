import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { SchoolEntity } from "./school.entity";

@Entity("users")
export class UserEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ nullable: true })
  password!: string;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @Column({ nullable: true })
  avatar!: string;

  @Column({ default: "local" })
  provider!: string;

  @Column({ nullable: true })
  providerId!: string;

  @Column({ default: "user" })
  role!: string;

  @Column({ type: "decimal", nullable: true })
  latitude!: number;

  @Column({ type: "decimal", nullable: true })
  longitude!: number;

  @Column({ default: false })
  isVerified!: boolean;

  @ManyToOne(() => SchoolEntity, { nullable: true, eager: true })
  @JoinColumn({ name: "schoolId" })
  school!: SchoolEntity | null;

  @Column({ nullable: true })
  schoolId!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
