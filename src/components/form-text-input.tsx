import {
    TextInput,
    type TextInputProps,
} from "@pedrohalmeida/astro-native/TextInput";
import {
    type Control,
    type FieldValues,
    type Path,
    useController,
} from "react-hook-form";

type FormTextInputProps<Values extends FieldValues> = Omit<
    TextInputProps,
    "value" | "onChangeText" | "onBlur" | "error" | "touched" | "ref"
> & {
    control: Control<Values>;
    name: Path<Values>;
};

export function FormTextInput<Values extends FieldValues>({
    control,
    name,
    ...props
}: FormTextInputProps<Values>) {
    const {
        field: { ref, value, onChange, onBlur },
        fieldState,
    } = useController({ control, name });

    return (
        <TextInput
            {...props}
            ref={ref}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={fieldState.error?.message}
            touched={fieldState.invalid}
        />
    );
}
