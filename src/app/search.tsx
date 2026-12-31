import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { sizes } from "@pedrohalmeida/astro-tokens/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, StyleSheet } from "react-native";

import { usePagedVideos } from "@/features/videos/use-paged-videos";
import { useVideoSearch } from "@/features/videos/use-videos";
import { VideoCard } from "@/features/videos/video-card";
import {
    NextPageStatus,
    VideoListSkeleton,
} from "@/features/videos/video-list-states";
import { VideoPlaybackProvider } from "@/features/videos/video-playback";
import { VideoSearchInput } from "@/features/videos/video-search-input";

export default function SearchScreen() {
    const router = useRouter();
    const { query = "" } = useLocalSearchParams<{ query?: string }>();
    const search = useVideoSearch(query);
    const results = usePagedVideos(search);

    return (
        <VideoPlaybackProvider>
            <FlatList
                testID='search-results'
                data={results.videos}
                keyExtractor={video => video.id}
                renderItem={({ item }) => <VideoCard video={item} />}
                contentContainerStyle={styles.content}
                // The first tap on a video plays it, not only closes the keyboard.
                keyboardShouldPersistTaps='handled'
                onEndReached={results.loadNextPage}
                ListHeaderComponent={
                    <Stack gap={16}>
                        <VideoSearchInput
                            defaultValue={query}
                            onSearch={next => router.setParams({ query: next })}
                        />
                        {results.failed && (
                            <Banner
                                intent='danger'
                                action={{
                                    label: "Try again",
                                    onPress: () => search.refetch(),
                                }}>
                                Could not search the videos.
                            </Banner>
                        )}
                    </Stack>
                }
                ListEmptyComponent={
                    results.loading ? (
                        <VideoListSkeleton />
                    ) : results.failed || !query ? undefined : (
                        <Text align='center'>{`No videos match "${query}".`}</Text>
                    )
                }
                ListFooterComponent={
                    <NextPageStatus
                        loading={results.loadingNextPage}
                        failed={results.nextPageFailed}
                        onRetry={results.retryNextPage}
                    />
                }
            />
        </VideoPlaybackProvider>
    );
}

const styles = StyleSheet.create({
    content: { padding: sizes[16], gap: sizes[24] },
});
