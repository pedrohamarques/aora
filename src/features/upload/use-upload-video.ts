import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useAuth } from "@/features/auth/auth-provider";
import { type NewVideo, uploadVideo } from "@/features/upload/upload-service";

export function useUploadVideo() {
    const auth = useAuth();
    const queryClient = useQueryClient();
    const [progress, setProgress] = useState(0);

    const mutation = useMutation({
        mutationFn: async (video: NewVideo) => {
            if (auth.status !== "signedIn") {
                throw new Error("Signed out.");
            }

            setProgress(0);
            await uploadVideo(auth.session.user.id, video, setProgress);
        },
        // Every list of videos, the feed and the profile included.
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["videos"] });
        },
    });

    return {
        upload: mutation.mutateAsync,
        uploading: mutation.isPending,
        failed: mutation.isError,
        progress,
    };
}
