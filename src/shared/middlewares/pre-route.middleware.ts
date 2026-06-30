import express, { type Express } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import compression from "compression";
import { corsOptions } from "@/configs/cors.config";
import logger from "@/shared/utils/logger";
import { rateLimit } from "express-rate-limit";

const globalLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn("Global Rate limit exceeded", {
      ip: req.ip,
      path: req.originalUrl,
    });
    res.status(429).json({
      success: false,
      message: "Too many requests - Global limit exceeded",
    });
  },
});

export default function preRouteMiddleware(app: Express) {
  logger.info("Registering Preroute middlewares");
  app.use(cors(corsOptions));

  app.options(/.*/, (req, res) => {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header(
      "Access-Control-Allow-Methods",
      "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS"
    );
    res.header(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, x-client-type, Cache-Control"
    );
    res.setHeader("Access-Control-Max-Age", "300");
    res.header("Access-Control-Allow-Credentials", "true");
    res.sendStatus(200);
  });

  // extends the requestAnimationFrame.query object with a setter
  app.use((req, _res, next) => {
    Object.defineProperty(req, 'query', {
      ...Object.getOwnPropertyDescriptor(req, 'query'),
      value: req.query,
      writable: true,
    });
    next();
  });

  app.use(globalLimiter);
  app.use(morgan("dev"));
  app.use(compression());
  app.use(cookieParser());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(helmet());
  app.disable("x-powered-by");
}
