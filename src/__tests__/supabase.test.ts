import { AppState, type AppStateStatus } from "react-native";

test("refreshes the session only while the app is active", () => {
    const listen = jest.spyOn(AppState, "addEventListener");
    const { supabase } =
        jest.requireActual<typeof import("@/lib/supabase")>("@/lib/supabase");
    const start = jest
        .spyOn(supabase.auth, "startAutoRefresh")
        .mockResolvedValue();
    const stop = jest
        .spyOn(supabase.auth, "stopAutoRefresh")
        .mockResolvedValue();
    const change = listen.mock.calls[0][1] as (state: AppStateStatus) => void;

    change("background");
    expect(stop).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();

    change("active");
    expect(start).toHaveBeenCalledTimes(1);
});
