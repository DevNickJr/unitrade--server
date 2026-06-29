import { z } from "zod";
import { ListingCategory, ListingCondition, ListingStatus } from "./listing.entity";

export const CreateListingSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    description: z.string().min(1),
    price: z.coerce.number().positive(),
    images: z.array(z.string()).default([]),
    category: z.nativeEnum(ListingCategory).default(ListingCategory.OTHER),
    condition: z.nativeEnum(ListingCondition).default(ListingCondition.USED),
    latitude: z.coerce.number().min(-90).max(90).optional(),
    longitude: z.coerce.number().min(-180).max(180).optional(),
  }),
});

export type CreateListingDTO = z.infer<typeof CreateListingSchema>["body"];

export const UpdateListingSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().min(1).optional(),
    price: z.coerce.number().positive().optional(),
    images: z.array(z.string()).optional(),
    category: z.nativeEnum(ListingCategory).optional(),
    condition: z.nativeEnum(ListingCondition).optional(),
    latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
    longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  }),
});

export type UpdateListingDTO = z.infer<typeof UpdateListingSchema>["body"];

export const UpdateStatusSchema = z.object({
  body: z.object({
    status: z.enum([ListingStatus.SOLD, ListingStatus.ARCHIVED]),
  }),
});

export type UpdateStatusDTO = z.infer<typeof UpdateStatusSchema>["body"];

export const SearchListingsSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    category: z.nativeEnum(ListingCategory).optional(),
    condition: z.nativeEnum(ListingCondition).optional(),
    lat: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().min(-90).max(90))
      .optional(),
    lng: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().min(-180).max(180))
      .optional(),
    radius: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().positive())
      .optional()
      .default(10),
    minPrice: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().positive())
      .optional(),
    maxPrice: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().positive())
      .optional(),
    page: z
      .string()
      .transform((val) => parseInt(val || "1", 10))
      .pipe(z.number().int().positive())
      .optional()
      .default(1),
    limit: z
      .string()
      .transform((val) => parseInt(val || "20", 10))
      .pipe(z.number().int().positive())
      .optional()
      .default(20),
  }),
});

export type SearchListingsDTO = z.infer<typeof SearchListingsSchema>["query"];

export const UserListingsParamSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
  }),
});
