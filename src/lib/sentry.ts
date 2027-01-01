import * as Sentry from "@sentry/react-native";

Sentry.init({
    // Only allows sending events, so it can ship in the app.
    dsn: "https://3a2185878a3e5aed0e90855a9cc8bef0@o4512702313529344.ingest.us.sentry.io/4512702319034368",
    // Development errors show on screen already, and would use up the quota.
    enabled: !__DEV__,
    tracesSampleRate: 0.2,
    // Records only what led up to an error. Text, images and vectors are masked
    // by default.
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1,
    integrations: [Sentry.mobileReplayIntegration()],
});
