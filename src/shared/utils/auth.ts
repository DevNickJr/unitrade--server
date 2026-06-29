import * as jwt from "jsonwebtoken";
import env from "@/configs/env.config";
import { Request } from "express";
import { AccessTokenPayload } from "@/shared/interfaces";

export const signJWT = ({
  user,
  rememberMe,
}: {
  user: AccessTokenPayload;
  rememberMe?: boolean;
}) => {
  const accessOptions: jwt.SignOptions = {
    expiresIn: 12 * 60 * 60, // 12 hours in seconds
    audience: user.id,
  };
  const refreshOptions: jwt.SignOptions = {
    expiresIn: rememberMe ? 90 * 24 * 60 * 60 : 7 * 24 * 60 * 60, // 90d or 7d in seconds
    audience: user.id,
  };
  return {
    access: jwt.sign({ ...user }, env.JWT_SECRET, accessOptions),
    refresh: jwt.sign({ ...user }, env.JWT_REFRESH_SECRET, refreshOptions),
  };
};

export const verifyJWT = (token: string) => {
  return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
};

export const verifyRefreshJWT = (token: string) => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as AccessTokenPayload;
};

export const extractTokenFromHeader = (
  request: Request
): string | undefined => {
  const [type, token] = request.headers.authorization?.split(" ") || [];
  return type === "Bearer" ? token : undefined;
};

export const extractFromCookie = (req: Request): string | null => {
  let token: string | null = null;
  if (req && req.cookies) {
    token = req.cookies["Authentication"];
  }
  return token;
};
