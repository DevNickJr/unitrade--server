import { AppDataSource } from "@/infrastructure/database/data-source";
import { UserEntity } from "./user.entity";
import { SchoolEntity } from "./school.entity";
import { UserService } from "./user.service";
import { UserController } from "./user.controller";
import { userRoutes } from "./user.routes";

const userRepo = AppDataSource.getRepository(UserEntity);
const schoolRepo = AppDataSource.getRepository(SchoolEntity);

const userService = new UserService(userRepo, schoolRepo);
const userController = new UserController(userService);

export const userRouter = userRoutes(userController);
