import {
    focusManager,
    MutationCache,
    QueryCache,
    QueryClient,
} from "@tanstack/react-query";
import { AppState } from "react-native";

import { reportError } from "@/lib/report-error";

// The screens handle failed requests, so this is where they get reported.
export const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: reportError }),
    mutationCache: new MutationCache({ onError: reportError }),
});

// Stale data is fetched again when the app comes back to the foreground.
AppState.addEventListener("change", state => {
    focusManager.setFocused(state === "active");
});
