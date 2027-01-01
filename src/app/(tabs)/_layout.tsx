import HouseIcon from "@pedrohalmeida/astro-native/icons/HouseIcon";
import ProfileIcon from "@pedrohalmeida/astro-native/icons/ProfileIcon";
import UploadIcon from "@pedrohalmeida/astro-native/icons/UploadIcon";
import { useTheme } from "@pedrohalmeida/astro-native/ThemeProvider";
import { Tabs } from "expo-router/js-tabs";
import type { ColorValue } from "react-native";

type TabIconProps = { color: ColorValue; size: number };

export default function TabsLayout() {
    const theme = useTheme();

    return (
        <Tabs
            screenOptions={{
                tabBarInactiveTintColor: theme.text.secondary,
            }}>
            <Tabs.Screen
                name='index'
                options={{
                    title: "Home",
                    tabBarIcon: (props: TabIconProps) => (
                        <HouseIcon {...props} />
                    ),
                }}
            />
            <Tabs.Screen
                name='upload'
                options={{
                    title: "Upload",
                    tabBarButtonTestID: "tab-upload",
                    tabBarIcon: (props: TabIconProps) => (
                        <UploadIcon {...props} />
                    ),
                }}
            />
            <Tabs.Screen
                name='profile'
                options={{
                    title: "Profile",
                    tabBarIcon: (props: TabIconProps) => (
                        <ProfileIcon {...props} />
                    ),
                }}
            />
        </Tabs>
    );
}
