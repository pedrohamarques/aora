import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { useHeaderHeight } from "expo-router/react-navigation";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** A screen that scrolls, so the keyboard never covers what is being filled in. */
export function FormScreen({ children }: { children: ReactNode }) {
    const headerHeight = useHeaderHeight();
    const { bottom } = useSafeAreaInsets();

    return (
        <KeyboardAvoidingView
            behavior='padding'
            keyboardVerticalOffset={headerHeight}
            style={styles.container}>
            <ScrollView
                // The first tap on a button presses it, not only closes the keyboard.
                keyboardShouldPersistTaps='handled'
                contentContainerStyle={{ paddingBottom: bottom }}>
                <Stack padding={16} gap={16}>
                    {children}
                </Stack>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
});
