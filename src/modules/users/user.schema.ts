import { z } from "zod";

export const UpdateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    avatar: z.string().optional(),
    schoolId: z.string().uuid().optional().nullable(),
    latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
    longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  }),
});

export type UpdateProfileDTO = z.infer<typeof UpdateProfileSchema>["body"];

export const NearbyQuerySchema = z.object({
  query: z.object({
    lat: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().min(-90).max(90)),
    lng: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().min(-180).max(180)),
    radius: z
      .string()
      .transform((val) => parseFloat(val))
      .pipe(z.number().positive())
      .optional()
      .default(5),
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

export type NearbyQueryDTO = z.infer<typeof NearbyQuerySchema>["query"];

export const SchoolUsersParamSchema = z.object({
  params: z.object({
    schoolId: z.string().min(1),
  }),
});
