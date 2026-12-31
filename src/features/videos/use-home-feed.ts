import { useState } from "react";

import { useFeed, useLatestVideos } from "@/features/videos/use-videos";

export function useHomeFeed() {
    const feed = useFeed();
    const latest = useLatestVideos();
    // Only for a pull: fetches in the background show no spinner.
    const [refreshing, setRefreshing] = useState(false);

    async function reload() {
        await Promise.all([feed.refetch(), latest.refetch()]);
    }

    async function refresh() {
        setRefreshing(true);
        await reload();
        setRefreshing(false);
    }

    function loadNextPage() {
        // A failed page waits for the retry, or scrolling would ask again.
        if (
            feed.hasNextPage &&
            !feed.isFetchingNextPage &&
            !feed.isFetchNextPageError
        ) {
            feed.fetchNextPage({ cancelRefetch: false });
        }
    }

    return {
        videos: feed.data ?? [],
        latestVideos: latest.data ?? [],
        loading: feed.isPending,
        failed: (feed.isError && !feed.isFetchNextPageError) || latest.isError,
        loadingNextPage: feed.isFetchingNextPage,
        nextPageFailed: feed.isFetchNextPageError,
        refreshing,
        reload,
        refresh,
        loadNextPage,
        retryNextPage: () => feed.fetchNextPage(),
    };
}
