import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Skeleton } from "@pedrohalmeida/astro-native/Skeleton";
import { Spinner } from "@pedrohalmeida/astro-native/Spinner";
import { Stack } from "@pedrohalmeida/astro-native/Stack";

export function VideoListSkeleton() {
    return (
        <Stack gap={16}>
            <Skeleton height={200} accessibilityLabel='Loading videos' />
            <Skeleton height={200} />
        </Stack>
    );
}

type NextPageStatusProps = {
    loading: boolean;
    failed: boolean;
    onRetry: () => void;
};

export function NextPageStatus({
    loading,
    failed,
    onRetry,
}: NextPageStatusProps) {
    if (loading) {
        return <Spinner />;
    }

    if (!failed) {
        return null;
    }

    return (
        <Banner
            intent='danger'
            action={{ label: "Try again", onPress: onRetry }}>
            Could not load more videos.
        </Banner>
    );
}
