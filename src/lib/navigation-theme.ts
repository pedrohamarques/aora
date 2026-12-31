import type { Theme } from "@pedrohalmeida/astro-native/ThemeProvider";
import { textStyles } from "@pedrohalmeida/astro-tokens/native";
import type { Theme as NavigationTheme } from "expo-router";

type NavigationFont = NavigationTheme["fonts"]["regular"];

// Each Poppins weight is a font of its own, and setting `fontWeight` with it
// picks or fakes another one. The navigation types require it, hence the cast.
function font({ fontFamily }: { fontFamily: string }) {
    return { fontFamily } as NavigationFont;
}

/** The Astro colors and fonts, for the headers and tab bar of Expo Router. */
export function getNavigationTheme(
    theme: Theme,
    dark: boolean,
): NavigationTheme {
    return {
        dark,
        colors: {
            primary: theme.action.foreground,
            background: theme.background.default,
            card: theme.background.elevated,
            text: theme.text.primary,
            border: theme.border.subtle,
            notification: theme.feedback.danger.solid,
        },
        fonts: {
            regular: font(textStyles.bodyMedium),
            medium: font(textStyles.bodyMediumStrong),
            bold: font(textStyles.bodyMediumStrong),
            heavy: font(textStyles.headingLarge),
        },
    };
}
