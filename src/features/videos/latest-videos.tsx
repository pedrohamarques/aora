import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { sizes } from "@pedrohalmeida/astro-tokens/native";
import { FlatList, StyleSheet, useWindowDimensions, View } from "react-native";

import { VideoCard } from "@/features/videos/video-card";
import type { Video } from "@/features/videos/videos-service";

export function LatestVideos({ videos }: { videos: Video[] }) {
    // Narrower than the screen, so the next one shows at the edge.
    const width = useWindowDimensions().width * 0.8;

    return (
        <Stack gap={12}>
            <Text variant='headingSmall'>Latest videos</Text>
            <FlatList
                horizontal
                data={videos}
                keyExtractor={video => video.id}
                renderItem={({ item }) => (
                    <View style={{ width }}>
                        <VideoCard video={item} />
                    </View>
                )}
                showsHorizontalScrollIndicator={false}
                // Reaches the edges of the screen, past the padding around it.
                style={styles.list}
                contentContainerStyle={styles.content}
            />
        </Stack>
    );
}

const styles = StyleSheet.create({
    list: { marginHorizontal: -sizes[16] },
    content: { paddingHorizontal: sizes[16], gap: sizes[16] },
});
