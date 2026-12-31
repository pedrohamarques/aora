import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { StyleSheet } from "react-native";

/** Stands in for a screen that is not built yet. */
export function PlaceholderScreen({ message }: { message: string }) {
    return (
        <Stack padding={16} style={styles.container}>
            <Text align='center'>{message}</Text>
        </Stack>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
