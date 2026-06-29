import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity("schools")
export class SchoolEntity {
  @PrimaryColumn("uuid")
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  domain!: string;

  @Column({ type: "decimal" })
  latitude!: number;

  @Column({ type: "decimal" })
  longitude!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
