import { Button } from "@pedrohalmeida/astro-native/Button";
import { useRouter } from "expo-router";

import { FormScreen } from "@/components/form-screen";
import { SignInForm } from "@/features/auth/sign-in-form";

export default function SignInScreen() {
    const router = useRouter();

    return (
        <FormScreen>
            <SignInForm />
            <Button variant='ghost' onPress={() => router.replace("/sign-up")}>
                Create an account
            </Button>
        </FormScreen>
    );
}
