import { Router } from "express";
import { ListingController } from "./listing.controller";
import {
  AuthGuard,
  OptionalAuthGuard,
} from "@/shared/middlewares/auth.middleware";
import validateRequest from "@/shared/middlewares/validate-request";
import {
  CreateListingSchema,
  UpdateListingSchema,
  UpdateStatusSchema,
  SearchListingsSchema,
  UserListingsParamSchema,
} from "./listing.schema";
import { IdParam } from "@/shared/schemas";

export const listingRoutes = (controller: ListingController) => {
  const router = Router();

  router.post(
    "/",
    AuthGuard,
    validateRequest([CreateListingSchema]),
    controller.create
  );
  router.get(
    "/",
    OptionalAuthGuard,
    validateRequest([SearchListingsSchema]),
    controller.search
  );
  router.get(
    "/user/:userId",
    OptionalAuthGuard,
    validateRequest([UserListingsParamSchema]),
    controller.getByUser
  );
  router.get(
    "/:id",
    OptionalAuthGuard,
    validateRequest([IdParam]),
    controller.getById
  );
  router.put(
    "/:id",
    AuthGuard,
    validateRequest([IdParam, UpdateListingSchema]),
    controller.update
  );
  router.patch(
    "/:id/status",
    AuthGuard,
    validateRequest([IdParam, UpdateStatusSchema]),
    controller.updateStatus
  );
  router.delete(
    "/:id",
    AuthGuard,
    validateRequest([IdParam]),
    controller.delete
  );

  return router;
};
