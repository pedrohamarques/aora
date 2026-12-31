import { Button } from "@pedrohalmeida/astro-native/Button";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { useTheme } from "@pedrohalmeida/astro-native/ThemeProvider";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";
import { type Control, useController } from "react-hook-form";

import { type FileKind, pickFile } from "@/features/upload/pick-file";
import type { UploadValues } from "@/features/upload/upload-schema";

type FileFieldProps = {
    control: Control<UploadValues>;
    name: FileKind;
    label: string;
    disabled: boolean;
};

export function FileField({ control, name, label, disabled }: FileFieldProps) {
    const {
        field: { value, onChange, onBlur },
        fieldState: { error },
    } = useController({ control, name });

    const theme = useTheme();

    async function choose() {
        const file = await pickFile(name);

        if (file) {
            onChange(file);
            // Says at once when the file cannot be used.
            onBlur();
        }
    }

    return (
        <Stack gap={8}>
            {value && name === "thumbnail" && (
                <Image
                    source={value.uri}
                    style={styles.preview}
                    accessibilityLabel='Chosen thumbnail'
                />
            )}
            {value && name === "video" && (
                <Text>{`Video chosen, ${(value.size / 1024 / 1024).toFixed(1)} MB.`}</Text>
            )}
            <Button variant='outline' disabled={disabled} onPress={choose}>
                {value ? `Change ${label}` : `Choose ${label}`}
            </Button>
            {error && (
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
