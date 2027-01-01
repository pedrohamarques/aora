import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { useProfile } from "@/features/profile/use-profile";
import * as usersService from "@/features/profile/users-service";
import { useFeed, useVideoSearch } from "@/features/videos/use-videos";
import * as videosService from "@/features/videos/videos-service";

const video = (id: string) => ({ id }) as videosService.Video;
let client: QueryClient;

beforeEach(() => {
    client = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
});

afterEach(() => {
    client.clear();
    jest.restoreAllMocks();
});

function wrapper({ children }: { children: ReactNode }) {
    return (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
}

test("joins the pages of the feed", async () => {
    const cursor = { createdAt: "2026-01-01", id: "1" };
    const list = jest
        .spyOn(videosService, "listFeed")
        .mockResolvedValueOnce({ videos: [video("1")], next: cursor })
        .mockResolvedValueOnce({ videos: [video("2")], next: null });

    const { result } = await renderHook(() => useFeed(), { wrapper });
    await waitFor(() => expect(result.current.hasNextPage).toBe(true));
    await act(() => result.current.fetchNextPage());

    await waitFor(() =>
        expect(result.current.data).toEqual([video("1"), video("2")]),
    );
    expect(list).toHaveBeenLastCalledWith(cursor);
    expect(result.current.hasNextPage).toBe(false);
});

test("waits for something to search for", async () => {
    const search = jest
        .spyOn(videosService, "searchVideos")
        .mockResolvedValue({ videos: [], next: null });

    const { result, rerender } = await renderHook(
        (text: string) => useVideoSearch(text),
        { wrapper, initialProps: "  " },
    );
    expect(search).not.toHaveBeenCalled();

    await rerender(" bars ");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(search).toHaveBeenCalledWith("bars", null);
});

test("reports a profile that fails to load", async () => {
    jest.spyOn(usersService, "getProfile").mockRejectedValue(new Error("Nope"));

    const { result } = await renderHook(() => useProfile("user"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
});
