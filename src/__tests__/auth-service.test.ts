import { AuthError, type Session } from "@supabase/supabase-js";

import {
    onSessionChange,
    signIn,
    signOut,
    signUp,
} from "@/features/auth/auth-service";
import { supabase } from "@/lib/supabase";

const credentials = { email: "ana@example.com", password: "password123" };
const failure = { data: {}, error: new AuthError("Nope") } as never;

afterEach(() => jest.restoreAllMocks());

test("reports session changes until stopped", () => {
    const unsubscribe = jest.fn();
    const subscribe = jest
        .spyOn(supabase.auth, "onAuthStateChange")
        .mockReturnValue({ data: { subscription: { unsubscribe } } } as never);
    const listener = jest.fn();
    const session = {} as Session;

    const stop = onSessionChange(listener);
    subscribe.mock.calls[0][0]("SIGNED_IN", session);
    stop();

    expect(listener).toHaveBeenCalledWith(session);
    expect(unsubscribe).toHaveBeenCalled();
});

test("sends the username with a sign up", async () => {
    const request = jest
        .spyOn(supabase.auth, "signUp")
        .mockResolvedValue({ data: { session: {} }, error: null } as never);

    await expect(signUp({ ...credentials, username: "ana" })).resolves.toEqual({
        needsConfirmation: false,
    });
    expect(request).toHaveBeenCalledWith({
        ...credentials,
        options: { data: { username: "ana" } },
    });
});

test("says when a sign up needs confirmation", async () => {
    jest.spyOn(supabase.auth, "signUp").mockResolvedValue({
        data: { session: null },
        error: null,
    } as never);

    await expect(signUp({ ...credentials, username: "ana" })).resolves.toEqual({
        needsConfirmation: true,
    });
});

test("signs out of this device only", async () => {
    const request = jest
        .spyOn(supabase.auth, "signOut")
        .mockResolvedValue({ error: null });

    await signOut();

    expect(request).toHaveBeenCalledWith({ scope: "local" });
});

test.each([
    ["signInWithPassword", () => signIn(credentials)],
    ["signUp", () => signUp({ ...credentials, username: "ana" })],
    ["signOut", () => signOut()],
] as const)("throws when %s fails", async (method, call) => {
    jest.spyOn(supabase.auth, method).mockResolvedValue(failure);

    await expect(call()).rejects.toThrow("Nope");
});
