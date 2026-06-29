import { Request, Response, NextFunction } from "express";
import { ChatService } from "./chat.service";

export class ChatController {
  constructor(private readonly service: ChatService) {}

  getConversations = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const conversations = await this.service.getConversations(req.user!.id);
      res.json({ success: true, data: conversations });
    } catch (error) {
      next(error);
    }
  };

  createConversation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const conversation = await this.service.createOrGetConversation(
        req.user!.id,
        req.body
      );
      res.status(201).json({ success: true, data: conversation });
    } catch (error) {
      next(error);
    }
  };

  getMessages = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const result = await this.service.getMessages(
        req.params.id as string,
        req.user!.id,
        page,
        limit
      );
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  };
}
