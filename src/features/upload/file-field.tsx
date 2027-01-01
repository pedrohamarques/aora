import { Button } from "@pedrohalmeida/astro-native/Button";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { useTheme } from "@pedrohalmeida/astro-native/ThemeProvider";
import { useToast } from "@pedrohalmeida/astro-native/Toast";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import { type Control, useController } from "react-hook-form";

import { type FileKind, pickFile } from "@/features/upload/pick-file";
import type { UploadValues } from "@/features/upload/upload-schema";
import { reportError } from "@/lib/report-error";

type FileFieldProps = {
    control: Control<UploadValues>;
    name: FileKind;
    label: string;
    disabled: boolean;
    /** The picker is preparing this file, which can take a while. */
    picking: boolean;
    onPickingChange: (picking: boolean) => void;
};

export function FileField({
    control,
    name,
    label,
    disabled,
    picking,
    onPickingChange,
}: FileFieldProps) {
    const {
        field: { value, onChange, onBlur },
        fieldState: { error },
    } = useController({ control, name });

    const theme = useTheme();
    const toast = useToast();

    async function choose() {
        onPickingChange(true);

        try {
            const file = await pickFile(name);

            if (file) {
                onChange(file);
                // Says at once when the file cannot be used.
                onBlur();
            }
        } catch (error) {
            reportError(error);
            toast.show({
                message: `Could not open the ${label}.`,
                intent: "danger",
            });
        }

        // Not in a `finally`, which the React Compiler cannot handle yet.
        onPickingChange(false);
    }

    return (
        <Stack gap={8}>
            {picking && (
                <Text aria-live='polite'>{`Preparing the ${label}…`}</Text>
            )}
            {!picking && value && name === "thumbnail" && (
                <Image
                    source={value.uri}
                    style={styles.preview}
                    accessibilityLabel='Chosen thumbnail'
                />
            )}
            {!picking && value && name === "video" && (
                <Text>{`Video chosen, ${(value.size / 1024 / 1024).toFixed(1)} MB.`}</Text>
            )}
            <Button
                variant='outline'
                disabled={disabled}
                loading={picking}
                onPress={() => {
                    choose();
                }}>
                {value ? `Change ${label}` : `Choose ${label}`}
            </Button>
            {!picking && error && (
                <Text variant='caption' color={theme.feedback.danger.text}>
                    {error.message ?? ""}
                </Text>
            )}
        </Stack>
    );
}

const styles = StyleSheet.create({
    preview: { width: "100%", aspectRatio: 16 / 9 },
});
