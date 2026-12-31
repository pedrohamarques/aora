import type { useFeed } from "@/features/videos/use-videos";

/** What a list of videos needs from a query that loads them in pages. */
export function usePagedVideos(query: ReturnType<typeof useFeed>) {
    function loadNextPage() {
        // A failed page waits for the retry, or scrolling would ask again.
        if (
            query.hasNextPage &&
            !query.isFetchingNextPage &&
            !query.isFetchNextPageError
        ) {
            query.fetchNextPage({ cancelRefetch: false });
        }
    }

    return {
        videos: query.data ?? [],
        loading: query.isLoading,
        failed: query.isError && !query.isFetchNextPageError,
        loadingNextPage: query.isFetchingNextPage,
        nextPageFailed: query.isFetchNextPageError,
        loadNextPage,
        retryNextPage: () => query.fetchNextPage(),
    };
}
