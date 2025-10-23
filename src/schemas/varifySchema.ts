import { z } from "zod";

export const varifySchema = z.object({
    varifyCode : z.string().min(6, "Varify code must be at least 6 characters long"),
})