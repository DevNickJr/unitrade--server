import { Repository } from "typeorm";
import { UserEntity } from "./user.entity";
import { SchoolEntity } from "./school.entity";
import CustomError from "@/shared/utils/custom-error";
import { UpdateProfileDTO, NearbyQueryDTO } from "./user.schema";

export class UserService {
  constructor(
    private readonly userRepo: Repository<UserEntity>,
    private readonly schoolRepo: Repository<SchoolEntity>
  ) {}

  async getProfile(userId: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: { school: true },
    });
    if (!user) throw new CustomError("User not found", 404);

    const { password: _, ...profile } = user;
    return profile;
  }

  async getUser(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: { school: true },
    });
    if (!user) throw new CustomError("User not found", 404);

    const { password: _, ...profile } = user;
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateProfileDTO) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new CustomError("User not found", 404);

    if (dto.firstName !== undefined) user.firstName = dto.firstName;
    if (dto.lastName !== undefined) user.lastName = dto.lastName;
    if (dto.avatar !== undefined) user.avatar = dto.avatar;
    if (dto.schoolId !== undefined) user.schoolId = dto.schoolId!;
    if (dto.latitude !== undefined) user.latitude = dto.latitude!;
    if (dto.longitude !== undefined) user.longitude = dto.longitude!;

    const saved = await this.userRepo.save(user);
    const { password: _, ...profile } = saved;
    return profile;
  }

  async getNearbyUsers(
    currentUserId: string,
    query: NearbyQueryDTO
  ) {
    const { lat, lng, radius, page, limit } = query;
    const offset = (page - 1) * limit;

    // Haversine formula for distance in km
    const results = await this.userRepo.query(
      `
      SELECT u.*, s.name as "schoolName", s.domain as "schoolDomain",
        (
          6371 * acos(
            LEAST(1.0, cos(radians($1)) * cos(radians(u.latitude)) *
            cos(radians(u.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(u.latitude)))
          )
        ) AS distance
      FROM users u
      LEFT JOIN schools s ON u."schoolId" = s.id
      WHERE u.latitude IS NOT NULL
        AND u.longitude IS NOT NULL
        AND u.id != $3
        AND (
          6371 * acos(
            LEAST(1.0, cos(radians($1)) * cos(radians(u.latitude)) *
            cos(radians(u.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(u.latitude)))
          )
        ) < $4
      ORDER BY distance
      LIMIT $5 OFFSET $6
      `,
      [lat, lng, currentUserId, radius, limit, offset]
    );

    const countResult = await this.userRepo.query(
      `
      SELECT COUNT(*) as total
      FROM users u
      WHERE u.latitude IS NOT NULL
        AND u.longitude IS NOT NULL
        AND u.id != $1
        AND (
          6371 * acos(
            LEAST(1.0, cos(radians($2)) * cos(radians(u.latitude)) *
            cos(radians(u.longitude) - radians($3)) +
            sin(radians($2)) * sin(radians(u.latitude)))
          )
        ) < $4
      `,
      [currentUserId, lat, lng, radius]
    );

    const total = parseInt(countResult[0]?.total || "0");

    // Strip passwords from results
    const data = results.map(
      ({ password: _, ...rest }: UserEntity & { distance: number }) => rest
    );

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUsersBySchool(schoolId: string, page: number, limit: number) {
    const [users, total] = await this.userRepo.findAndCount({
      where: { schoolId },
      relations: { school: true },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: "DESC" },
    });

    const data = users.map(({ password: _, ...rest }) => rest);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSchools() {
    return this.schoolRepo.find({ order: { name: "ASC" } });
  }
}
