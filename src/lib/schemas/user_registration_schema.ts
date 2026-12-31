import { z } from "zod";

export interface NewUserFormData {
    name: string;
    email: string;
    phoneNumber: string;
    sex: string;
    role: string;
}

export interface ActionResponse {
    success: boolean;
    message: string;
    errors?: {
      [K in keyof NewUserFormData]?: string[];
    };
    emailExists?: boolean;
  }
  

export const UserRegistrationSchema = z.object({
    id: z.number().optional(),
    name: z.string().trim(),
    email: z.string().trim().email({ error: "Invalid email address" }),
    phoneNumber: z.string().trim(),
    sex: z.enum(["male", "female"]),
    role: z.string().trim().transform((val) => val || "user")
})

export type UserRegistration = z.infer<typeof UserRegistrationSchema>;

export const UserDetailsUpdateSchema = z.object({
    fullName: z.string().trim().min(1).max(100),
    phoneNumber: z.string().trim().regex(/^05\d{8}$/),
    sex: z.enum(["male", "female"]),
})

export type UserDetailsUpdate = z.infer<typeof UserDetailsUpdateSchema>;