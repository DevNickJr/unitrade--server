import { Router } from "express";
import { UserController } from "./user.controller";
import { AuthGuard } from "@/shared/middlewares/auth.middleware";
import validateRequest from "@/shared/middlewares/validate-request";
import {
  UpdateProfileSchema,
  NearbyQuerySchema,
  SchoolUsersParamSchema,
} from "./user.schema";
import { IdParam } from "@/shared/schemas";

export const userRoutes = (controller: UserController) => {
  const router = Router();

  router.get("/me", AuthGuard, controller.getMe);
  router.put(
    "/me",
    AuthGuard,
    validateRequest([UpdateProfileSchema]),
    controller.updateMe
  );
  router.get(
    "/nearby",
    AuthGuard,
    validateRequest([NearbyQuerySchema]),
    controller.getNearbyUsers
  );
  router.get("/schools", controller.getSchools);
  router.get(
    "/school/:schoolId",
    AuthGuard,
    validateRequest([SchoolUsersParamSchema]),
    controller.getUsersBySchool
  );
  router.get("/:id", AuthGuard, validateRequest([IdParam]), controller.getUser);

  return router;
};
