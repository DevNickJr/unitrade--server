import { Request, Response, NextFunction } from "express";
import { ListingService } from "./listing.service";

export class ListingController {
  constructor(private readonly service: ListingService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listing = await this.service.create(req.user!.id, req.body);
      res.status(201).json({ success: true, data: listing });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listing = await this.service.getById(req.params.id as string);
      res.json({ success: true, data: listing });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listing = await this.service.update(
        req.params.id as string,
        req.user!.id,
        req.body
      );
      res.json({ success: true, data: listing });
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listing = await this.service.updateStatus(
        req.params.id as string,
        req.user!.id,
        req.body
      );
      res.json({ success: true, data: listing });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.delete(req.params.id as string, req.user!.id);
      res.json({ success: true, message: "Listing deleted" });
    } catch (error) {
      next(error);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await this.service.search(req.query as any);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  };

  getByUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await this.service.getByUser(
        req.params.userId as string,
        page,
        limit
      );
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  };
}
