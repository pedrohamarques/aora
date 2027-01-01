import { useToast } from "@pedrohalmeida/astro-native/Toast";
import { themes } from "@pedrohalmeida/astro-tokens/native";
import type { Session } from "@supabase/supabase-js";
import { router } from "expo-router";
import {
    act,
    fireEvent,
    renderRouter,
    screen,
} from "expo-router/testing-library";
import { Pressable, Text } from "react-native";

import TabsLayout from "@/app/(tabs)/_layout";
import HomeScreen from "@/app/(tabs)/index";
import ProfileScreen from "@/app/(tabs)/profile";
import UploadScreen from "@/app/(tabs)/upload";
import RootLayout from "@/app/_layout";
import OnboardingScreen from "@/app/onboarding";
import SearchScreen from "@/app/search";
import SignInScreen from "@/app/sign-in";
import SignUpScreen from "@/app/sign-up";
import * as authService from "@/features/auth/auth-service";
import * as usersService from "@/features/profile/users-service";
import * as videosService from "@/features/videos/videos-service";
import { getNavigationTheme } from "@/lib/navigation-theme";
import { queryClient } from "@/lib/query-client";

// The routes are passed in one by one. With `renderRouter("./src/app")`,
// expo-router 58.1.2 fails to render the layout under Jest.
const routes = {
    _layout: RootLayout,
    onboarding: OnboardingScreen,
    search: SearchScreen,
    "sign-in": SignInScreen,
    "sign-up": SignUpScreen,
    "(tabs)/_layout": TabsLayout,
    "(tabs)/index": HomeScreen,
    "(tabs)/upload": UploadScreen,
    "(tabs)/profile": ProfileScreen,
};

const session = { user: { id: "user-id" } } as Session;
const unsubscribe = jest.fn();
const signInButton = { name: "Sign in" };
const createButton = { name: "Create an account" };
let emit: (session: Session | null) => void;

/** Starts with the given session, or still reading it when there is none. */
function mockSession(initial?: Session | null) {
    jest.spyOn(videosService, "listFeed").mockResolvedValue({
        videos: [],
        next: null,
    });
    jest.spyOn(videosService, "listLatestVideos").mockResolvedValue([]);
    jest.spyOn(videosService, "listCreatorVideos").mockResolvedValue({
        videos: [],
        next: null,
    });
    jest.spyOn(usersService, "getProfile").mockResolvedValue({
        id: "user-id",
        username: "ana",
    });
    jest.spyOn(authService, "onSessionChange").mockImplementation(listener => {
        emit = listener;

        if (initial !== undefined) {
            listener(initial);
        }

        return unsubscribe;
    });
}

afterEach(() => {
    jest.restoreAllMocks();
    unsubscribe.mockClear();
});

test("shows no screen while the session is read", async () => {
    mockSession();
    await renderRouter(routes);

    expect(screen.queryByRole("button", createButton)).toBeNull();
    expect(screen.queryByText("No videos yet.")).toBeNull();
});

test("opens onboarding without a session", async () => {
    mockSession(null);
    await renderRouter(routes);

    expect(screen).toHavePathname("/onboarding");
    expect(screen.getByLabelText("aora")).toBeOnTheScreen();
});

test("keeps the tabs closed to a signed out deep link", async () => {
    mockSession(null);
    await renderRouter(routes, { initialUrl: "/profile" });

    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
    expect(screen).toHavePathname("/onboarding");
});

test.each([
    [createButton.name, "/sign-up"],
    [signInButton.name, "/sign-in"],
])("leads from onboarding with %s", async (name, pathname) => {
    mockSession(null);
    await renderRouter(routes);

    await fireEvent.press(screen.getByRole("button", { name }));

    expect(screen).toHavePathname(pathname);
});

test("switches between sign in and sign up", async () => {
    mockSession(null);
    await renderRouter(routes, { initialUrl: "/sign-in" });

    await fireEvent.press(screen.getByRole("button", createButton));
    expect(screen).toHavePathname("/sign-up");

    await fireEvent.press(
        screen.getByRole("button", { name: "I already have an account" }),
    );
    expect(screen).toHavePathname("/sign-in");
});

test("follows the session as it changes", async () => {
    mockSession(null);
    await renderRouter(routes);

    await act(() => emit(session));
    expect(await screen.findByText("No videos yet.")).toBeOnTheScreen();

    await act(() => emit(null));
    expect(screen).toHavePathname("/onboarding");
});

test("forgets loaded data on sign out", async () => {
    mockSession(session);
    await renderRouter(routes);
    queryClient.setQueryData(["profiles", "user-id"], { username: "ana" });

    await act(() => emit(null));

    expect(queryClient.getQueryData(["profiles", "user-id"])).toBeUndefined();
});

test("stops listening when the app unmounts", async () => {
    mockSession(null);
    const { unmount } = await renderRouter(routes);

    expect(unsubscribe).not.toHaveBeenCalled();
    await unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
});

test("switches tabs", async () => {
    mockSession(session);
    await renderRouter(routes);

    await fireEvent.press(screen.getByRole("button", { name: /Profile/ }));

    expect(await screen.findByText("ana")).toBeOnTheScreen();
});

test("searches from home and comes back to it", async () => {
    mockSession(session);
    const search = jest
        .spyOn(videosService, "searchVideos")
        .mockResolvedValue({ videos: [], next: null });
    await renderRouter(routes);
    const input = screen.getByLabelText("Search videos");

    await fireEvent.changeText(input, "  bars ");
    await fireEvent(input, "submitEditing");

    expect(screen).toHavePathname("/search");
    expect(
        await screen.findByText('No videos match "bars".'),
    ).toBeOnTheScreen();
    expect(search).toHaveBeenCalledWith("bars", null);

    await act(() => router.back());

    expect(screen).toHavePathname("/");
});

test("lets any screen show a toast", async () => {
    mockSession(session);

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
