import { z } from "zod";

// The same limits as the backend, so most mistakes are caught before a request.
const MIN_USERNAME = 3;
const MAX_USERNAME = 30;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;

const email = z.string().trim().pipe(z.email("Enter a valid email address."));

export const signInSchema = z.object({
    email,
    // Only asked for: the rules are for new passwords.
    password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
    username: z
        .string()
        .trim()
        // Counted as the database does, where an emoji is one character.
        .refine(
            value => [...value].length >= MIN_USERNAME,
            `Use at least ${MIN_USERNAME} characters.`,
        )
        .refine(
            value => [...value].length <= MAX_USERNAME,
            `Use at most ${MAX_USERNAME} characters.`,
        ),
    email,
    password: z
        .string()
        .min(MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters.`)
        .max(MAX_PASSWORD, `Use at most ${MAX_PASSWORD} characters.`),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
