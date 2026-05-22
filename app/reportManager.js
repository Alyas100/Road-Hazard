import AsyncStorage from '@react-native-async-storage/async-storage';
import { sendReportToFirebase } from './firebaseService';

const STORAGE_KEY = 'reports';

export async function getReports() {
    try {
        const res = await AsyncStorage.getItem(STORAGE_KEY);
        return res ? JSON.parse(res) : [];
    } catch (e) {
        return [];
    }
}

export async function saveReport(report) {
    const arr = await getReports();
    arr.unshift(report);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    return report;
}

export async function clearReports() {
    await AsyncStorage.removeItem(STORAGE_KEY);
}

export async function syncAllReports(onProgress) {
    const reports = await getReports();
    let updated = [...reports];
    for (let i = 0; i < updated.length; i++) {
        const r = updated[i];
        if (!r.synced) {
            try {
                // if image is a local uri, upload via firebaseService
                let remoteId = null;
                if (r.image) {
                    // firebaseService.sendReportToFirebase already uploads image, so call it
                    remoteId = await sendReportToFirebase(r);
                } else {
                    remoteId = await sendReportToFirebase(r);
                }
                updated[i] = { ...r, synced: true, remoteId };
            } catch (e) {
                // leave unsynced, but report progress
                updated[i] = { ...r, lastSyncError: e.message };
            }
            // persist after each attempt
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            if (onProgress) onProgress(i + 1, updated.length, updated[i]);
        }
    }
    return updated;
}

export async function syncReport(id) {
    const reports = await getReports();
    const idx = reports.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Report not found');
    const r = reports[idx];
    if (r.synced) return { ...r };
    try {
        const remoteId = await sendReportToFirebase(r);
        reports[idx] = { ...r, synced: true, remoteId };
    } catch (e) {
        reports[idx] = { ...r, lastSyncError: e.message };
        throw e;
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return reports[idx];
}

export async function deleteReport(id) {
    const reports = await getReports();
    const filtered = reports.filter(r => r.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return filtered;
}

export async function upvoteReport(id) {
    const reports = await getReports();
    const idx = reports.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Report not found');
    const r = reports[idx];
    const votes = (r.votes || 0) + 1;
    reports[idx] = { ...r, votes };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return reports[idx];
}
