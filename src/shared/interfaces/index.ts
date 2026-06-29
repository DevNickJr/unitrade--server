import { JwtPayload } from "jsonwebtoken";

export enum RolesEnum {
  USER = "user",
  ADMIN = "admin",
}

export interface AccessTokenPayload extends JwtPayload {
  id: string;
  email: string;
  role: RolesEnum;
}
