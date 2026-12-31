import { ThemeProvider } from "@pedrohalmeida/astro-native/ThemeProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react-native";

import HomeScreen from "@/app/(tabs)/index";
import * as videosService from "@/features/videos/videos-service";
import type { Video } from "@/features/videos/videos-service";

const mockNavigate = jest.fn();

jest.mock("expo-router", () => ({
    useFocusEffect: jest.fn(),
    useRouter: () => ({ navigate: mockNavigate }),
}));

const video = (id: string, title: string): Video => ({
    id,
    title,
    prompt: "A prompt long enough",
    createdAt: "2026-12-31T10:00:00Z",
    videoUrl: `http://supabase.test/${id}.mp4`,
    thumbnailUrl: `http://supabase.test/${id}.jpg`,
    creator: { id: "user-id", username: "ana" },
});

const bars = video("bars", "Color bars");
const fractal = video("fractal", "Fractal zoom");
const next = { createdAt: bars.createdAt, id: bars.id };

const listFeed = jest.spyOn(videosService, "listFeed");
const listLatest = jest.spyOn(videosService, "listLatestVideos");

beforeEach(() => {
    listFeed.mockResolvedValue({ videos: [bars], next: null });
    listLatest.mockResolvedValue([]);
});

afterEach(() => jest.clearAllMocks());

function renderHome() {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });

    return render(
        <QueryClientProvider client={client}>
            <ThemeProvider>
                <HomeScreen />
            </ThemeProvider>
        </QueryClientProvider>,
    );
}

const list = () => screen.getByTestId("home-feed");

test("shows the latest videos and the feed", async () => {
    listLatest.mockResolvedValue([fractal]);
    await renderHome();

    expect(await screen.findByText("Color bars")).toBeOnTheScreen();
    expect(screen.getByText("Latest videos")).toBeOnTheScreen();
    expect(screen.getByText("Fractal zoom")).toBeOnTheScreen();
});

test("offers an upload when there are no videos", async () => {
    listFeed.mockResolvedValue({ videos: [], next: null });
    await renderHome();

    await fireEvent.press(
        await screen.findByRole("button", { name: "Upload the first one" }),
    );

    expect(mockNavigate).toHaveBeenCalledWith("/upload");
});

test("recovers from a failed load", async () => {
    listFeed.mockRejectedValueOnce(new Error("offline"));
    await renderHome();

    expect(
        await screen.findByText("Could not load the videos."),
    ).toBeOnTheScreen();
    expect(screen.queryByText("No videos yet.")).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Color bars")).toBeOnTheScreen();
    expect(screen.queryByText("Could not load the videos.")).toBeNull();
});

test("refreshes both lists on a pull", async () => {
    await renderHome();
    await screen.findByText("Color bars");

    await fireEvent(list(), "refresh");

    await waitFor(() => expect(listFeed).toHaveBeenCalledTimes(2));
    expect(listLatest).toHaveBeenCalledTimes(2);
});

test("loads the next page at the end of the list", async () => {
    listFeed
        .mockResolvedValueOnce({ videos: [bars], next })
        .mockResolvedValueOnce({ videos: [fractal], next: null });
    await renderHome();
    await screen.findByText("Color bars");

    await fireEvent(list(), "endReached");

    expect(await screen.findByText("Fractal zoom")).toBeOnTheScreen();
    expect(listFeed).toHaveBeenLastCalledWith(next);
});

test("keeps the videos when the next page fails", async () => {
    listFeed
        .mockResolvedValueOnce({ videos: [bars], next })
        .mockRejectedValueOnce(new Error("offline"));
    await renderHome();
    await screen.findByText("Color bars");

    await fireEvent(list(), "endReached");

    expect(
        await screen.findByText("Could not load more videos."),
    ).toBeOnTheScreen();
    expect(screen.getByText("Color bars")).toBeOnTheScreen();

    await fireEvent(list(), "endReached");

    expect(listFeed).toHaveBeenCalledTimes(2);
});
