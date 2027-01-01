import { ThemeProvider } from "@pedrohalmeida/astro-native/ThemeProvider";
import { AuthError } from "@supabase/supabase-js";
import {
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react-native";

import * as authService from "@/features/auth/auth-service";
import { SignUpForm } from "@/features/auth/sign-up-form";

const onConfirmationNeeded = jest.fn();

function mockSignUp() {
    return jest
        .spyOn(authService, "signUp")
        .mockResolvedValue({ needsConfirmation: false });
}

function renderForm() {
    return render(
        <ThemeProvider>
            <SignUpForm onConfirmationNeeded={onConfirmationNeeded} />
        </ThemeProvider>,
    );
}

async function fill(values: Record<string, string>) {
    for (const [label, value] of Object.entries(values)) {
        await fireEvent.changeText(screen.getByLabelText(label), value);
    }
}

const valid = {
    Username: "ana",
    Email: "ana@example.com",
    Password: "password123",
};

const submit = () =>
    fireEvent.press(screen.getByRole("button", { name: "Sign up" }));

afterEach(() => {
    jest.restoreAllMocks();
    onConfirmationNeeded.mockClear();
});

test("says what is wrong and sends nothing", async () => {
    const signUp = mockSignUp();
    await renderForm();

    await fill({ Username: " ab ", Email: "ana@", Password: "1234567" });
    await submit();

    expect(screen.getByText("Use at least 3 characters.")).toBeOnTheScreen();
    expect(screen.getByText("Enter a valid email address.")).toBeOnTheScreen();
    expect(screen.getByText("Use at least 8 characters.")).toBeOnTheScreen();
    expect(signUp).not.toHaveBeenCalled();
});

test("sends the username, without the spaces around it", async () => {
    const signUp = mockSignUp();
    await renderForm();

    await fill({ ...valid, Username: " ana ", Email: " ana@example.com " });
    await submit();

    await waitFor(() =>
        expect(signUp).toHaveBeenCalledWith({
            username: "ana",
            email: "ana@example.com",
            password: "password123",
        }),
    );
    expect(onConfirmationNeeded).not.toHaveBeenCalled();
});

test("asks to confirm the email when that is required", async () => {
    jest.spyOn(authService, "signUp").mockResolvedValue({
        needsConfirmation: true,
    });
    await renderForm();

    await fill(valid);
    await submit();

    await waitFor(() =>
        expect(onConfirmationNeeded).toHaveBeenCalledWith("ana@example.com"),
    );
});

test("shows why it failed and can be sent again", async () => {
    const signUp = mockSignUp().mockRejectedValueOnce(
        new AuthError("Database error saving new user", 500),
    );
    await renderForm();

    await fill(valid);
    await submit();

    expect(
        await screen.findByText(/That username may be taken/),
    ).toBeOnTheScreen();

    await submit();

    await waitFor(() => expect(signUp).toHaveBeenCalledTimes(2));
    expect(screen.queryByText(/That username may be taken/)).toBeNull();
});

test("signs up from the keyboard", async () => {
    const signUp = mockSignUp();
    await renderForm();

    await fill(valid);
    await fireEvent(screen.getByLabelText("Username"), "submitEditing");
    await fireEvent(screen.getByLabelText("Email"), "submitEditing");
    await fireEvent(screen.getByLabelText("Password"), "submitEditing");

    await waitFor(() => expect(signUp).toHaveBeenCalledTimes(1));
});
