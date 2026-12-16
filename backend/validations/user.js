import {z} from "zod";

const createUserSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8).max(15),
})

const loginUserSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(15),
})

export { createUserSchema, loginUserSchema };