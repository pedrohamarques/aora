import { useTheme } from "@pedrohalmeida/astro-native/ThemeProvider";
import Svg, { Circle, G, Path } from "react-native-svg";

/** The aora mark: a lowercase "a" with a play button in it. */
export function Logo({ size }: { size: number }) {
    const color = useTheme().action.background;

    return (
        <Svg
            width={size}
            height={size}
            viewBox='244 244 536 536'
            role='img'
            aria-label='aora'>
            <G
                fill='none'
                stroke={color}
                strokeWidth={96}
                strokeLinecap='round'>
                <Circle cx={512} cy={512} r={220} />
                <Path d='M732 292V732' />
            </G>
            <Path
                d='M466 432L602 512L466 592Z'
                fill={color}
                stroke={color}
                strokeWidth={40}
                strokeLinejoin='round'
            />
        </Svg>
    );
}
