import { AppDataSource } from "@/infrastructure/database/data-source";
import { UserEntity } from "@/modules/users/user.entity";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { authRoutes } from "./auth.routes";

const userRepo = AppDataSource.getRepository(UserEntity);

const authService = new AuthService(userRepo);
const authController = new AuthController(authService);

export const authRouter = authRoutes(authController);
