# RoadHazardApp

>A small mobile app (React Native + Expo) for reporting road hazards with photos/videos, GPS location and optional cloud sync.

This repository contains a student project built with Expo and Firebase that demonstrates offline-first reporting, media uploads, and platform-specific fallbacks.

## Demo
- Built with Expo (run locally with `npx expo start -c`).
- Screens: Home (reporting + nearby list), Report form (photo/video + GPS), Map (native on mobile), History (local reports), Profile (Auth + sign out).

## Features
- Create a report with category, description, GPS coordinates, photo and/or video.
- Local offline storage using `@react-native-async-storage/async-storage` (reports are saved locally first).
- Manual sync to Firebase (optional) — local-first flow helps in poor network conditions.
- Media upload helper functions for Firebase Storage.
- Platform fallbacks: `MapScreen.web.js` avoids bundling native `react-native-maps` on web.

## Important note about syncing and Firebase
- This project does **not** perform automatic continuous cloud sync. Reports are saved to local storage and synced to Firebase only when the user triggers sync actions in the app (manual sync or submit & sync). This means offline use is the primary mode and cloud sync is optional.
- Firebase Storage may require upgrading your project to the Blaze (pay-as-you-go) plan depending on your project settings and bucket creation. If Firebase Console shows an **Upgrade project** button under Storage, you must enable billing to use Storage in that project.

## Tech stack
- React Native + Expo
- Firebase (Auth, Firestore, Storage) — v8 namespaced SDK
- AsyncStorage (`@react-native-async-storage/async-storage`)
- Expo modules: `expo-av`, `expo-location`, `expo-image-picker`, `@expo/vector-icons`

## Getting started (developer)
1. Clone the repo and install dependencies:

```
git clone <your-repo-url>
cd RoadHazardApp
npm install
```

2. Configure Firebase
- Create a Firebase project and add a **Web app**.
- Copy the web app config and add it to `app.json` under `expo.extra.firebaseConfig`. Example:

```
   "extra": {
      "firebaseConfig": {
         "apiKey": "YOUR_API_KEY",
         "authDomain": "...",
         "projectId": "...",
         "storageBucket": "...",
         "messagingSenderId": "...",
         "appId": "..."
      }
   }
```

- Enable **Authentication → Sign-in method → Email/Password** in the Firebase console.
- If you plan to use Storage, ensure your Storage bucket exists and adjust rules. For quick testing, you can use the following (allow only authenticated access):

```js
service firebase.storage {
   match /b/{bucket}/o {
      match /{allPaths=**} {
         allow read, write: if request.auth != null;
      }
   }
}
```

> Security: Do **not** commit real API keys or credentials to public repos. Consider using environment variables or CI secrets for production.

3. Run the app (Expo)

```
npx expo start -c
```

Open on iOS/Android with Expo Go or run on simulators.

## Developer notes
- The Firebase v8 namespaced SDK is used for compatibility with React Native bundlers. AsyncStorage bridging is set in `app/firebaseService.js`.
- `uploadImageAsync` and `uploadVideoAsync` helpers handle uploads and return download URLs.
- Local reports are stored in AsyncStorage under the key `reports` and can be synced using the app UI (History → Sync or Submit & Sync actions).

## Useful commands
- Start dev server: `npx expo start -c`
- Install vector icons (only if not using Expo managed workflow): `npm install react-native-vector-icons`

## Resume / portfolio blurb (suggested)
"RoadHazardApp — a React Native (Expo) app that lets users report road hazards with photos/videos and GPS. Implements offline-first local storage with optional Firebase sync, media uploads to Cloud Storage, and user auth (Email/Password). Technologies: React Native, Expo, Firebase, AsyncStorage, Expo ImagePicker/Location."

## Contact
If you need help running the project or want me to prepare a short demo video or GitHub README screenshots, tell me and I will add them.

# Welcome to your Expo app 

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
