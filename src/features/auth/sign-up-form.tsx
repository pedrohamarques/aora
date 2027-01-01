import { zodResolver } from "@hookform/resolvers/zod";
import { Banner } from "@pedrohalmeida/astro-native/Banner";
import { Button } from "@pedrohalmeida/astro-native/Button";
import { Stack } from "@pedrohalmeida/astro-native/Stack";
import { useForm } from "react-hook-form";

import {
    getAuthErrorMessage,
    isExpectedAuthError,
} from "@/features/auth/auth-error";
import { signUp } from "@/features/auth/auth-service";
import { FormTextInput } from "@/features/auth/form-text-input";
import { signUpSchema, type SignUpValues } from "@/features/auth/schemas";
import { reportError } from "@/lib/report-error";

type SignUpFormProps = {
    /** The account exists, but its email has to be confirmed before signing in. */
    onConfirmationNeeded: (email: string) => void;
};

export function SignUpForm({ onConfirmationNeeded }: SignUpFormProps) {
    const {
        control,
        handleSubmit,
        setError,
        setFocus,
        formState: { errors, isSubmitting },
    } = useForm<SignUpValues>({
        resolver: zodResolver(signUpSchema),
        defaultValues: { username: "", email: "", password: "" },
        mode: "onTouched",
    });

    // With no confirmation to wait for, the new session opens the app.
    const submit = handleSubmit(async values => {
        try {
            const { needsConfirmation } = await signUp(values);

            if (needsConfirmation) {
                onConfirmationNeeded(values.email);
            }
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
                name='username'
                label='Username'
                autoCapitalize='none'
                autoCorrect={false}
                autoComplete='username-new'
                textContentType='username'
                returnKeyType='next'
                submitBehavior='submit'
                onSubmitEditing={() => setFocus("email")}
            />
            <FormTextInput
                control={control}
                name='email'
                label='Email'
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
                password
                helperText='At least 8 characters.'
                autoCapitalize='none'
                autoComplete='new-password'
                textContentType='newPassword'
                returnKeyType='done'
                onSubmitEditing={() => {
                    // The button blocks a second request; the keyboard must too.
                    if (!isSubmitting) {
                        submit();
                    }
                }}
            />
            <Button fill loading={isSubmitting} onPress={() => submit()}>
                Sign up
            </Button>
        </Stack>
    );
}
