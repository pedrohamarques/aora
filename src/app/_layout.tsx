// First, so that a failure while the app starts is reported too.
import "@/lib/sentry";

import {
    ThemeProvider,
    useTheme,
} from "@pedrohalmeida/astro-native/ThemeProvider";
import { ToastProvider } from "@pedrohalmeida/astro-native/Toast";
import { sizes } from "@pedrohalmeida/astro-tokens/native";
import * as Sentry from "@sentry/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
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
import { queryClient } from "@/lib/query-client";

SplashScreen.preventAutoHideAsync();

function RootLayout() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <App />
            </AuthProvider>
        </QueryClientProvider>
    );
}

export default Sentry.wrap(RootLayout);

function App() {
    const [loaded, error] = useFonts(fonts);
    const auth = useAuth();
    const { status } = auth;
    const userId = auth.status === "signedIn" ? auth.session.user.id : null;
    // A font that fails to load must not leave the app on the splash screen.
    // The splash also covers reading the session, so no screen flashes by.
    const ready = (loaded || error !== null) && status !== "loading";

    useEffect(() => {
        if (ready) {
            SplashScreen.hide();
        }
    }, [ready]);

    // Tells apart the users an error reaches, by id alone.
    useEffect(() => {
        Sentry.setUser(userId === null ? null : { id: userId });
    }, [userId]);

    // The next account must not see what the last one loaded.
    useEffect(() => {
        if (status === "signedOut") {
            queryClient.clear();
        }
    }, [status]);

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
                {/* The header is see-through by default on iOS 26. */}
                <Stack
                    screenOptions={{
                        headerTransparent: false,
                        headerBackButtonDisplayMode: "minimal",
                    }}>
                    <Stack.Protected guard={signedIn} redirectTo='onboarding'>
                        <Stack.Screen
                            name='(tabs)'
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name='search'
                            options={{ title: "Search" }}
                        />
                    </Stack.Protected>
                    <Stack.Protected guard={!signedIn}>
                        <Stack.Screen
                            name='onboarding'
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name='sign-in'
                            options={{ title: "Sign in" }}
                        />
                        <Stack.Screen
                            name='sign-up'
                            options={{ title: "Sign up" }}
                        />
                    </Stack.Protected>
                </Stack>
                <StatusBar style='auto' />
            </ToastProvider>
        </NavigationThemeProvider>
    );
}
