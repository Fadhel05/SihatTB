import { z } from "zod";

export const ComplaintCreateSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter").max(120, "Judul maksimal 120 karakter"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter").max(4000, "Deskripsi maksimal 4000 karakter"),
});

export type ComplaintCreateType = z.infer<typeof ComplaintCreateSchema>;