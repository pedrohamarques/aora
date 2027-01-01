import { Button } from "@pedrohalmeida/astro-native/Button";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { useTheme } from "@pedrohalmeida/astro-native/ThemeProvider";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { OnboardingArt } from "@/components/onboarding-art";

export default function OnboardingScreen() {
    const theme = useTheme();
    const router = useRouter();

    return (
        <SafeAreaView
            style={[
                styles.container,
                { backgroundColor: theme.background.default },
            ]}>
            <ScrollView contentContainerStyle={styles.content}>
                <Stack padding={16} gap={32}>
                    <Stack align='center'>
                        <Logo size={64} />
                    </Stack>
                    <OnboardingArt />
                    <Stack gap={16}>
                        <Text variant='headingLarge' align='center'>
                            Discover endless possibilities with aora
                        </Text>
                        <Text align='center' color={theme.text.secondary}>
                            Share your videos and explore what others are
                            making.
                        </Text>
                    </Stack>
                    <Stack gap={8}>
                        <Button fill onPress={() => router.push("/sign-up")}>
                            Create an account
                        </Button>
                        <Button
                            fill
                            variant='outline'
                            onPress={() => router.push("/sign-in")}>
                            Sign in
                        </Button>
                    </Stack>
                </Stack>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { flexGrow: 1, justifyContent: "center" },
});
