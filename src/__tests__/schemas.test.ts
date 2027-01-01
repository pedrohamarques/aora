import { signUpSchema } from "@/features/auth/schemas";
import { uploadSchema } from "@/features/upload/upload-schema";

// The database counts an emoji as one character.
const text = (length: number) => "🎬".repeat(length);

test.each([
    ["username", signUpSchema.shape.username, 30],
    ["title", uploadSchema.shape.title, 100],
    ["prompt", uploadSchema.shape.prompt, 2000],
])("limits the %s as the database does", (_, field, max) => {
    expect(field.safeParse(text(max)).success).toBe(true);
    expect(field.safeParse(text(max + 1)).error?.issues[0].message).toBe(
        `Use at most ${max} characters.`,
    );
});
