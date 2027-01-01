import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Button } from "@pedrohalmeida/astro-native/Button";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { sizes } from "@pedrohalmeida/astro-tokens/native";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet } from "react-native";

import { useAuth } from "@/features/auth/auth-provider";
import { ProfileHeader } from "@/features/profile/profile-header";
import { useProfile } from "@/features/profile/use-profile";
import { useSignOut } from "@/features/profile/use-sign-out";
import { usePagedVideos } from "@/features/videos/use-paged-videos";
import { useCreatorVideos } from "@/features/videos/use-videos";
import { VideoCard } from "@/features/videos/video-card";
import {
    NextPageStatus,
    VideoListSkeleton,
} from "@/features/videos/video-list-states";
import { VideoPlaybackProvider } from "@/features/videos/video-playback";

export default function ProfileScreen() {
    const auth = useAuth();

    // The route is only open with a session; this tells the types.
    return auth.status === "signedIn" ? (
        <Profile userId={auth.session.user.id} />
    ) : null;
}

function Profile({ userId }: { userId: string }) {
    const router = useRouter();
    const profile = useProfile(userId);
    const query = useCreatorVideos(userId);
    const list = usePagedVideos(query);
    const { signingOut, signOut } = useSignOut();
    const failed = profile.isError || list.failed;

    return (
        <VideoPlaybackProvider>
            <FlatList
                testID='profile-videos'
                data={list.videos}
                keyExtractor={video => video.id}
                renderItem={({ item }) => <VideoCard video={item} />}
                contentContainerStyle={styles.content}
                onEndReached={list.loadNextPage}
                ListHeaderComponent={
                    <Stack gap={24}>
                        <ProfileHeader
                            username={profile.data?.username}
                            loading={profile.isLoading}
                            signingOut={signingOut}
                            onSignOut={signOut}
                        />
                        {failed && (
                            <Banner
                                intent='danger'
                                action={{
                                    label: "Try again",
                                    onPress: () => {
                                        profile.refetch();
                                        query.refetch();
                                    },
                                }}>
                                Could not load your profile.
                            </Banner>
                        )}
                    </Stack>
                }
                ListEmptyComponent={
                    list.loading ? (
                        <VideoListSkeleton />
                    ) : list.failed ? undefined : (
                        <Stack gap={16}>
                            <Text align='center'>
                                You have not uploaded any videos yet.
                            </Text>
                            <Button onPress={() => router.navigate("/upload")}>
                                Upload a video
                            </Button>
                        </Stack>
                    )
                }
                ListFooterComponent={
                    <NextPageStatus
                        loading={list.loadingNextPage}
                        failed={list.nextPageFailed}
                        onRetry={list.retryNextPage}
                    />
                }
            />
        </VideoPlaybackProvider>
    );
}

const styles = StyleSheet.create({
    content: { padding: sizes[16], gap: sizes[24] },
});
