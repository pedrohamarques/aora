import { useToast } from "@pedrohalmeida/astro-native/Toast";
import { useState } from "react";

import { signOut } from "@/features/auth/auth-service";
import { reportError } from "@/lib/report-error";

export function useSignOut() {
    const toast = useToast();
    const [signingOut, setSigningOut] = useState(false);

    // On success the session ends, and the app leaves for onboarding.
    async function run() {
        setSigningOut(true);

        try {
            await signOut();
        } catch (error) {
            reportError(error);
            toast.show({ message: "Could not sign out.", intent: "danger" });
        }

        // Not in a `finally`, which the React Compiler cannot handle yet.
        setSigningOut(false);
    }

    return { signingOut, signOut: run };
}
