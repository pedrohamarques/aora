import { ThemeProvider } from "@pedrohalmeida/astro-native/ThemeProvider";
import { AuthError } from "@supabase/supabase-js";
import {
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react-native";

import * as authService from "@/features/auth/auth-service";
import { SignInForm } from "@/features/auth/sign-in-form";

afterEach(() => jest.restoreAllMocks());

test("keeps the form after wrong credentials", async () => {
    const signIn = jest
        .spyOn(authService, "signIn")
        .mockRejectedValue(new AuthError("Nope", 400, "invalid_credentials"));
    await render(
        <ThemeProvider>
            <SignInForm />
        </ThemeProvider>,
    );

    await fireEvent.changeText(
        screen.getByLabelText("Email"),
        "ana@example.com",
    );
    // Shorter than a new password may be: signing in does not judge it.
    await fireEvent.changeText(screen.getByLabelText("Password"), "short");
    await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

    expect(
        await screen.findByText("Wrong email or password."),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText("Email").props.value).toBe("ana@example.com");
    expect(signIn).toHaveBeenCalledWith({
        email: "ana@example.com",
        password: "short",
    });
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});

test("signs in from the keyboard", async () => {
    const signIn = jest.spyOn(authService, "signIn").mockResolvedValue();
    await render(
        <ThemeProvider>
            <SignInForm />
        </ThemeProvider>,
    );

    await fireEvent.changeText(
        screen.getByLabelText("Email"),
        "ana@example.com",
    );
    await fireEvent(screen.getByLabelText("Email"), "submitEditing");
    await fireEvent.changeText(screen.getByLabelText("Password"), "secret");
    await fireEvent(screen.getByLabelText("Password"), "submitEditing");

    await waitFor(() => expect(signIn).toHaveBeenCalledTimes(1));
});
