import { focusManager, QueryClient } from "@tanstack/react-query";
import { AppState } from "react-native";

export const queryClient = new QueryClient();

// Stale data is fetched again when the app comes back to the foreground.
AppState.addEventListener("change", state => {
    focusManager.setFocused(state === "active");
});
