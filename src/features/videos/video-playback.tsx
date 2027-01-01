import { useFocusEffect } from "expo-router";
import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useId,
    useState,
} from "react";

type Playback = {
    activeId: string | null;
    setActiveId: (update: (id: string | null) => string | null) => void;
};

const PlaybackContext = createContext<Playback | undefined>(undefined);

/** Lets one video play at a time among the ones inside it, on one screen. */
export function VideoPlaybackProvider({ children }: { children: ReactNode }) {
    const [activeId, setActiveId] = useState<string | null>(null);

    // A screen left behind stays mounted, and would keep being heard.
    useFocusEffect(useCallback(() => () => setActiveId(() => null), []));

    return (
        <PlaybackContext value={{ activeId, setActiveId }}>
            {children}
        </PlaybackContext>
    );
}

export function useVideoPlayback() {
    const playback = useContext(PlaybackContext);
    // Not the video's id: the same video can be in two lists on a screen.
    const id = useId();

    if (!playback) {
        throw new Error(
            "useVideoPlayback must be used inside a VideoPlaybackProvider.",
        );
    }

    const { activeId, setActiveId } = playback;

    return {
        playing: activeId === id,
        play: () => setActiveId(() => id),
        stop: () => setActiveId(current => (current === id ? null : current)),
    };
}
