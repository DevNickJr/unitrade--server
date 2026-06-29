import { z } from "zod";

export const PaginationQuerySchema = z.object({
  query: z.object({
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
    search: z.string().optional(),
  }),
});

export type PaginationQueryDTO = z.infer<typeof PaginationQuerySchema>["query"];

export const IdParam = z.object({
  params: z.object({
    id: z.string().min(1, { message: "Id is required" }),
  }),
});

export type IdParamDTO = z.infer<typeof IdParam>["params"];
