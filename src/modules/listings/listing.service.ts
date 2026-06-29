import crypto from "crypto";
import { Repository, ILike, FindOptionsWhere, Between, MoreThanOrEqual, LessThanOrEqual } from "typeorm";
import { ListingEntity, ListingStatus } from "./listing.entity";
import CustomError from "@/shared/utils/custom-error";
import { CreateListingDTO, UpdateListingDTO, SearchListingsDTO, UpdateStatusDTO } from "./listing.schema";

export class ListingService {
  constructor(private readonly repo: Repository<ListingEntity>) {}

  async create(userId: string, dto: CreateListingDTO) {
    const listing = this.repo.create({
      ...dto,
      id: crypto.randomUUID(),
      userId,
    });
    return this.repo.save(listing);
  }

  async getById(id: string) {
    const listing = await this.repo.findOne({ where: { id } });
    if (!listing) throw new CustomError("Listing not found", 404);
    return listing;
  }

  async update(id: string, userId: string, dto: UpdateListingDTO) {
    const listing = await this.repo.findOne({ where: { id } });
    if (!listing) throw new CustomError("Listing not found", 404);
    if (listing.userId !== userId) throw new CustomError("Not authorized", 403);

    Object.assign(listing, dto);
    return this.repo.save(listing);
  }

  async updateStatus(id: string, userId: string, dto: UpdateStatusDTO) {
    const listing = await this.repo.findOne({ where: { id } });
    if (!listing) throw new CustomError("Listing not found", 404);
    if (listing.userId !== userId) throw new CustomError("Not authorized", 403);

    listing.status = dto.status;
    return this.repo.save(listing);
  }

  async delete(id: string, userId: string) {
    const listing = await this.repo.findOne({ where: { id } });
    if (!listing) throw new CustomError("Listing not found", 404);
    if (listing.userId !== userId) throw new CustomError("Not authorized", 403);

    await this.repo.remove(listing);
  }

  async search(query: SearchListingsDTO) {
    const { search, category, condition, lat, lng, minPrice, maxPrice, page, limit } = query;

    // If location-based search, use raw query with Haversine
    if (lat !== undefined && lng !== undefined) {
      return this.searchNearby(query);
    }

    // Standard search with TypeORM
    const where: FindOptionsWhere<ListingEntity> = {
      status: ListingStatus.ACTIVE,
    };

    if (search) {
      where.title = ILike(`%${search}%`);
    }
    if (category) where.category = category;
    if (condition) where.condition = condition;
    if (minPrice !== undefined && maxPrice !== undefined) {
      where.price = Between(minPrice, maxPrice);
    } else if (minPrice !== undefined) {
      where.price = MoreThanOrEqual(minPrice);
    } else if (maxPrice !== undefined) {
      where.price = LessThanOrEqual(maxPrice);
    }

    const [data, total] = await this.repo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: "DESC" },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  private async searchNearby(query: SearchListingsDTO) {
    const { search, category, condition, lat, lng, radius, minPrice, maxPrice, page, limit } = query;
    const offset = (page - 1) * limit;

    let whereClause = `l.status = 'active' AND l.latitude IS NOT NULL AND l.longitude IS NOT NULL`;
    const params: (string | number)[] = [lat!, lng!];
    let paramIndex = 3;

    if (search) {
      whereClause += ` AND l.title ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (category) {
      whereClause += ` AND l.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    if (condition) {
      whereClause += ` AND l.condition = $${paramIndex}`;
      params.push(condition);
      paramIndex++;
    }
    if (minPrice !== undefined) {
      whereClause += ` AND l.price >= $${paramIndex}`;
      params.push(minPrice);
      paramIndex++;
    }
    if (maxPrice !== undefined) {
      whereClause += ` AND l.price <= $${paramIndex}`;
      params.push(maxPrice);
      paramIndex++;
    }

    const distanceExpr = `
      6371 * acos(
        LEAST(1.0, cos(radians($1)) * cos(radians(l.latitude)) *
        cos(radians(l.longitude) - radians($2)) +
        sin(radians($1)) * sin(radians(l.latitude)))
      )
    `;

    whereClause += ` AND (${distanceExpr}) < $${paramIndex}`;
    params.push(radius!);
    paramIndex++;

    const data = await this.repo.query(
      `
      SELECT l.*, (${distanceExpr}) AS distance,
        json_build_object(
          'id', u.id, 'firstName', u."firstName", 'lastName', u."lastName",
          'avatar', u.avatar, 'email', u.email
        ) as user
      FROM listings l
      JOIN users u ON l."userId" = u.id
      WHERE ${whereClause}
      ORDER BY distance
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `,
      [...params, limit, offset]
    );

    const countResult = await this.repo.query(
      `
      SELECT COUNT(*) as total
      FROM listings l
      WHERE ${whereClause}
      `,
      params
    );

    const total = parseInt(countResult[0]?.total || "0");

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getByUser(userId: string, page: number, limit: number) {
    const [data, total] = await this.repo.findAndCount({
      where: { userId },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: "DESC" },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
