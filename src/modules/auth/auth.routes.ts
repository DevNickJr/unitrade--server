import { Router } from "express";
import { AuthController } from "./auth.controller";
import validateRequest from "@/shared/middlewares/validate-request";
import {
  RegisterSchema,
  LoginSchema,
  RefreshTokenSchema,
  GoogleAuthSchema,
} from "./auth.schema";

export const authRoutes = (controller: AuthController) => {
  const router = Router();

  router.post(
    "/register",
    validateRequest([RegisterSchema]),
    controller.register
  );
  router.post("/login", validateRequest([LoginSchema]), controller.login);
  router.post(
    "/refresh-token",
    validateRequest([RefreshTokenSchema]),
    controller.refreshToken
  );
  router.post(
    "/google",
    validateRequest([GoogleAuthSchema]),
    controller.googleAuth
  );

  return router;
};
