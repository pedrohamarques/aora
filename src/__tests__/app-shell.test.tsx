import { useToast } from "@pedrohalmeida/astro-native/Toast";
import { themes } from "@pedrohalmeida/astro-tokens/native";
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { Pressable, Text } from "react-native";

import TabsLayout from "@/app/(tabs)/_layout";
import HomeScreen from "@/app/(tabs)/index";
import ProfileScreen from "@/app/(tabs)/profile";
import UploadScreen from "@/app/(tabs)/upload";
import RootLayout from "@/app/_layout";
import { getNavigationTheme } from "@/lib/navigation-theme";

// The routes are passed in one by one. With `renderRouter("./src/app")`,
// expo-router 58.1.2 fails to render the layout under Jest.
const routes = {
    _layout: RootLayout,
    "(tabs)/_layout": TabsLayout,
    "(tabs)/index": HomeScreen,
    "(tabs)/upload": UploadScreen,
    "(tabs)/profile": ProfileScreen,
};

test("opens on the home tab and switches tabs", async () => {
    await renderRouter(routes);

    expect(screen.getByText("Videos will show up here.")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: /Profile/ }));

    expect(screen.getByText("Your profile comes later.")).toBeOnTheScreen();
});

test("lets any screen show a toast", async () => {
    function ToastScreen() {
        const toast = useToast();

        return (
            <Pressable onPress={() => toast.show({ message: "Saved" })}>
                <Text>Save</Text>
            </Pressable>
        );
    }

    await renderRouter({ ...routes, "(tabs)/index": ToastScreen });
    await fireEvent.press(screen.getByText("Save"));

    expect(screen.getByText("Saved")).toBeOnTheScreen();
});

test.each(["light", "dark"] as const)(
    "styles the navigation with the %s theme",
    scheme => {
        const theme = themes[scheme];
        const { colors, fonts } = getNavigationTheme(theme, scheme === "dark");

        expect(colors.background).toBe(theme.background.default);
        expect(colors.text).toBe(theme.text.primary);
        expect(fonts.bold).toEqual({ fontFamily: "Poppins-SemiBold" });
    },
);
