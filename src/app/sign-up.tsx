import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Button } from "@pedrohalmeida/astro-native/Button";
import { useRouter } from "expo-router";
import { useState } from "react";

import { FormScreen } from "@/components/form-screen";
import { SignUpForm } from "@/features/auth/sign-up-form";

export default function SignUpScreen() {
    const router = useRouter();
    const [unconfirmedEmail, setUnconfirmedEmail] = useState<string>();

    return (
        <FormScreen>
            {unconfirmedEmail === undefined ? (
                <SignUpForm onConfirmationNeeded={setUnconfirmedEmail} />
            ) : (
                <Banner intent='success' title='Check your email'>
                    {`Open the link sent to ${unconfirmedEmail}, then sign in.`}
                </Banner>
            )}
            <Button variant='ghost' onPress={() => router.replace("/sign-in")}>
                I already have an account
            </Button>
        </FormScreen>
    );
}
