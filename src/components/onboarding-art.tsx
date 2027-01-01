import { useTheme } from "@pedrohalmeida/astro-native/ThemeProvider";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

/** Video cards fanned out, the front one ready to play. Only decoration. */
export function OnboardingArt() {
    const theme = useTheme();
    const accent = theme.action.background;

    return (
        <Svg
            width='100%'
            height={220}
            viewBox='0 0 320 220'
            aria-hidden
            testID='onboarding-art'>
            <G
                fill={theme.action.backgroundSubtle}
                stroke={theme.border.subtle}
                strokeWidth={2}>
                <Rect
                    x={30}
                    y={50}
                    width={150}
                    height={104}
                    rx={16}
                    transform='rotate(-10 105 102)'
                />
                <Rect
                    x={140}
                    y={50}
                    width={150}
                    height={104}
                    rx={16}
                    transform='rotate(10 215 102)'
                />
            </G>
            <Rect
                x={62}
                y={40}
                width={196}
                height={140}
                rx={20}
                fill={theme.background.elevated}
                stroke={theme.border.subtle}
                strokeWidth={2}
            />
            <Circle cx={160} cy={98} r={30} fill={accent} />
            <Path
                d='M152 85L173 98L152 111Z'
                fill={theme.action.text}
                stroke={theme.action.text}
                strokeWidth={6}
                strokeLinejoin='round'
            />
            <Path
                d='M84 156H236'
                stroke={theme.border.subtle}
                strokeWidth={6}
                strokeLinecap='round'
            />
            <Path
                d='M84 156H158'
                stroke={accent}
                strokeWidth={6}
                strokeLinecap='round'
            />
            <Path
                d='M270 18L275 31L288 36L275 41L270 54L265 41L252 36L265 31Z'
                fill={accent}
            />
            <Circle cx={46} cy={188} r={7} fill={accent} />
        </Svg>
    );
}
