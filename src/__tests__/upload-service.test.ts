import { uploadVideo } from "@/features/upload/upload-service";
import { supabase } from "@/lib/supabase";

const mockUploadAsync = jest.fn();
const mockCreateUploadTask = jest.fn((_url: string, _options: object) => ({
    uploadAsync: mockUploadAsync,
}));

jest.mock("expo-file-system", () => ({
    File: jest.fn(() => ({ createUploadTask: mockCreateUploadTask })),
}));

const newVideo = {
    title: "Color bars",
    prompt: "A long enough prompt",
    video: { uri: "file:///clip", mimeType: "video/quicktime", size: 2000 },
    thumbnail: { uri: "file:///a", mimeType: "image/png", size: 100 },
};

// Answers the database and the file removals, and records them.
function respond(insertStatus = 201) {
    return jest
        .spyOn(globalThis, "fetch")
        .mockImplementation(async (_, init) =>
            init?.method === "DELETE"
                ? new Response("[]", { status: 200 })
                : new Response(
                      insertStatus < 300 ? null : '{"message":"refused"}',
                      { status: insertStatus },
                  ),
        );
}

const methods = (fetch: ReturnType<typeof respond>) =>
    fetch.mock.calls.map(([, init]) => init?.method);

beforeEach(() => {
    jest.spyOn(supabase.auth, "getSession").mockResolvedValue({
        data: { session: { access_token: "token" } },
        error: null,
    } as Awaited<ReturnType<typeof supabase.auth.getSession>>);
    mockUploadAsync.mockResolvedValue({ status: 200 });
});

afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
});

test("uploads under the user's folder and saves the paths", async () => {
    const fetch = respond();

    await uploadVideo("user-id", newVideo, jest.fn());

    const [videoUrl, thumbnailUrl] = mockCreateUploadTask.mock.calls.map(
        ([url]) => url,
    );
    expect(videoUrl).toMatch(/\/object\/videos\/user-id\/[\w-]+\.mov$/);
    expect(thumbnailUrl).toMatch(/\/object\/thumbnails\/user-id\/[\w-]+\.png$/);

    const row = JSON.parse(String(fetch.mock.calls[0][1]?.body));
    expect(videoUrl.endsWith(row.video_path)).toBe(true);
    expect(thumbnailUrl.endsWith(row.thumbnail_path)).toBe(true);
    expect(methods(fetch)).toEqual(["POST"]);
});

test("removes the files when an upload is refused", async () => {
    const fetch = respond();
    mockUploadAsync
        .mockResolvedValueOnce({ status: 200 })
        .mockResolvedValueOnce({ status: 413 });

    await expect(uploadVideo("user-id", newVideo, jest.fn())).rejects.toThrow(
        "413",
    );

    expect(methods(fetch)).toEqual(["DELETE", "DELETE"]);
});

test("removes the files when the video is refused", async () => {
    const fetch = respond(403);

    await expect(
        uploadVideo("user-id", newVideo, jest.fn()),
    ).rejects.toMatchObject({ message: "refused" });

    expect(methods(fetch)).toEqual(["POST", "DELETE", "DELETE"]);
});
