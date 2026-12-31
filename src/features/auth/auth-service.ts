import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

export type Credentials = { email: string; password: string };

/**
 * Reports the stored session once it is read, then every change to it.
 * Returns the function that stops listening.
 */
export function onSessionChange(listener: (session: Session | null) => void) {
    // The callback must not call Supabase: the client waits for it to return.
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
        listener(session),
    );

    return () => data.subscription.unsubscribe();
}

export async function signIn(credentials: Credentials) {
    const { error } = await supabase.auth.signInWithPassword(credentials);

    if (error) {
        throw error;
    }
}

export async function signUp({
    email,
    password,
    username,
}: Credentials & { username: string }) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        // The database creates the profile from this.
        options: { data: { username } },
    });

    if (error) {
        throw error;
    }

    // There is no session until the email is confirmed, when that is required.
    return { needsConfirmation: data.session === null };
}

export async function signOut() {
    // Only this device: the default also ends the sessions on the others.
    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
        throw error;
    }
}
