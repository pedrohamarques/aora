import { renderRouter, screen } from "expo-router/testing-library";

import RootLayout from "@/app/_layout";
import HomeScreen from "@/app/index";

// The routes are passed in one by one. With `renderRouter("./src/app")`,
// expo-router 58.1.2 fails to render the layout under Jest.
test("opens on the home screen", async () => {
    await renderRouter({ _layout: RootLayout, index: HomeScreen });

    expect(screen.getByText("aora")).toBeOnTheScreen();
});
