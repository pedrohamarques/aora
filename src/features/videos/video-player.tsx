import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Spinner } from "@pedrohalmeida/astro-native/Spinner";
import { useEvent, useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { reportError } from "@/lib/report-error";

type VideoPlayerProps = {
    url: string;
    onEnd: () => void;
    onRetry: () => void;
};

/** Plays a video from the start, as soon as it is shown. */
export function VideoPlayer({ url, onEnd, onRetry }: VideoPlayerProps) {
    const player = useVideoPlayer(url, created => created.play());
    const { status, error } = useEvent(player, "statusChange", {
        status: player.status,
    });
    useEventListener(player, "playToEnd", onEnd);

    useEffect(() => {
        if (status === "error") {
            reportError(new Error(`Playback failed: ${error?.message}`));
        }
    }, [status, error]);

    if (status === "error") {
        return (
            <Banner
                intent='danger'
                action={{ label: "Try again", onPress: onRetry }}>
                This video could not be played.
            </Banner>
        );
    }

    return (
        <View style={StyleSheet.absoluteFill}>
            <VideoView
                testID='video-player'
                player={player}
                contentFit='contain'
                style={StyleSheet.absoluteFill}
            />
            {status === "loading" && (
                <View style={styles.loading} pointerEvents='none'>
                    <Spinner />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    loading: {
        ...StyleSheet.absoluteFill,
        alignItems: "center",
        justifyContent: "center",
    },
});
