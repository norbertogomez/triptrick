# Triptrick Mobile

PHASE 2 mobile app for Triptrick, built with Expo, Expo Router, React Query, Zustand, and Expo Notifications.

## Included

- Deal feed screen
- Deal detail screen
- Saved deals screen
- Preferences screen
- Profile auth screen
- Telegram linking screen
- Backend API client
- Persistent auth and saved deals state
- Expo push token registration flow

## Setup

1. Copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_API_BASE_URL` to your backend URL.
3. Run `npm install`.
4. Start the app with `npm run start`.

## Notes

- The Profile tab is wired to the backend auth endpoints.
- Preferences sync against the PHASE 1 backend.
- Saved deals are kept locally in Zustand persistence.
- Push notification registration sends the Expo token to the backend preferences endpoint.
