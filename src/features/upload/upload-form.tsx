import { zodResolver } from "@hookform/resolvers/zod";
import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Button } from "@pedrohalmeida/astro-native/Button";
import { ProgressBar } from "@pedrohalmeida/astro-native/ProgressBar";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { useToast } from "@pedrohalmeida/astro-native/Toast";
import { useForm } from "react-hook-form";

import { FormTextInput } from "@/features/auth/form-text-input";
import { FileField } from "@/features/upload/file-field";
import {
    uploadSchema,
    type UploadValues,
} from "@/features/upload/upload-schema";
import { useUploadVideo } from "@/features/upload/use-upload-video";

export function UploadForm({ onUploaded }: { onUploaded: () => void }) {
    const toast = useToast();
    const { upload, uploading, failed, progress } = useUploadVideo();
    const { control, handleSubmit, reset } = useForm<UploadValues>({
        resolver: zodResolver(uploadSchema),
        defaultValues: {
            title: "",
            video: null,
            thumbnail: null,
            prompt: "",
        },
        mode: "onTouched",
    });

    const submit = handleSubmit(async ({ video, thumbnail, ...values }) => {
        // The schema has already refused a missing file.
        if (!video || !thumbnail) {
            return;
        }

        try {
            await upload({ ...values, video, thumbnail });
        } catch {
            // The form keeps what was filled in, and the banner says it failed.
            return;
        }

        reset();
        toast.show({ message: "Video uploaded.", intent: "success" });
        onUploaded();
    });

    return (
        <Stack gap={16}>
            {failed && (
                <Banner intent='danger'>
                    Could not upload the video. Check your connection and try
                    again.
                </Banner>
            )}
            <FormTextInput
                control={control}
                name='title'
                label='Title'
                disabled={uploading}
            />
            <FileField
                control={control}
                name='video'
                label='video'
                disabled={uploading}
            />
            <FileField
                control={control}
                name='thumbnail'
                label='thumbnail'
                disabled={uploading}
            />
            <FormTextInput
                control={control}
                name='prompt'
                label='AI prompt'
                helperText='The prompt that made the video.'
                disabled={uploading}
                multiline
            />
            {uploading && (
                <ProgressBar
                    value={Math.round(progress * 100)}
                    label='Uploading'
                    showValue
                />
            )}
            <Button
                fill
                loading={uploading}
                onPress={() => {
                    submit();
                }}>
                Upload
            </Button>
        </Stack>
    );
}
