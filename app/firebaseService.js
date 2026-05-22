// Using Firebase v8 (namespaced) for compatibility with React Native bundler
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import firebase from 'firebase';

const extra = (Constants.expoConfig && Constants.expoConfig.extra) || (Constants.manifest && Constants.manifest.extra) || {};
const firebaseConfig = extra.firebaseConfig || {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_AUTH_DOMAIN',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_STORAGE_BUCKET',
    messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
    appId: 'YOUR_APP_ID',
};

// Help Firebase Auth (v8) find AsyncStorage on React Native.
// Doing this here (instead of index.js) avoids initializing Firebase too early.
try {
    firebase.INTERNAL = firebase.INTERNAL || {};
    firebase.INTERNAL.reactNative = firebase.INTERNAL.reactNative || {};
    firebase.INTERNAL.reactNative.AsyncStorage = AsyncStorage;
} catch (e) {
    // ignore
}

if (!firebase.apps.length) {
    try {
        firebase.initializeApp(firebaseConfig);
    } catch (e) {
        console.warn('Firebase init failed:', e.message);
    }
}

// Log basic status so it's easy to verify storage/project wiring in logs
try {
    if (firebase.apps.length) {
        const opts = firebase.app().options || {};
        console.log('Firebase initialized:', {
            projectId: opts.projectId,
            storageBucket: opts.storageBucket,
        });
    } else {
        console.warn('Firebase not initialized: no apps');
    }
} catch (e) {
    console.warn('Firebase status check failed:', e?.message || e);
}

const storage = firebase.storage();
const db = firebase.firestore();
const auth = firebase.auth();

export { auth, db, firebase, storage };

export function onAuthStateChanged(callback) {
    return auth.onAuthStateChanged(callback);
}

export async function signOut() {
    await auth.signOut();
}

export async function signInWithGoogleTokens({ idToken, accessToken }) {
    const credential = firebase.auth.GoogleAuthProvider.credential(idToken, accessToken);
    return auth.signInWithCredential(credential);
}

export async function signInWithEmailPassword({ email, password }) {
    if (!email || !password) throw new Error('Email and password are required');
    try {
        return await auth.signInWithEmailAndPassword(email, password);
    } catch (e) {
        const msg = String(e?.message || '');
        if (msg.includes('API key not valid') || msg.includes('API_KEY_INVALID')) {
            throw new Error(
                'Firebase apiKey is invalid/restricted. Update expo.extra.firebaseConfig.apiKey in app.json from Firebase Console → Project settings → Your apps (Web), then restart with npx expo start -c.'
            );
        }
        throw e;
    }
}

export async function signUpWithEmailPassword({ email, password }) {
    if (!email || !password) throw new Error('Email and password are required');
    try {
        return await auth.createUserWithEmailAndPassword(email, password);
    } catch (e) {
        const msg = String(e?.message || '');
        if (msg.includes('API key not valid') || msg.includes('API_KEY_INVALID')) {
            throw new Error(
                'Firebase apiKey is invalid/restricted. Update expo.extra.firebaseConfig.apiKey in app.json from Firebase Console → Project settings → Your apps (Web), then restart with npx expo start -c.'
            );
        }
        throw e;
    }
}

export async function uploadImageAsync(uri) {
    if (!uri) return null;
    const response = await fetch(uri);
    const blob = await response.blob();
    const filename = `images/${Date.now()}.jpg`;
    const storageRef = storage.ref().child(filename);
    await storageRef.put(blob);
    const url = await storageRef.getDownloadURL();
    return url;
}

export async function uploadVideoAsync(uri) {
    if (!uri) return null;
    const response = await fetch(uri);
    const blob = await response.blob();
    const filename = `videos/${Date.now()}.mp4`;
    const storageRef = storage.ref().child(filename);
    await storageRef.put(blob);
    const url = await storageRef.getDownloadURL();
    return url;
}

export async function sendReportToFirebase(report) {
    if (!db) throw new Error('Firebase not initialized');
    const payload = { ...report, createdAt: firebase.firestore.FieldValue.serverTimestamp() };
    if (report.image) {
        try {
            const imageUrl = await uploadImageAsync(report.image);
            payload.image = imageUrl;
        } catch (e) {
            console.warn('Image upload failed:', e.message);
            payload.image = null;
        }
    }
    if (report.video) {
        try {
            const videoUrl = await uploadVideoAsync(report.video);
            payload.video = videoUrl;
        } catch (e) {
            console.warn('Video upload failed:', e.message);
            payload.video = null;
        }
    }
    const docRef = await db.collection('reports').add(payload);
    return docRef.id;
}
