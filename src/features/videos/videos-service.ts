import { supabase } from "@/lib/supabase";

export const PAGE_SIZE = 10;
export const LATEST_COUNT = 7;

const COLUMNS =
    "id, title, prompt, video_path, thumbnail_path, created_at, creator:profiles!inner(id, username)";

/** Where the next page starts: after the last video of the one before. */
export type VideoCursor = { createdAt: string; id: string };

function publicUrl(bucket: "videos" | "thumbnails", path: string) {
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

// Newest first. The id breaks ties, so a page boundary never skips a video.
function selectVideos() {
    return supabase
        .from("videos")
        .select(COLUMNS)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
}

async function run(query: ReturnType<typeof selectVideos>) {
    const { data, error } = await query;

    if (error) {
        throw error;
    }

    return data.map(row => ({
        id: row.id,
        title: row.title,
        prompt: row.prompt,
        createdAt: row.created_at,
        videoUrl: publicUrl("videos", row.video_path),
        thumbnailUrl: publicUrl("thumbnails", row.thumbnail_path),
        creator: row.creator,
    }));
}

export type Video = Awaited<ReturnType<typeof run>>[number];

// Unlike an offset, a cursor does not repeat videos when new ones are added.
async function runPage(
    query: ReturnType<typeof selectVideos>,
    after: VideoCursor | null,
) {
    const page = after
        ? query.or(
              `created_at.lt."${after.createdAt}",and(created_at.eq."${after.createdAt}",id.lt.${after.id})`,
          )
        : query;
    const videos = await run(page.limit(PAGE_SIZE));
    const last = videos.at(-1);
    const next: VideoCursor | null =
        last && videos.length === PAGE_SIZE
            ? { createdAt: last.createdAt, id: last.id }
            : null;

    return { videos, next };
}

export type VideoPage = Awaited<ReturnType<typeof runPage>>;

export function listFeed(after: VideoCursor | null) {
    return runPage(selectVideos(), after);
}

export function listLatestVideos() {
    return run(selectVideos().limit(LATEST_COUNT));
}

export function searchVideos(search: string, after: VideoCursor | null) {
    // `%` and `_` are searched for as written. PostgREST reads `*` as `%` and
    // cannot escape it, so it matches any one character instead.
    const text = search.replace(/[\\%_]/g, "\\$&").replaceAll("*", "_");

    return runPage(selectVideos().ilike("title", `%${text}%`), after);
}

export function listCreatorVideos(
    creatorId: string,
    after: VideoCursor | null,
) {
    return runPage(selectVideos().eq("creator_id", creatorId), after);
}
