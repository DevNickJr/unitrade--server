import { Request, Response, NextFunction } from "express";
import { UserService } from "./user.service";

export class UserController {
  constructor(private readonly service: UserService) {}

  getMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await this.service.getProfile(req.user!.id);
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  };

  updateMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await this.service.updateProfile(
        req.user!.id,
        req.body
      );
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  };

  getUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.service.getUser(req.params.id as string);
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  getNearbyUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getNearbyUsers(
        req.user!.id,
        req.query as any // eslint-disable-line @typescript-eslint/no-explicit-any
      );
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  };

  getUsersBySchool = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await this.service.getUsersBySchool(
        req.params.schoolId as string,
        page,
        limit
      );
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  };

  getSchools = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const schools = await this.service.getSchools();
      res.json({ success: true, data: schools });
    } catch (error) {
      next(error);
    }
  };
}
