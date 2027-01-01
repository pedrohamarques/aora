import { useQuery } from "@tanstack/react-query";

import { getProfile } from "@/features/profile/users-service";

export function useProfile(userId: string) {
    return useQuery({
        queryKey: ["profiles", userId],
        queryFn: () => getProfile(userId),
    });
}
