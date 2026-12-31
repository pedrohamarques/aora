import { ThemeProvider } from "@pedrohalmeida/astro-native/ThemeProvider";
import { ToastProvider } from "@pedrohalmeida/astro-native/Toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";

import ProfileScreen from "@/app/(tabs)/profile";
import * as authService from "@/features/auth/auth-service";
import * as usersService from "@/features/profile/users-service";
import * as videosService from "@/features/videos/videos-service";

const mockNavigate = jest.fn();

jest.mock("expo-router", () => ({
    useFocusEffect: jest.fn(),
    useRouter: () => ({ navigate: mockNavigate }),
}));

jest.mock("@/features/auth/auth-provider", () => ({
    useAuth: () => ({
        status: "signedIn",
        session: { user: { id: "user-id" } },
    }),
}));

const getProfile = jest.spyOn(usersService, "getProfile");
const listVideos = jest.spyOn(videosService, "listCreatorVideos");
const signOut = jest.spyOn(authService, "signOut");

beforeEach(() => {
    getProfile.mockResolvedValue({ id: "user-id", username: "ana" });
    listVideos.mockResolvedValue({ videos: [], next: null });
    signOut.mockResolvedValue();
});

afterEach(() => jest.clearAllMocks());

function renderProfile() {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });

    return render(
        <QueryClientProvider client={client}>
            <ThemeProvider>
                <ToastProvider>
                    <ProfileScreen />
                </ToastProvider>
            </ThemeProvider>
        </QueryClientProvider>,
    );
}

const press = (name: string) =>
    fireEvent.press(screen.getByRole("button", { name }));

test("shows the user before any post", async () => {
    await renderProfile();

    expect(await screen.findByText("ana")).toBeOnTheScreen();
    expect(
        screen.getByText("You have not uploaded any videos yet."),
    ).toBeOnTheScreen();
    expect(getProfile).toHaveBeenCalledWith("user-id");
    expect(listVideos).toHaveBeenCalledWith("user-id", null);
});

test("opens Upload from the empty state", async () => {
    await renderProfile();
    await screen.findByText("ana");

    await press("Upload a video");

    expect(mockNavigate).toHaveBeenCalledWith("/upload");
});

test("signs out", async () => {
    await renderProfile();
    await screen.findByText("ana");

    await press("Sign out");

    expect(signOut).toHaveBeenCalled();
});

test("says when it could not sign out", async () => {
    signOut.mockRejectedValueOnce(new Error("offline"));
    await renderProfile();
    await screen.findByText("ana");

    await press("Sign out");

    expect(await screen.findByText("Could not sign out.")).toBeOnTheScreen();
});

test("recovers from a failed load", async () => {
    getProfile.mockRejectedValueOnce(new Error("offline"));
    await renderProfile();

    expect(
        await screen.findByText("Could not load your profile."),
    ).toBeOnTheScreen();

    await press("Try again");

    expect(await screen.findByText("ana")).toBeOnTheScreen();
});
