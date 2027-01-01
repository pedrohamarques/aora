import * as Sentry from "@sentry/react-native";
import { isAuthError } from "@supabase/supabase-js";

// What fetch says without a connection. supabase-js keeps it in the message.
const OFFLINE = "Network request failed";

// Supabase returns database errors as plain objects, which Sentry would group
// together under one unreadable title.
function toError(error: unknown) {
    if (error instanceof Error) {
        return error;
    }

    const { message, code } = (error ?? {}) as {
        message?: string;
        code?: string;
    };

    return Object.assign(new Error(message ?? String(error)), {
        name: code ? `SupabaseError ${code}` : "SupabaseError",
    });
}

/** Sends an error the app has handled, which Sentry would not see otherwise. */
export function reportError(error: unknown) {
    const reported = toError(error);

    // Being offline is not a fault in the app.
    if (
        reported.message.includes(OFFLINE) ||
        (isAuthError(error) && error.status === 0)
    ) {
        return;
    }

    // Converted errors share a stack trace, so the message has to tell them apart.
    Sentry.captureException(
        reported,
        reported === error
            ? undefined
            : { fingerprint: ["{{ default }}", reported.message] },
    );
}
