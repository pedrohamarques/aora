type Values = Record<
    "EXPO_PUBLIC_SUPABASE_URL" | "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    string | undefined
>;

export function readEnv(values: Values) {
    const missing = Object.entries(values)
        .filter(([, value]) => !value)
        .map(([name]) => name);

    if (missing.length > 0) {
        throw new Error(
            `Missing ${missing.join(" and ")}. Copy the example env file, ` +
                "fill it in and restart Metro. The README has the steps.",
        );
    }

    const supabaseUrl = values.EXPO_PUBLIC_SUPABASE_URL as string;

    if (!/^https?:\/\/\S+$/.test(supabaseUrl)) {
        throw new Error(
            "EXPO_PUBLIC_SUPABASE_URL must start with http:// or https://.",
        );
    }

    return {
        supabaseUrl,
        supabasePublishableKey:
            values.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string,
    };
}

// Expo only inlines these when each one is written out in full.
export const env = readEnv({
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
        process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});
