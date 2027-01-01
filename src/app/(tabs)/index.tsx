import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Button } from "@pedrohalmeida/astro-native/Button";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { sizes } from "@pedrohalmeida/astro-tokens/native";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet } from "react-native";

import { LatestVideos } from "@/features/videos/latest-videos";
import { useHomeFeed } from "@/features/videos/use-home-feed";
import { VideoCard } from "@/features/videos/video-card";
import {
    NextPageStatus,
    VideoListSkeleton,
} from "@/features/videos/video-list-states";
import { VideoPlaybackProvider } from "@/features/videos/video-playback";
import { VideoSearchInput } from "@/features/videos/video-search-input";

export default function HomeScreen() {
    const router = useRouter();
    const feed = useHomeFeed();

    return (
        <VideoPlaybackProvider>
            <FlatList
                testID='home-feed'
                data={feed.videos}
                keyExtractor={video => video.id}
                renderItem={({ item }) => <VideoCard video={item} />}
                contentContainerStyle={styles.content}
                refreshing={feed.refreshing}
                onRefresh={feed.refresh}
                onEndReached={feed.loadNextPage}
                // The first tap on a video plays it, not only closes the keyboard.
                keyboardShouldPersistTaps='handled'
                ListHeaderComponent={
                    <Stack gap={24}>
                        <VideoSearchInput
                            onSearch={query =>
                                router.push({
                                    pathname: "/search",
                                    params: { query },
                                })
                            }
                        />
                        {feed.failed && (
                            <Banner
                                intent='danger'
                                action={{
                                    label: "Try again",
                                    onPress: feed.reload,
                                }}>
                                Could not load the videos.
                            </Banner>
                        )}
                        {feed.latestVideos.length > 0 && (
                            <LatestVideos videos={feed.latestVideos} />
                        )}
                        {feed.videos.length > 0 && (
                            <Text variant='headingSmall'>All videos</Text>
                        )}
                    </Stack>
                }
                ListEmptyComponent={
                    feed.loading ? (
                        <VideoListSkeleton />
                    ) : feed.failed ? undefined : (
                        <Stack gap={16}>
                            <Text align='center'>No videos yet.</Text>
                            <Button onPress={() => router.navigate("/upload")}>
                                Upload the first one
                            </Button>
                        </Stack>
                    )
                }
                ListFooterComponent={
                    <NextPageStatus
                        loading={feed.loadingNextPage}
                        failed={feed.nextPageFailed}
                        onRetry={feed.retryNextPage}
                    />
                }
            />
        </VideoPlaybackProvider>
    );
}

const styles = StyleSheet.create({
    content: { padding: sizes[16], gap: sizes[24] },
});
