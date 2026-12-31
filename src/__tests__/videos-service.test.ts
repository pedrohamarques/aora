import { getProfile } from "@/features/profile/users-service";
import {
    LATEST_COUNT,
    listCreatorVideos,
    listFeed,
    listLatestVideos,
    PAGE_SIZE,
    searchVideos,
} from "@/features/videos/videos-service";

const row = (id: number) => ({
    id: `video-${id}`,
    title: "Title",
    prompt: "A long enough prompt",
    video_path: "user/clip.mp4",
    thumbnail_path: "user/clip.jpg",
    created_at: "2026-01-02T03:04:05.123456+00:00",
    creator: { id: "user", username: "ana" },
});

// The requests are answered here, so the tests see the queries that are sent.
function respond(body: unknown, status = 200) {
    return jest.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(JSON.stringify(body), {
            status,
            headers: { "content-type": "application/json" },
        }),
    );
}

function requestedUrl(fetch: ReturnType<typeof respond>) {
    return new URL(String(fetch.mock.calls[0][0]));
}

afterEach(() => jest.restoreAllMocks());

test("returns videos with the URLs of their files", async () => {
    respond([row(1)]);

    const { videos, next } = await listFeed(null);

    expect(videos[0]).toMatchObject({
        videoUrl:
            "http://supabase.test/storage/v1/object/public/videos/user/clip.mp4",
        thumbnailUrl:
            "http://supabase.test/storage/v1/object/public/thumbnails/user/clip.jpg",
        creator: { username: "ana" },
    });
    expect(next).toBeNull();
});

test("points to the next page after a full one", async () => {
    respond(Array.from({ length: PAGE_SIZE }, (_, index) => row(index)));

    const { next } = await listFeed(null);

    expect(next).toEqual({
        createdAt: row(0).created_at,
        id: `video-${PAGE_SIZE - 1}`,
    });
});

test("starts a page after the cursor, newest first", async () => {
    const fetch = respond([]);

    await listFeed({ createdAt: "2026-01-02T03:04:05+00:00", id: "abc" });

    const params = requestedUrl(fetch).searchParams;
    expect(params.get("order")).toBe("created_at.desc,id.desc");
    expect(params.get("limit")).toBe(String(PAGE_SIZE));
    expect(params.get("or")).toBe(
        '(created_at.lt."2026-01-02T03:04:05+00:00",and(created_at.eq."2026-01-02T03:04:05+00:00",id.lt.abc))',
    );
});

test("limits the latest videos", async () => {
    const fetch = respond([]);

    await listLatestVideos();

    expect(requestedUrl(fetch).searchParams.get("limit")).toBe(
        String(LATEST_COUNT),
    );
});

test("searches titles for the text as written", async () => {
    const fetch = respond([]);

    await searchVideos("50%_off\\*", null);

    expect(requestedUrl(fetch).searchParams.get("title")).toBe(
        "ilike.%50\\%\\_off\\\\_%",
    );
});

test("lists the videos of one creator", async () => {
    const fetch = respond([]);

    await listCreatorVideos("user", null);

    expect(requestedUrl(fetch).searchParams.get("creator_id")).toBe("eq.user");
});

test("reads one profile", async () => {
    const fetch = respond({ id: "user", username: "ana" });

    await expect(getProfile("user")).resolves.toEqual({
        id: "user",
        username: "ana",
    });
    expect(requestedUrl(fetch).searchParams.get("id")).toBe("eq.user");
});

test.each([
    ["the feed", () => listFeed(null)],
    ["a profile", () => getProfile("user")],
])("throws when %s cannot be read", async (_, call) => {
    respond({ message: "permission denied" }, 403);

    await expect(call()).rejects.toMatchObject({
        message: "permission denied",
    });
});
