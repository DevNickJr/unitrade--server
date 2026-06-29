import { UserEntity } from "@/modules/users/user.entity";

export {};

declare global {
  namespace Express {
    interface Request {
      user?: UserEntity;
      rawBody?: string;
    }
  }
}
