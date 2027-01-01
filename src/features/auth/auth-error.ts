import { isAuthError } from "@supabase/supabase-js";

const MESSAGES: Record<string, string> = {
    invalid_credentials: "Wrong email or password.",
    email_not_confirmed: "Confirm your email before signing in.",
    user_already_exists: "That email already has an account.",
    weak_password: "That password is too weak. Choose another one.",
    email_address_invalid: "That email address is not accepted.",
    over_request_rate_limit: "Too many attempts. Wait a moment and try again.",
    over_email_send_rate_limit:
        "Too many emails were sent. Wait a while and try again.",
};

/** Whether the error comes from what was typed, and not from a fault. */
export function isExpectedAuthError(error: unknown) {
    return (
        isAuthError(error) &&
        (error.message === "Database error saving new user" ||
            (error.code !== undefined && Object.hasOwn(MESSAGES, error.code)))
    );
}

export function getAuthErrorMessage(error: unknown) {
    if (isAuthError(error)) {
        // Auth hides why the database refused a new account, and sends no code.
        // The form already rules out a missing or short username.
        if (error.message === "Database error saving new user") {
            return "Could not create the account. That username may be taken.";
        }

        // No response at all.
        if (error.status === 0) {
            return "Could not reach the server. Check your connection.";
        }

        if (error.code && Object.hasOwn(MESSAGES, error.code)) {
            return MESSAGES[error.code];
        }
    }

    return "Something went wrong. Try again.";
}
