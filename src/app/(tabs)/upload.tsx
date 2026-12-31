import { useRouter } from "expo-router";

import { FormScreen } from "@/components/form-screen";
import { UploadForm } from "@/features/upload/upload-form";

export default function UploadScreen() {
    const router = useRouter();

    return (
        <FormScreen>
            <UploadForm onUploaded={() => router.navigate("/")} />
        </FormScreen>
    );
}
