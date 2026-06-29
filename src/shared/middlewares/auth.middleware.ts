import { Request, Response, NextFunction } from "express";
import CustomError from "@/shared/utils/custom-error";
import { AccessTokenPayload, RolesEnum } from "@/shared/interfaces";
import * as jwt from "jsonwebtoken";
import env from "@/configs/env.config";
import { extractFromCookie, extractTokenFromHeader } from "../utils/auth";
import { AppDataSource } from "@/infrastructure/database/data-source";
import { UserEntity } from "@/modules/users/user.entity";

export const AuthGuard = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const token = extractFromCookie(req) || extractTokenFromHeader(req);

    if (!token) throw new CustomError("You are Not Authenticated", 401);

    const decoded = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
    if (!decoded) throw new CustomError("You are Not Authenticated", 401);

    const userRepo = AppDataSource.getRepository(UserEntity);
    const user = await userRepo.findOne({
      where: { id: decoded.id },
      relations: { school: true },
    });

    if (!user)
      throw new CustomError("Unauthorized access: User does not exist", 401);

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const OptionalAuthGuard = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const token = extractFromCookie(req) || extractTokenFromHeader(req);
    if (!token) return next();

    const decoded = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
    if (!decoded) return next();

    const userRepo = AppDataSource.getRepository(UserEntity);
    const user = await userRepo.findOne({
      where: { id: decoded.id },
      relations: { school: true },
    });

    if (user) {
      req.user = user;
    }

    next();
  } catch {
    next();
  }
};

export const RoleGuard =
  (allowedRoles: RolesEnum[]) =>
  async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new CustomError(
          "Unauthorized access: You are not authenticated",
          401
        );
      }
      if (allowedRoles.includes(req.user.role as RolesEnum)) {
        next();
      } else {
        throw new CustomError(
          "Unauthorized access: You are not allowed to perform this action",
          403
        );
      }
    } catch (error) {
      next(error);
    }
  };
