import { ThemeProvider } from "@pedrohalmeida/astro-native/ThemeProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";

import SearchScreen from "@/app/search";
import * as videosService from "@/features/videos/videos-service";
import type { Video } from "@/features/videos/videos-service";

const mockSetParams = jest.fn();
let mockParams: { query?: string };

jest.mock("expo-router", () => ({
    useFocusEffect: jest.fn(),
    useLocalSearchParams: () => mockParams,
    useRouter: () => ({ setParams: mockSetParams }),
}));

const bars: Video = {
    id: "bars",
    title: "Color bars",
    prompt: "A prompt long enough",
    createdAt: "2026-12-31T10:00:00Z",
    videoUrl: "http://supabase.test/bars.mp4",
    thumbnailUrl: "http://supabase.test/bars.jpg",
    creator: { id: "user-id", username: "ana" },
};

const search = jest.spyOn(videosService, "searchVideos");

beforeEach(() => {
    mockParams = { query: "bars" };
    search.mockResolvedValue({ videos: [bars], next: null });
});

afterEach(() => jest.clearAllMocks());

function renderSearch() {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });

    return render(
        <QueryClientProvider client={client}>
            <ThemeProvider>
                <SearchScreen />
            </ThemeProvider>
        </QueryClientProvider>,
    );
}

test("shows the videos that match", async () => {
    await renderSearch();

    expect(await screen.findByText("Color bars")).toBeOnTheScreen();
    expect(search).toHaveBeenCalledWith("bars", null);
});

test("searches again from the same screen, unless left empty", async () => {
    await renderSearch();
    const input = screen.getByLabelText("Search videos");

    await fireEvent.changeText(input, "   ");
    await fireEvent(input, "submitEditing");
    expect(mockSetParams).not.toHaveBeenCalled();

    await fireEvent.changeText(input, "fractal");
    await fireEvent(input, "submitEditing");
    expect(mockSetParams).toHaveBeenCalledWith({ query: "fractal" });
});

test("searches for nothing without a query", async () => {
    mockParams = {};
    await renderSearch();

    expect(search).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Loading videos")).toBeNull();
});

test("recovers from a failed search", async () => {
    search.mockRejectedValueOnce(new Error("offline"));
    await renderSearch();

    await fireEvent.press(
        await screen.findByRole("button", { name: "Try again" }),
    );

    expect(await screen.findByText("Color bars")).toBeOnTheScreen();
});
