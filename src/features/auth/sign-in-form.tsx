import { zodResolver } from "@hookform/resolvers/zod";
import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Button } from "@pedrohalmeida/astro-native/Button";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { useForm } from "react-hook-form";

import {
    getAuthErrorMessage,
    isExpectedAuthError,
} from "@/features/auth/auth-error";
import { signIn } from "@/features/auth/auth-service";
import { FormTextInput } from "@/features/auth/form-text-input";
import { signInSchema, type SignInValues } from "@/features/auth/schemas";
import { reportError } from "@/lib/report-error";

export function SignInForm() {
    const {
        control,
        handleSubmit,
        setError,
        setFocus,
        formState: { errors, isSubmitting },
    } = useForm<SignInValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: { email: "", password: "" },
        mode: "onTouched",
    });

    // Signing in changes the session, and the routes follow it from there.
    const submit = handleSubmit(async values => {
        try {
            await signIn(values);
        } catch (error) {
            if (!isExpectedAuthError(error)) {
                reportError(error);
            }

            setError("root", { message: getAuthErrorMessage(error) });
        }
    });

    return (
        <Stack gap={16}>
            {errors.root && (
                <Banner intent='danger'>{errors.root.message ?? ""}</Banner>
            )}
            <FormTextInput
                control={control}
                name='email'
                label='Email'
                testID='sign-in-email'
                keyboardType='email-address'
                autoCapitalize='none'
                autoCorrect={false}
                autoComplete='email'
                textContentType='emailAddress'
                returnKeyType='next'
                submitBehavior='submit'
                onSubmitEditing={() => setFocus("password")}
            />
            <FormTextInput
                control={control}
                name='password'
                label='Password'
                testID='sign-in-password'
                password
                autoCapitalize='none'
                autoComplete='current-password'
                textContentType='password'
                returnKeyType='done'
                onSubmitEditing={() => {
                    // The button blocks a second request; the keyboard must too.
                    if (!isSubmitting) {
                        submit();
                    }
                }}
            />
            <Button fill loading={isSubmitting} onPress={() => submit()}>
                Sign in
            </Button>
        </Stack>
    );
}
