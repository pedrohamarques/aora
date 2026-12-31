import { Avatar } from "@pedrohalmeida/astro-native/Avatar";
import { Button } from "@pedrohalmeida/astro-native/Button";
import LogoutIcon from "@pedrohalmeida/astro-native/icons/LogoutIcon";
import { Skeleton } from "@pedrohalmeida/astro-native/Skeleton";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { Text } from "@pedrohalmeida/astro-native/Text";

type ProfileHeaderProps = {
    /** `undefined` until the profile is read. */
    username: string | undefined;
    loading: boolean;
    signingOut: boolean;
    onSignOut: () => void;
};

export function ProfileHeader({
    username,
    loading,
    signingOut,
    onSignOut,
}: ProfileHeaderProps) {
    return (
        <Stack gap={12} align='center'>
            {loading && (
                <Skeleton
                    width={160}
                    height={96}
                    accessibilityLabel='Loading profile'
                />
            )}
            {username !== undefined && (
                <>
                    {/* The name is written right below. */}
                    <Avatar name={username} size='large' aria-hidden />
                    <Text variant='headingSmall'>{username}</Text>
                </>
            )}
            <Button
                variant='outline'
                startIcon={LogoutIcon}
                loading={signingOut}
                onPress={onSignOut}>
                Sign out
            </Button>
        </Stack>
    );
}
