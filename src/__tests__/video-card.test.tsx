import { ThemeProvider } from "@pedrohalmeida/astro-native/ThemeProvider";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useVideoPlayer } from "expo-video";

import { VideoCard } from "@/features/videos/video-card";
import { VideoPlaybackProvider } from "@/features/videos/video-playback";
import type { Video } from "@/features/videos/videos-service";

let mockLeaveScreen: () => void;

jest.mock("expo-router", () => ({
    useFocusEffect: (effect: () => () => void) => {
        mockLeaveScreen = effect();
    },
}));

// The player is native. This one only passes on the events the test sends.
jest.mock("expo-video", () => {
    const { View } = jest.requireActual("react-native");

    return {
        VideoView: View,
        useVideoPlayer: jest.fn(),
    };
});

const listeners = new Map<string, (payload?: unknown) => void>();
const player = {
    status: "readyToPlay",
    play: jest.fn(),
    addListener: (name: string, listener: (payload?: unknown) => void) => {
        listeners.set(name, listener);

        return { remove: () => listeners.delete(name) };
    },
};

const send = (name: string, payload?: unknown) =>
    act(() => listeners.get(name)?.(payload));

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

const playBars = { name: "Play Color bars" };
const playFractal = { name: "Play Fractal zoom" };

beforeEach(() => {
    listeners.clear();
    jest.mocked(useVideoPlayer).mockImplementation((_source, setup) => {
        setup?.(player as never);

        return player as never;
    });
});

afterEach(() => jest.clearAllMocks());

async function renderCards() {
    await render(
        <ThemeProvider>
            <VideoPlaybackProvider>
                <VideoCard video={bars} />
                <VideoCard video={fractal} />
            </VideoPlaybackProvider>
        </ThemeProvider>,
    );
}

test("loads no player until asked to play", async () => {
    await renderCards();

    expect(useVideoPlayer).not.toHaveBeenCalled();
});

test("plays the video's own file", async () => {
    await renderCards();

    await fireEvent.press(screen.getByRole("button", playBars));

    expect(useVideoPlayer).toHaveBeenLastCalledWith(
        bars.videoUrl,
        expect.any(Function),
    );
    expect(player.play).toHaveBeenCalled();
});

test("plays one video at a time", async () => {
    await renderCards();

    await fireEvent.press(screen.getByRole("button", playBars));
    await fireEvent.press(screen.getByRole("button", playFractal));

    expect(screen.getAllByTestId("video-player")).toHaveLength(1);
    expect(screen.getByRole("button", playBars)).toBeOnTheScreen();
    expect(screen.queryByRole("button", playFractal)).toBeNull();
});

test("shows the thumbnail again when the video ends", async () => {
    await renderCards();

    await fireEvent.press(screen.getByRole("button", playBars));
    await send("playToEnd");

    expect(screen.queryByTestId("video-player")).toBeNull();
    expect(screen.getByRole("button", playBars)).toBeOnTheScreen();
});

test("stops when the screen is left", async () => {
    await renderCards();

    await fireEvent.press(screen.getByRole("button", playBars));
    await act(() => mockLeaveScreen());

    expect(screen.queryByTestId("video-player")).toBeNull();
});

test("offers to try again after a failure", async () => {
    await renderCards();

    await fireEvent.press(screen.getByRole("button", playBars));
    await send("statusChange", { status: "error" });
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByTestId("video-player")).toBeOnTheScreen();
});
