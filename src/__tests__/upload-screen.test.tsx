import { fireEvent, render, screen } from "@testing-library/react-native";

import UploadScreen from "@/app/(tabs)/upload";

const mockNavigate = jest.fn();

jest.mock("expo-router", () => ({
    useRouter: () => ({ navigate: mockNavigate }),
}));

// The screen only places the form and says where to go afterwards.
jest.mock("@/components/form-screen", () => ({
    FormScreen: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock("@/features/upload/upload-form", () => {
    const { Text } = jest.requireActual("react-native");

    return {
        UploadForm: ({ onUploaded }: { onUploaded: () => void }) => (
            <Text onPress={onUploaded}>Finish upload</Text>
        ),
    };
});

test("goes to the home feed after an upload", async () => {
    await render(<UploadScreen />);

    await fireEvent.press(screen.getByText("Finish upload"));

    expect(mockNavigate).toHaveBeenCalledWith("/");
});
