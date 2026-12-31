import { File } from "expo-file-system";

import { FILE_RULES, type PickedFile } from "@/features/upload/upload-schema";
import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";

export type NewVideo = {
    title: string;
    prompt: string;
    video: PickedFile;
    thumbnail: PickedFile;
};

type Bucket = "videos" | "thumbnails";

// supabase-js reports no progress, so files are sent with a native upload task.
async function uploadFile(
    bucket: Bucket,
    path: string,
    file: PickedFile,
    onBytesSent: (bytes: number) => void,
) {
    const { data } = await supabase.auth.getSession();

    if (!data.session) {
        throw new Error("Signed out.");
    }

    const task = new File(file.uri).createUploadTask(
        `${env.supabaseUrl}/storage/v1/object/${bucket}/${path}`,
        {
            headers: {
                apikey: env.supabasePublishableKey,
                authorization: `Bearer ${data.session.access_token}`,
                "content-type": file.mimeType,
            },
            mimeType: file.mimeType,
            onProgress: ({ bytesSent }) => onBytesSent(bytesSent),
        },
    );
    const { status } = await task.uploadAsync();

    // An error response still resolves.
    if (status < 200 || status >= 300) {
        throw new Error(`Upload failed with status ${status}.`);
    }
}

/** Uploads both files under the user's folder, then adds the video. */
export async function uploadVideo(
    userId: string,
    { title, prompt, video, thumbnail }: NewVideo,
    onProgress: (fraction: number) => void,
) {
    // A new name on every attempt, so a retry never collides with the last one.
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const videoPath = `${userId}/${name}.${FILE_RULES.video.types[video.mimeType]}`;
    const thumbnailPath = `${userId}/${name}.${FILE_RULES.thumbnail.types[thumbnail.mimeType]}`;
    const total = video.size + thumbnail.size;

    // Files with no video pointing at them would only take up space.
    async function removeFiles() {
        await Promise.all([
            supabase.storage.from("videos").remove([videoPath]),
            supabase.storage.from("thumbnails").remove([thumbnailPath]),
        ]);
    }

    try {
        await uploadFile("videos", videoPath, video, sent =>
            onProgress(sent / total),
        );
        await uploadFile("thumbnails", thumbnailPath, thumbnail, sent =>
            onProgress((video.size + sent) / total),
        );
    } catch (error) {
        await removeFiles();
        throw error;
    }

    const { error, status } = await supabase.from("videos").insert({
        title,
        prompt,
        video_path: videoPath,
        thumbnail_path: thumbnailPath,
    });

    if (error) {
        // With no response the row may exist, and it needs its files.
        if (status !== 0) {
            await removeFiles();
        }

        throw error;
    }
}
