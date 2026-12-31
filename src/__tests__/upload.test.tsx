import { ThemeProvider } from "@pedrohalmeida/astro-native/ThemeProvider";
import { ToastProvider } from "@pedrohalmeida/astro-native/Toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import * as pick from "@/features/upload/pick-file";
import { UploadForm } from "@/features/upload/upload-form";
import * as uploadService from "@/features/upload/upload-service";

jest.mock("@/features/auth/auth-provider", () => ({
    useAuth: () => ({
        status: "signedIn",
        session: { user: { id: "user-id" } },
    }),
}));

const video = { uri: "file:///clip.mp4", mimeType: "video/mp4", size: 2000 };
const thumbnail = { uri: "file:///a.jpg", mimeType: "image/jpeg", size: 100 };
const onUploaded = jest.fn();

function mockPick(files = { video, thumbnail }) {
    jest.spyOn(pick, "pickFile").mockImplementation(async kind => files[kind]);
}

function mockUpload() {
    return jest.spyOn(uploadService, "uploadVideo").mockResolvedValue();
}

afterEach(() => {
    jest.restoreAllMocks();
    onUploaded.mockClear();
});

async function renderForm() {
    const client = new QueryClient({
        defaultOptions: { mutations: { gcTime: Infinity } },
    });
    const invalidate = jest.spyOn(client, "invalidateQueries");

    await render(
        <QueryClientProvider client={client}>
            <ThemeProvider>
                <ToastProvider>
                    <UploadForm onUploaded={onUploaded} />
                </ToastProvider>
            </ThemeProvider>
        </QueryClientProvider>,
    );

    return { invalidate };
}

const press = (name: string) =>
    fireEvent.press(screen.getByRole("button", { name }));

async function fill() {
    await fireEvent.changeText(screen.getByLabelText("Title"), "Color bars");
    await fireEvent.changeText(
        screen.getByLabelText("AI prompt"),
        "A long enough prompt",
    );
    await press("Choose video");
    await press("Choose thumbnail");
}

test("says what is missing and uploads nothing", async () => {
    const upload = mockUpload();
    await renderForm();

    await press("Upload");

    expect(await screen.findByText("Choose a video.")).toBeOnTheScreen();
    expect(screen.getByText("Choose a thumbnail.")).toBeOnTheScreen();
    expect(screen.getByText("Use at least 3 characters.")).toBeOnTheScreen();
    expect(screen.getByText("Use at least 10 characters.")).toBeOnTheScreen();
    expect(upload).not.toHaveBeenCalled();

    // The file errors are colored as the ones under the inputs.
    const { color } = StyleSheet.flatten(
        screen.getByText("Use at least 3 characters.").props.style,
    );
    expect(screen.getByText("Choose a video.")).toHaveStyle({ color });
});

test("refuses files the buckets would not take", async () => {
    const upload = mockUpload();
    mockPick({
        video: { ...video, size: 50 * 1024 * 1024 + 1 },
        thumbnail: { ...thumbnail, mimeType: "image/gif" },
    });
    await renderForm();

    await fill();

    expect(
        await screen.findByText("Choose a video of at most 50 MB."),
    ).toBeOnTheScreen();
    expect(
        screen.getByText("Choose a JPEG, PNG or WebP image."),
    ).toBeOnTheScreen();

    await press("Upload");

    expect(upload).not.toHaveBeenCalled();
});

test("uploads, refreshes the lists and clears the form", async () => {
    const upload = mockUpload();
    mockPick();
    const { invalidate } = await renderForm();

    await fill();
    await press("Upload");

    await waitFor(() => expect(onUploaded).toHaveBeenCalled());
    expect(upload).toHaveBeenCalledWith(
        "user-id",
        {
            title: "Color bars",
            prompt: "A long enough prompt",
            video,
            thumbnail,
        },
        expect.any(Function),
    );
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["videos"] });
    expect(screen.getByLabelText("Title").props.value).toBe("");
    expect(
        screen.getByRole("button", { name: "Choose video" }),
    ).toBeOnTheScreen();
});

test("shows the progress", async () => {
    mockUpload().mockImplementation((_, __, onProgress) => {
        onProgress(0.4);

        return new Promise(() => {});
    });
    mockPick();
    await renderForm();

    await fill();
    await press("Upload");

    expect(
        await screen.findByRole("progressbar", { name: "Uploading" }),
    ).toHaveAccessibilityValue({ now: 40 });
});

test("keeps the form after a failure", async () => {
    const upload = mockUpload().mockRejectedValueOnce(new Error("offline"));
    mockPick();
    await renderForm();

    await fill();
    await press("Upload");

    expect(
        await screen.findByText(/Could not upload the video/),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText("Title").props.value).toBe("Color bars");
    expect(onUploaded).not.toHaveBeenCalled();

    await press("Upload");

    await waitFor(() => expect(upload).toHaveBeenCalledTimes(2));
});

test("shows that the next file is on its way, and waits for it", async () => {
    mockPick();
    await renderForm();
    await fill();

    let finish = (_: typeof video) => {};
    jest.spyOn(pick, "pickFile").mockReturnValue(
        new Promise(resolve => {
            finish = resolve;
        }),
    );
    await press("Change video");

    expect(screen.getByText("Preparing the video…")).toBeOnTheScreen();
    expect(screen.queryByText(/Video chosen/)).toBeNull();
    expect(screen.getByRole("button", { name: "Upload" })).toBeDisabled();

    await act(async () => finish({ ...video, size: 3 * 1024 * 1024 }));

    expect(screen.getByText("Video chosen, 3.0 MB.")).toBeOnTheScreen();
    expect(screen.queryByText("Preparing the video…")).toBeNull();
    expect(screen.getByRole("button", { name: "Upload" })).toBeEnabled();
});
