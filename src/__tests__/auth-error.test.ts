import { AuthError } from "@supabase/supabase-js";

import { getAuthErrorMessage } from "@/features/auth/auth-error";

test.each([
    [new AuthError("x", 422, "user_already_exists"), /already has an account/],
    [new AuthError("Database error saving new user", 500), /username/],
    [new AuthError("fetch failed", 0), /connection/],
    [new AuthError("x", 500, "toString"), /Something went wrong/],
    [new Error("secret detail"), /Something went wrong/],
])("explains %s", (error, message) => {
    expect(getAuthErrorMessage(error)).toMatch(message);
});
