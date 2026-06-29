import { z } from "zod";
import { MessageType } from "./message.entity";

export const CreateConversationSchema = z.object({
  body: z.object({
    participantId: z.string().uuid(),
    listingId: z.string().uuid().optional(),
  }),
});

export type CreateConversationDTO = z.infer<typeof CreateConversationSchema>["body"];

export const SendMessageSchema = z.object({
  conversationId: z.string().uuid(),
  content: z.string().min(1),
  type: z.nativeEnum(MessageType).default(MessageType.TEXT),
});

export type SendMessageDTO = z.infer<typeof SendMessageSchema>;

export const GetMessagesQuerySchema = z.object({
  query: z.object({
    page: z
      .string()
      .transform((val) => parseInt(val || "1", 10))
      .pipe(z.number().int().positive())
      .optional()
      .default(1),
    limit: z
      .string()
      .transform((val) => parseInt(val || "50", 10))
      .pipe(z.number().int().positive())
      .optional()
      .default(50),
  }),
});
