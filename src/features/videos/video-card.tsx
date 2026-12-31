import { Avatar } from "@pedrohalmeida/astro-native/Avatar";
import PlayIcon from "@pedrohalmeida/astro-native/icons/PlayIcon";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";
import { useTheme } from "@pedrohalmeida/astro-native/ThemeProvider";
import { radius, sizes } from "@pedrohalmeida/astro-tokens/native";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useVideoPlayback } from "@/features/videos/video-playback";
import { VideoPlayer } from "@/features/videos/video-player";
import type { Video } from "@/features/videos/videos-service";

export function VideoCard({ video }: { video: Video }) {
    const theme = useTheme();
    const { playing, play, stop } = useVideoPlayback();
    // A new player for each retry, as a failed one stays failed.
    const [attempt, setAttempt] = useState(0);

    return (
        <Stack gap={12}>
            <Stack direction='row' gap={12} align='center'>
                <Avatar name={video.creator.username} />
                <View style={styles.titles}>
                    <Text variant='bodyMediumStrong' numberOfLines={1}>
                        {video.title}
                    </Text>
                    <Text
                        variant='bodySmall'
                        color={theme.text.secondary}
                        numberOfLines={1}>
                        {video.creator.username}
                    </Text>
                </View>
            </Stack>
            <View
                style={[
                    styles.frame,
                    { backgroundColor: theme.background.elevated },
                ]}>
                {playing ? (
                    <VideoPlayer
                        key={attempt}
                        url={video.videoUrl}
                        onEnd={stop}
                        onRetry={() => setAttempt(current => current + 1)}
                    />
                ) : (
                    <Pressable
                        role='button'
                        aria-label={`Play ${video.title}`}
                        onPress={play}
                        style={styles.thumbnail}>
                        <Image
                            source={video.thumbnailUrl}
                            contentFit='cover'
                            style={StyleSheet.absoluteFill}
                        />
                        <View
                            style={[
                                styles.playButton,
                                { backgroundColor: theme.action.background },
                            ]}>
                            <PlayIcon
                                size={sizes[32]}
                                color={theme.action.text}
                            />
                        </View>
                    </Pressable>
                )}
            </View>
        </Stack>
    );
}

const styles = StyleSheet.create({
    titles: { flex: 1 },
    frame: {
        aspectRatio: 16 / 9,
        borderRadius: radius[16],
        overflow: "hidden",
        justifyContent: "center",
    },
    thumbnail: {
        ...StyleSheet.absoluteFill,
        alignItems: "center",
        justifyContent: "center",
    },
    playButton: { padding: sizes[12], borderRadius: radius.full },
});
