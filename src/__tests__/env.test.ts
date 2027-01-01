import { readEnv } from "@/lib/env";

const values = {
    EXPO_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "key",
};

test("reads the Supabase settings", () => {
    expect(readEnv(values)).toEqual({
        supabaseUrl: "https://example.supabase.co",
        supabasePublishableKey: "key",
    });
});

test("names every missing variable", () => {
    expect(() =>
        readEnv({
            EXPO_PUBLIC_SUPABASE_URL: undefined,
            EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
        }),
    ).toThrow(
        "Missing EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
});

test("rejects a URL without a protocol", () => {
    expect(() =>
        readEnv({ ...values, EXPO_PUBLIC_SUPABASE_URL: "example.supabase.co" }),
    ).toThrow("must start with http");
});
