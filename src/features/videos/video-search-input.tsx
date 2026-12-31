import { SearchInput } from "@pedrohalmeida/astro-native/SearchInput";
import { useState } from "react";

type VideoSearchInputProps = {
    defaultValue?: string;
    onSearch: (query: string) => void;
};

export function VideoSearchInput({
    defaultValue = "",
    onSearch,
}: VideoSearchInputProps) {
    const [text, setText] = useState(defaultValue);

    return (
        <SearchInput
            label='Search videos'
            value={text}
            onChangeText={setText}
            autoCapitalize='none'
            onSubmitEditing={() => {
                const query = text.trim();

                if (query) {
                    onSearch(query);
                }
            }}
        />
    );
}
