import type { Session } from "@supabase/supabase-js";
import {
    createContext,
    type ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";

import { onSessionChange } from "@/features/auth/auth-service";

export type AuthState =
    | { status: "loading" }
    | { status: "signedOut" }
    | { status: "signedIn"; session: Session };

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({ status: "loading" });

    useEffect(
        () =>
            onSessionChange(session =>
                setState(
                    session
                        ? { status: "signedIn", session }
                        : { status: "signedOut" },
                ),
            ),
        [],
    );

    return <AuthContext value={state}>{children}</AuthContext>;
}

export function useAuth() {
    const state = useContext(AuthContext);

    if (!state) {
        throw new Error("useAuth must be used inside an AuthProvider.");
    }

    return state;
}
