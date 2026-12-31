import {
    ThemeProvider,
    useTheme,
} from "@pedrohalmeida/astro-native/ThemeProvider";
import { ToastProvider } from "@pedrohalmeida/astro-native/Toast";
import { sizes } from "@pedrohalmeida/astro-tokens/native";
import { useFonts } from "expo-font";
import { Stack, ThemeProvider as NavigationThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AuthProvider, useAuth } from "@/features/auth/auth-provider";
import { fonts } from "@/lib/fonts";
import { getNavigationTheme } from "@/lib/navigation-theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    return (
        <AuthProvider>
            <App />
        </AuthProvider>
    );
}

function App() {
    const [loaded, error] = useFonts(fonts);
    const { status } = useAuth();
    // A font that fails to load must not leave the app on the splash screen.
    // The splash also covers reading the session, so no screen flashes by.
    const ready = (loaded || error !== null) && status !== "loading";

    useEffect(() => {
        if (ready) {
            SplashScreen.hide();
        }
    }, [ready]);

    if (!ready) {
        return null;
    }

    return (
        <ThemeProvider>
            <Navigation signedIn={status === "signedIn"} />
        </ThemeProvider>
    );
}

function Navigation({ signedIn }: { signedIn: boolean }) {
    const theme = useTheme();
    const dark = useColorScheme() === "dark";
    const { bottom } = useSafeAreaInsets();

    return (
        <NavigationThemeProvider value={getNavigationTheme(theme, dark)}>
            {/* The offset keeps toasts above the tab bar. */}
            <ToastProvider offset={bottom + sizes[64]}>
                <Stack>
                    <Stack.Protected guard={signedIn}>
                        <Stack.Screen
                            name='(tabs)'
                            options={{ headerShown: false }}
                        />
                    </Stack.Protected>
                    <Stack.Protected guard={!signedIn}>
                        <Stack.Screen
                            name='sign-in'
                            options={{ title: "Sign in" }}
                        />
                    </Stack.Protected>
                </Stack>
                <StatusBar style='auto' />
            </ToastProvider>
        </NavigationThemeProvider>
    );
}
