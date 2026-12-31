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

import { fonts } from "@/lib/fonts";
import { getNavigationTheme } from "@/lib/navigation-theme";
// Imported here so a missing setting is reported as soon as the app starts.
import "@/lib/supabase";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [loaded, error] = useFonts(fonts);
    // A font that fails to load must not leave the app on the splash screen.
    const ready = loaded || error !== null;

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
            <Navigation />
        </ThemeProvider>
    );
}

function Navigation() {
    const theme = useTheme();
    const dark = useColorScheme() === "dark";
    const { bottom } = useSafeAreaInsets();

    return (
        <NavigationThemeProvider value={getNavigationTheme(theme, dark)}>
            {/* The offset keeps toasts above the tab bar. */}
            <ToastProvider offset={bottom + sizes[64]}>
                <Stack>
                    <Stack.Screen
                        name='(tabs)'
                        options={{ headerShown: false }}
                    />
                </Stack>
                <StatusBar style='auto' />
            </ToastProvider>
        </NavigationThemeProvider>
    );
}
