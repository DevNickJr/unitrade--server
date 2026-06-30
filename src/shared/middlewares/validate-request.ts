import logger from "@/shared/utils/logger";
import { Request, Response, NextFunction } from "express";
import { ZodObject } from "zod";

const validateRequest =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (schemas: ZodObject<any>[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.info("validation started");
      let query = {};
      let params = {};
      let body = {};

      schemas?.map((schema) => {
        const validObj = schema.parse({
          body: req.body,
          query: req.query,
          params: req.params,
        });

        if (validObj.body) body = { ...body, ...validObj.body };
        if (validObj.query) query = { ...query, ...validObj.query };
        if (validObj.params) params = { ...params, ...validObj.params };
      });

      req.body = body;
      req.query = query;
      req.params = params;

      logger.info("validation complete");
      next();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      console.log({ e })
      const firstIssue = e.issues?.[0];
      logger.error("validation failed");

      res.status(400).json({
        success: false,
        message: firstIssue?.message || "Validation failed",
        errors: e.issues || e,
      });
    }
  };

export default validateRequest;
