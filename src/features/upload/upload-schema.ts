import { z } from "zod";

const MB = 1024 * 1024;

export type PickedFile = { uri: string; mimeType: string; size: number };

// The same limits as the buckets and the database, checked before any upload.
export const FILE_RULES = {
    video: {
        types: {
            "video/mp4": "mp4",
            "video/quicktime": "mov",
        } as Record<string, string>,
        maxSize: 50 * MB,
        wrongType: "Choose an MP4 or QuickTime video.",
        tooLarge: "Choose a video of at most 50 MB.",
        missing: "Choose a video.",
    },
    thumbnail: {
        types: {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
        } as Record<string, string>,
        maxSize: 5 * MB,
        wrongType: "Choose a JPEG, PNG or WebP image.",
        tooLarge: "Choose an image of at most 5 MB.",
        missing: "Choose a thumbnail.",
    },
};

function file({
    types,
    maxSize,
    wrongType,
    tooLarge,
    missing,
}: (typeof FILE_RULES)["video"]) {
    return z.custom<PickedFile | null>().superRefine((value, context) => {
        const message = !value
            ? missing
            : !Object.hasOwn(types, value.mimeType)
              ? wrongType
              : value.size > maxSize
                ? tooLarge
                : null;

        if (message) {
            context.addIssue({ code: "custom", message });
        }
    });
}

// Counted as the database does, where an emoji is one character.
function text(min: number, max: number) {
    return z
        .string()
        .trim()
        .refine(
            value => [...value].length >= min,
            `Use at least ${min} characters.`,
        )
        .refine(
            value => [...value].length <= max,
            `Use at most ${max} characters.`,
        );
}

export const uploadSchema = z.object({
    title: text(3, 100),
    video: file(FILE_RULES.video),
    thumbnail: file(FILE_RULES.thumbnail),
    prompt: text(10, 2000),
});

export type UploadValues = z.infer<typeof uploadSchema>;
