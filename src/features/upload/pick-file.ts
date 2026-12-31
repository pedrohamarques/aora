import { File } from "expo-file-system";
import {
    launchImageLibraryAsync,
    UIImagePickerPreferredAssetRepresentationMode,
} from "expo-image-picker";

import { FILE_RULES, type PickedFile } from "@/features/upload/upload-schema";

export type FileKind = keyof typeof FILE_RULES;

// For the rare file the picker gives no type for.
function typeFromName(kind: FileKind, uri: string) {
    const extension = uri.split(".").at(-1)?.toLowerCase();
    const match = Object.entries(FILE_RULES[kind].types).find(
        ([, known]) => known === (extension === "jpeg" ? "jpg" : extension),
    );

    return match?.[0] ?? "";
}

/** Opens the library. Returns `null` when nothing is chosen. */
export async function pickFile(kind: FileKind): Promise<PickedFile | null> {
    const result = await launchImageLibraryAsync({
        mediaTypes: kind === "video" ? "videos" : "images",
        // Converts iOS photos in formats such as HEIC to JPEG.
        preferredAssetRepresentationMode:
            UIImagePickerPreferredAssetRepresentationMode.Compatible,
    });

    if (result.canceled) {
        return null;
    }

    const [{ uri, mimeType, fileSize }] = result.assets;

    return {
        uri,
        mimeType: mimeType ?? typeFromName(kind, uri),
        size: fileSize ?? new File(uri).size,
    };
}
