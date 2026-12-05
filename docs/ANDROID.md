# Plann’d Android test app

This sideloadable Android build packages the v.02 React interface and its fonts and Jaipur artwork. It connects to the same Supabase project as the website. Test accounts, requests and chat messages use live data.

## Public download

Share [Plann’d for Android](https://mediumvioletred-stork-498786.hostingersite.com/android/). The page works before sign-in. Its download button serves the signed APK from `/downloads/plannd-android.apk`.

To update it, put the newly tested, signed APK in `server/releases/` and update the filename in `server/app.js`, the displayed version on the download page, and the expected filename and SHA-256 in `tests/preview.test.ts`. The release binary stays outside the web assets bundled by Capacitor.

## Build

Use Node 22+, Java 21, Android SDK Platform 36 and Android Build Tools. Supply the same publishable Vite variables as the website in an ignored local .env file or the build environment. Run `npm ci`, then `npm run android:apk`. This creates an unsigned release APK under `android/app/build/outputs/apk/release/`. Use Android Build Tools zipalign and apksigner with the private test signing key before sharing the APK. A debug build signed with a different key will not receive verified public links by default.

The test application ID is `app.plannd.mobile.test`. The public signing certificate fingerprint is in `public/.well-known/assetlinks.json`. Keep the matching private key outside Git. Increase versionCode when distributing an update.

Public plan invitations use the current Hostinger website. Hostinger must serve the domain association file as JSON over HTTPS and the Google Maps entry at `/android-maps.html`. The packaged UI uses the existing web key from the authorized hosted origin for Google Maps and Places. Supabase sessions and join requests belong to the packaged app. Android Back dismisses the active dialog or returns to the previous screen.

## Test a join on two accounts

1. On the website, sign in as the host. Post a future Jaipur plan at a public venue with at least one open spot. Use a clearly labelled test title.
2. Install the signed APK on an Android 7.0 or newer phone with an up-to-date Android System WebView. Share the host's plan link to the phone. Android link settings and some in-app browsers may leave the link on the website. You can also open Plann’d from the launcher and select the same plan in Explore.
3. Tap Request to join and sign in with a separate guest account. Switch to your email app for verification and return to the plan. Submit the request and check that it shows as pending.
4. On the host account, approve the request in Requests & members. On the phone, reopen the plan from My plans and verify that group chat is available and the spot count has updated.
5. After testing, cancel the test plan from its host account.
