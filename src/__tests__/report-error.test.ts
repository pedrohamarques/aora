import * as Sentry from "@sentry/react-native";
import { AuthApiError, AuthRetryableFetchError } from "@supabase/supabase-js";

import { isExpectedAuthError } from "@/features/auth/auth-error";
import { queryClient } from "@/lib/query-client";
import { reportError } from "@/lib/report-error";

jest.mock("@sentry/react-native", () => ({ captureException: jest.fn() }));

const captureException = jest.mocked(Sentry.captureException);

afterEach(() => {
    captureException.mockClear();
    queryClient.clear();
});

test("sends an error as it is", () => {
    const error = new Error("Upload failed with status 500.");

    reportError(error);

    expect(captureException).toHaveBeenCalledWith(error, undefined);
});

test("turns a database error into an error grouped by its message", () => {
    reportError({ message: "permission denied", code: "42501" });

    const [error, context] = captureException.mock.calls[0];

    expect(error).toMatchObject({
        name: "SupabaseError 42501",
        message: "permission denied",
    });
    expect(context).toEqual({
        fingerprint: ["{{ default }}", "permission denied"],
    });
});

test.each([
    ["a query", { message: "Error: fetch failed: Unable to resolve host" }],
    ["React Native's fetch", new TypeError("Network request failed")],
    ["an upload", new Error("Unable to upload a file: Failed to connect")],
    ["sign in", new AuthRetryableFetchError("Failed to fetch", 0)],
])("ignores being offline during %s", (_, error) => {
    reportError(error);

    expect(captureException).not.toHaveBeenCalled();
});

test("reports an upload of a file that is gone", () => {
    reportError(new Error("Unable to upload a file: File does not exist"));

    expect(captureException).toHaveBeenCalled();
});

test("reports a failed query", async () => {
    const error = new Error("boom");

    await queryClient
        .fetchQuery({
            queryKey: ["failing"],
            queryFn: () => Promise.reject(error),
            retry: false,
        })
        .catch(() => {});

    expect(captureException).toHaveBeenCalledWith(error, undefined);
});

test("reports a failed mutation", async () => {
    const error = new Error("boom");

    await queryClient
        .getMutationCache()
        .build(queryClient, { mutationFn: () => Promise.reject(error) })
        .execute(undefined)
        .catch(() => {});

    expect(captureException).toHaveBeenCalledWith(error, undefined);
});

test("expects a wrong password, not a server fault", () => {
    const wrong = new AuthApiError("Invalid", 400, "invalid_credentials");
    const fault = new AuthApiError("Oops", 500, "unexpected_failure");

    expect(isExpectedAuthError(wrong)).toBe(true);
    expect(isExpectedAuthError(fault)).toBe(false);
});
