import { launchImageLibraryAsync } from "expo-image-picker";

import { pickFile } from "@/features/upload/pick-file";

jest.mock("expo-image-picker", () => ({
    launchImageLibraryAsync: jest.fn(),
    UIImagePickerPreferredAssetRepresentationMode: { Compatible: "compatible" },
}));

jest.mock("expo-file-system", () => ({
    File: class {
        size = 123;
    },
}));

const launch = jest.mocked(launchImageLibraryAsync);

function choose(asset: { uri: string; mimeType?: string; fileSize?: number }) {
    launch.mockResolvedValue({
        canceled: false,
        assets: [{ width: 1, height: 1, ...asset }],
    });
}

test("returns nothing when the library is closed", async () => {
    launch.mockResolvedValue({ canceled: true, assets: null });

    await expect(pickFile("video")).resolves.toBeNull();
});

test("returns the file as the picker describes it", async () => {
    choose({ uri: "file:///a.mp4", mimeType: "video/mp4", fileSize: 10 });

    await expect(pickFile("video")).resolves.toEqual({
        uri: "file:///a.mp4",
        mimeType: "video/mp4",
        size: 10,
    });
    expect(launch).toHaveBeenLastCalledWith(
        expect.objectContaining({ mediaTypes: "videos" }),
    );
});

test.each([
    ["video", "file:///a.MOV", "video/quicktime"],
    ["thumbnail", "file:///a.jpeg", "image/jpeg"],
    ["thumbnail", "file:///a.gif", ""],
] as const)(
    "works out a missing type and size of a %s",
    async (kind, uri, mimeType) => {
        choose({ uri });

        await expect(pickFile(kind)).resolves.toEqual({
            uri,
            mimeType,
            size: 123,
        });
    },
);
