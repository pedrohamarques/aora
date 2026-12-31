/* global jest */
// Tests never reach a real backend, whatever the local settings say.
process.env.EXPO_PUBLIC_SUPABASE_URL = "http://supabase.test";
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-key";

// The session storage is native code, so tests keep it in memory.
jest.mock("expo-sqlite/localStorage/install", () => {
    const items = new Map();

    globalThis.localStorage = {
        getItem: key => items.get(key) ?? null,
        setItem: (key, value) => items.set(key, String(value)),
        removeItem: key => items.delete(key),
    };

    return {};
});
