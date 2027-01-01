import { useState } from "react";

import { usePagedVideos } from "@/features/videos/use-paged-videos";
import { useFeed, useLatestVideos } from "@/features/videos/use-videos";

export function useHomeFeed() {
    const feed = useFeed();
    const latest = useLatestVideos();
    const list = usePagedVideos(feed);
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

    return {
        ...list,
        latestVideos: latest.data ?? [],
        failed: list.failed || latest.isError,
        refreshing,
        reload,
        refresh,
    };
}
