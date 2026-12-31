// Provides `localStorage`, backed by SQLite, to keep the session.
import "expo-sqlite/localStorage/install";

import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

export const supabase = createClient<Database>(
    env.supabaseUrl,
    env.supabasePublishableKey,
    {
        auth: {
            storage: localStorage,
            persistSession: true,
            autoRefreshToken: true,
            // There is no page URL to read a session from in a native app.
            detectSessionInUrl: false,
        },
    },
);

// Refresh the session only while the app is in the foreground.
AppState.addEventListener("change", state => {
    if (state === "active") {
        supabase.auth.startAutoRefresh();
    } else {
        supabase.auth.stopAutoRefresh();
    }
});
