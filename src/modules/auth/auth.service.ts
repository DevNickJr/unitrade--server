import bcrypt from "bcrypt";
import crypto from "crypto";
import { Repository } from "typeorm";
import { OAuth2Client } from "google-auth-library";
import { UserEntity } from "@/modules/users/user.entity";
import { RolesEnum } from "@/shared/interfaces";
import { signJWT, verifyRefreshJWT } from "@/shared/utils/auth";
import CustomError from "@/shared/utils/custom-error";
import env from "@/configs/env.config";
import { RegisterDTO, LoginDTO, GoogleAuthDTO } from "./auth.schema";

export class AuthService {
  private googleClient: OAuth2Client;

  constructor(private readonly userRepo: Repository<UserEntity>) {
    this.googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);
  }

  async register(dto: RegisterDTO) {
    const existing = await this.userRepo.findOne({
      where: { email: dto.email },
    });
    if (existing) throw new CustomError("User already exists", 409);

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = this.userRepo.create({
      id: crypto.randomUUID(),
      email: dto.email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      provider: "local",
      role: RolesEnum.USER,
    });

    const saved = await this.userRepo.save(user);

    const tokens = this.generateTokens(saved);

    return {
      user: this.sanitizeUser(saved),
      ...tokens,
    };
  }

  async login(dto: LoginDTO) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email },
    });

    if (!user || !user.password) {
      throw new CustomError("Invalid credentials", 401);
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatches) {
      throw new CustomError("Invalid credentials", 401);
    }

    const tokens = this.generateTokens(user, dto.rememberMe);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    const decoded = verifyRefreshJWT(refreshToken);
    const user = await this.userRepo.findOne({ where: { id: decoded.id } });

    if (!user) {
      throw new CustomError("Unauthorized access: User does not exist", 401);
    }

    const tokens = this.generateTokens(user);

    return {
      ...tokens,
    };
  }

  async googleAuth(dto: GoogleAuthDTO) {
    const ticket = await this.googleClient.verifyIdToken({
      idToken: dto.idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new CustomError("Invalid Google token", 401);
    }

    let user = await this.userRepo.findOne({
      where: { email: payload.email },
    });

    if (!user) {
      // Create new user from Google data
      user = this.userRepo.create({
        id: crypto.randomUUID(),
        email: payload.email,
        firstName: payload.given_name || "",
        lastName: payload.family_name || "",
        avatar: payload.picture || undefined,
        provider: "google",
        providerId: payload.sub,
        isVerified: true,
        role: RolesEnum.USER,
      });
      user = await this.userRepo.save(user);
    } else if (user.provider === "local") {
      // Link Google to existing local account
      user.providerId = payload.sub;
      if (!user.avatar && payload.picture) {
        user.avatar = payload.picture;
      }
      user = await this.userRepo.save(user);
    }

    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  private generateTokens(user: UserEntity, rememberMe?: boolean) {
    const { access, refresh } = signJWT({
      user: {
        id: user.id,
        email: user.email,
        role: user.role as RolesEnum,
      },
      rememberMe,
    });

    return {
      accessToken: access,
      refreshToken: refresh,
    };
  }

  private sanitizeUser(user: UserEntity) {
    const { password: _, ...rest } = user;
    return rest;
  }
}
