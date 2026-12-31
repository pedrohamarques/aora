import { useTheme } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
    const { colors } = useTheme();

    return (
        <View style={styles.container}>
            <Text style={{ color: colors.text }}>aora</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
