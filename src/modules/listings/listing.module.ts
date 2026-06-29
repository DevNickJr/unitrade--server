import { AppDataSource } from "@/infrastructure/database/data-source";
import { ListingEntity } from "./listing.entity";
import { ListingService } from "./listing.service";
import { ListingController } from "./listing.controller";
import { listingRoutes } from "./listing.routes";

const listingRepo = AppDataSource.getRepository(ListingEntity);

const listingService = new ListingService(listingRepo);
const listingController = new ListingController(listingService);

export const listingRouter = listingRoutes(listingController);
