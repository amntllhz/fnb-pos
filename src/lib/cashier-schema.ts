import { z } from "zod"

export const cashierSchema = z.object({
    name: z.string().trim().min(1).max(50),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8).max(128),
})