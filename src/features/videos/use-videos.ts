import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import {
    listCreatorVideos,
    listFeed,
    listLatestVideos,
    searchVideos,
    type VideoCursor,
    type VideoPage,
} from "@/features/videos/videos-service";

// Every key starts with "videos", so one invalidation refreshes all the lists.
function useVideoPages(
    key: string[],
    load: (after: VideoCursor | null) => Promise<VideoPage>,
    enabled = true,
) {
    return useInfiniteQuery({
        queryKey: ["videos", ...key],
        queryFn: ({ pageParam }) => load(pageParam),
        initialPageParam: null as VideoCursor | null,
        getNextPageParam: page => page.next,
        select: data => data.pages.flatMap(page => page.videos),
        enabled,
    });
}

export function useFeed() {
    return useVideoPages(["feed"], listFeed);
}

export function useLatestVideos() {
    return useQuery({
        queryKey: ["videos", "latest"],
        queryFn: listLatestVideos,
    });
}

/** Does not search until there is something to search for. */
export function useVideoSearch(search: string) {
    const text = search.trim();

    return useVideoPages(
        ["search", text],
        after => searchVideos(text, after),
        text !== "",
    );
}

export function useCreatorVideos(creatorId: string) {
    return useVideoPages(["creator", creatorId], after =>
        listCreatorVideos(creatorId, after),
    );
}
