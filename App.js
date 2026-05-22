import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useIsFocused } from '@react-navigation/native';
import { Video } from 'expo-av';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert, Button, FlatList, Image, Platform, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, onAuthStateChanged, signOut } from './app/firebaseService';
import HomeTop from './app/HomeTop';
import LoginScreen from './app/LoginScreen';
import MapScreen from './app/MapScreen';
import { deleteReport, getReports, saveReport, syncAllReports, syncReport } from './app/reportManager';

function HomeScreen() {
    return (
        <View style={{ flex: 1 }}>
            <HomeTop />
        </View>
    );
}

const categories = [
    { label: 'Pothole', value: 'pothole' },
    { label: 'Crack', value: 'crack' },
    { label: 'Flood', value: 'flood' },
    { label: 'Accident Risk', value: 'accident' },
];

const Tab = createBottomTabNavigator();

// disable native screens for now to avoid native type mismatch
// enableScreens();

function ReportScreen({ navigation }) {
    const [categorySelected, setCategorySelected] = useState(categories[0].value);
    const [customCategory, setCustomCategory] = useState('');
    const [showPicker, setShowPicker] = useState(false);
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState(null);
    const [video, setVideo] = useState(null);

    // Ensure necessary permissions: media library (for pick) and camera (for record)
    const ensurePermissions = async (needCamera = false) => {
        try {
            const media = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (media.status !== 'granted') {
                Alert.alert('Permission required', 'App needs access to your media library. Please enable it in Settings.');
                return false;
            }
            if (needCamera) {
                const cam = await ImagePicker.requestCameraPermissionsAsync();
                if (cam.status !== 'granted') {
                    Alert.alert('Permission required', 'App needs access to your camera. Please enable it in Settings.');
                    return false;
                }
            }
            return true;
        } catch (e) {
            console.warn('permission check failed', e.message);
            return false;
        }
    };
    const [locationLoading, setLocationLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        (async () => {
            setLocationLoading(true);
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setLocation('Permission denied');
                setLocationLoading(false);
                return;
            }
            let loc = await Location.getCurrentPositionAsync({});
            setLocation(`${loc.coords.latitude}, ${loc.coords.longitude}`);
            setLocationLoading(false);
        })();
    }, []);

    const pickImage = async () => {
        const ok = await ensurePermissions(false);
        if (!ok) return;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });
        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const pickVideo = async () => {
        try {
            const ok = await ensurePermissions(false);
            if (!ok) return;
            let result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Videos,
                allowsEditing: true,
                quality: 1,
            });
            if (!result.canceled) {
                setVideo(result.assets[0].uri);
            }
        } catch (e) {
            console.warn('pickVideo failed', e.message);
        }
    };

    const recordVideo = async () => {
        try {
            const ok = await ensurePermissions(true);
            if (!ok) return;
            let result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Videos,
                allowsEditing: true,
                quality: 1,
            });
            if (!result.canceled) {
                setVideo(result.assets[0].uri);
            }
        } catch (e) {
            console.warn('recordVideo failed', e.message);
        }
    };

    const buildReport = () => {
        const chosenCategory = categorySelected === 'other' ? customCategory.trim() : categorySelected;
        if (!chosenCategory) {
            Alert.alert('Missing category', 'Please choose a category or type a custom one.');
            return null;
        }
        const loc = (location || '').trim();
        if (!loc || loc.toLowerCase() === 'permission denied') {
            Alert.alert('Missing location', 'Please allow location permission or type your location/coordinates.');
            return null;
        }

        return {
            id: Date.now().toString(),
            category: chosenCategory,
            description: description.trim(),
            location: loc,
            timestamp: new Date().toLocaleString(),
            image,
            video,
            synced: false,
        };
    };

    const submit = async (shouldSync = false) => {
        if (submitting) return;
        if (locationLoading) {
            Alert.alert('Please wait', 'Still detecting your location…');
            return;
        }
        const report = buildReport();
        if (!report) return;

        setSubmitting(true);
        try {
            await saveReport(report);
            if (shouldSync) {
                const updated = await syncReport(report.id);
                Alert.alert('Submitted', `Saved locally and synced (id: ${updated.remoteId || 'ok'}).`);
            } else {
                Alert.alert('Submitted', 'Report saved locally.');
            }
            setCustomCategory('');
            setDescription('');
            setImage(null);
            setVideo(null);
        } catch (e) {
            Alert.alert('Submit failed', e.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.cardForm}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <Text style={[styles.title, { marginBottom: 0 }]}>Report Road Hazard</Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('History')}
                        activeOpacity={0.8}
                        style={{ paddingVertical: 6, paddingHorizontal: 10, borderWidth: 1, borderColor: '#007AFF', borderRadius: 999 }}
                    >
                        <Text style={{ color: '#007AFF', fontWeight: '700' }}>History</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.fieldLabel}>Category</Text>
                {Platform.OS === 'web' ? (
                    <View style={styles.pickerWrap}>
                        <TextInput
                            style={[styles.input, { paddingVertical: 12 }]}
                            value={categories.find((c) => c.value === categorySelected)?.label || (categorySelected === 'other' ? 'Other' : '')}
                            onChangeText={(txt) => {
                                setCustomCategory(txt);
                                setCategorySelected('other');
                            }}
                            placeholder="Type or edit category"
                        />
                    </View>
                ) : Platform.OS === 'ios' ? (
                    <>
                        <TouchableOpacity
                            style={[styles.pickerWrap, { padding: 12, backgroundColor: '#fff' }]}
                            onPress={() => setShowPicker(true)}
                            activeOpacity={0.7}
                        >
                            <Text style={{ fontSize: 16, color: '#000' }}>
                                {categories.find((c) => c.value === categorySelected)?.label ||
                                    (categorySelected === 'other' ? (customCategory || 'Other') : 'Select Category')}
                            </Text>
                        </TouchableOpacity>

                        {showPicker && (
                            <View style={styles.modalOverlay}>
                                <Pressable
                                    style={{ flex: 1 }}
                                    onPress={() => setShowPicker(false)}
                                />
                                <View style={styles.modalContent}>
                                    <View style={styles.modalBar}>
                                        <Pressable onPress={() => setShowPicker(false)}>
                                            <Text style={{ color: '#007AFF', fontSize: 17, fontWeight: '600' }}>
                                                Done
                                            </Text>
                                        </Pressable>
                                    </View>
                                    <Picker
                                        selectedValue={categorySelected}
                                        onValueChange={(v) => {
                                            setCategorySelected(v);
                                        }}
                                        style={styles.picker}
                                        itemStyle={{
                                            height: 120,
                                            fontSize: 20,
                                            color: '#000'
                                        }}
                                    >
                                        {categories.map((c) => (
                                            <Picker.Item
                                                key={c.value}
                                                label={c.label}
                                                value={c.value}
                                                color="#000"
                                            />
                                        ))}
                                        <Picker.Item label="Other" value="other" color="#000" />
                                    </Picker>
                                </View>
                            </View>
                        )}
                    </>
                ) : (
                    <View style={styles.pickerWrap}>
                        <Picker
                            selectedValue={categorySelected}
                            onValueChange={(v) => setCategorySelected(v)}
                            style={styles.picker}
                        >
                            {categories.map((c) => (
                                <Picker.Item key={c.value} label={c.label} value={c.value} />
                            ))}
                            <Picker.Item label="Other" value="other" />
                        </Picker>
                    </View>
                )}
                {categorySelected === 'other' && (
                    <TextInput
                        style={styles.input}
                        placeholder="Type custom category"
                        value={customCategory}
                        onChangeText={setCustomCategory}
                    />
                )}

                <Text style={styles.fieldLabel}>Location (auto GPS or type)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter location or coordinates"
                    value={location}
                    onChangeText={setLocation}
                    editable={!locationLoading}
                />
                {locationLoading && <Text style={styles.smallText}>Detecting location...</Text>}

                <Text style={styles.fieldLabel}>Description (optional)</Text>
                <TextInput
                    style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
                    placeholder="Add short details (e.g., size, lane, direction)"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                />

                <Text style={styles.fieldLabel}>Photo</Text>
                <TouchableOpacity style={styles.uploadBtn} onPress={pickImage} activeOpacity={0.8}>
                    <Text style={styles.uploadBtnText}>Upload Photo</Text>
                </TouchableOpacity>
                {image && <Image source={{ uri: image }} style={styles.previewImage} />}

                <Text style={[styles.fieldLabel, { marginTop: 12 }]}>Video</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                    <TouchableOpacity style={styles.uploadBtn} onPress={pickVideo} activeOpacity={0.8}>
                        <Text style={styles.uploadBtnText}>Pick Video</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: '#444' }]} onPress={recordVideo} activeOpacity={0.8}>
                        <Text style={styles.uploadBtnText}>Record Video</Text>
                    </TouchableOpacity>
                </View>
                {video && (
                    <View style={{ width: '100%', height: 180, marginBottom: 8 }}>
                        <Video source={{ uri: video }} style={{ width: '100%', height: '100%' }} useNativeControls resizeMode="cover" />
                    </View>
                )}

                <Text style={styles.fieldLabel}>Timestamp</Text>
                <Text style={styles.smallText}>Set automatically when you submit</Text>

                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.primaryBtn} onPress={() => submit(false)} activeOpacity={0.9} disabled={submitting}>
                        <Text style={styles.primaryBtnText}>{submitting ? 'Submitting…' : 'Submit'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.ghostBtn}
                        onPress={() => submit(true)}
                        activeOpacity={0.9}
                        disabled={submitting}
                    >
                        <Text style={styles.ghostBtnText}>{submitting ? 'Please wait…' : 'Submit & Sync'}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

function HistoryScreen() {
    const [reports, setReports] = useState([]);
    const [modalImage, setModalImage] = useState(null);
    const [modalVideo, setModalVideo] = useState(null);
    const isFocused = useIsFocused();

    const csvEscape = (value) => {
        if (value == null) return '';
        const str = String(value);
        const needsQuotes = /[",\n]/.test(str);
        const escaped = str.replace(/"/g, '""');
        return needsQuotes ? `"${escaped}"` : escaped;
    };

    useEffect(() => {
        const load = async () => {
            try {
                const arr = await getReports();
                setReports(arr);
            } catch (e) { }
        };
        if (isFocused) load();
    }, [isFocused]);

    const exportCSV = async () => {
        if (!reports || reports.length === 0) {
            alert('No reports to export');
            return;
        }
        const header = ['id', 'category', 'description', 'location', 'timestamp', 'votes', 'synced', 'remoteId', 'image', 'video'];
        const rows = reports.map(r => ([
            csvEscape(r.id),
            csvEscape(r.category),
            csvEscape(r.description || ''),
            csvEscape(r.location),
            csvEscape(r.timestamp),
            csvEscape(r.votes || 0),
            csvEscape(!!r.synced),
            csvEscape(r.remoteId || ''),
            csvEscape(r.image || ''),
            csvEscape(r.video || ''),
        ]));
        const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
        try {
            await Clipboard.setStringAsync(csv);
            alert('CSV copied to clipboard');
        } catch (e) {
            alert('Export failed: ' + e.message);
        }
    };

    const clearStorage = async () => {
        Alert.alert('Clear local reports?', 'This will delete all reports saved on this device.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Clear',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await AsyncStorage.removeItem('reports');
                        setReports([]);
                        alert('Local reports cleared');
                    } catch (e) {
                        alert('Clear failed: ' + e.message);
                    }
                }
            },
        ]);
    };

    return (
        <View style={styles.container}>
            <Text style={[styles.title, { marginTop: 12 }]}>Report History</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                <Button title="Export CSV" onPress={exportCSV} />
                <Button title="Sync All" onPress={async () => {
                    try {
                        let progress = 0;
                        const updated = await syncAllReports((done, total, item) => {
                            progress = done;
                        });
                        setReports(updated);
                        alert('Sync complete. ' + progress + ' processed.');
                    } catch (e) {
                        alert('Sync all failed: ' + e.message);
                    }
                }} />
                <Button title="Clear Local" color="#d33" onPress={clearStorage} />
            </View>
            {reports.length === 0 ? (
                <Text>No reports yet.</Text>
            ) : (
                <>
                    <FlatList
                        data={reports}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <View style={styles.reportItem}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={{ fontWeight: 'bold' }}>{item.category}</Text>
                                    {item.synced ? <Text style={styles.syncedBadge}>Synced</Text> : <Text style={styles.unsyncedBadge}>Local</Text>}
                                </View>
                                <Text>{item.location}</Text>
                                {item.description ? <Text>{item.description}</Text> : null}
                                <Text>{item.timestamp}  •  Votes: {item.votes || 0}</Text>
                                {item.image ? (
                                    <Pressable onPress={() => setModalImage(item.image)}>
                                        <Image source={{ uri: item.image }} style={styles.thumbnail} />
                                    </Pressable>
                                ) : null}
                                {item.video ? (
                                    <Pressable onPress={() => setModalVideo(item.video)}>
                                        <View style={{ width: 120, height: 90, marginTop: 8 }}>
                                            <Video source={{ uri: item.video }} style={{ width: '100%', height: '100%' }} useNativeControls resizeMode="cover" isMuted />
                                        </View>
                                    </Pressable>
                                ) : null}
                                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                                    {!item.synced && (
                                        <Button title="Sync" onPress={async () => {
                                            try {
                                                const updated = await syncReport(item.id);
                                                const arr = await getReports();
                                                setReports(arr);
                                                alert('Report synced: ' + (updated.remoteId || 'ok'));
                                            } catch (e) {
                                                alert('Sync failed: ' + e.message);
                                            }
                                        }} />
                                    )}
                                    <Button title="Delete" color="#d33" onPress={() => {
                                        Alert.alert('Delete this report?', 'This will remove it from local storage.', [
                                            { text: 'Cancel', style: 'cancel' },
                                            {
                                                text: 'Delete',
                                                style: 'destructive',
                                                onPress: async () => {
                                                    try {
                                                        const arr = await deleteReport(item.id);
                                                        setReports(arr);
                                                    } catch (e) {
                                                        alert('Delete failed: ' + e.message);
                                                    }
                                                }
                                            }
                                        ]);
                                    }} />
                                </View>
                            </View>
                        )}
                    />

                    {modalImage && (
                        <View style={styles.overlay} pointerEvents="auto">
                            <Image source={{ uri: modalImage }} style={styles.fullImage} />
                            <Button title="Close" onPress={() => setModalImage(null)} />
                        </View>
                    )}
                    {modalVideo && (
                        <View style={styles.overlay} pointerEvents="auto">
                            <Video source={{ uri: modalVideo }} style={styles.fullVideo} useNativeControls resizeMode="contain" />
                            <Button title="Close" onPress={() => setModalVideo(null)} />
                        </View>
                    )}
                </>
            )}
        </View>
    );
}

function ProfileScreen() {
    const user = auth.currentUser;
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Profile</Text>
            {user ? (
                <>
                    <Text style={styles.smallText}>{user.displayName || 'Google user'}</Text>
                    {user.email ? <Text style={styles.smallText}>{user.email}</Text> : null}
                    <View style={{ height: 12 }} />
                    <Button title="Sign out" onPress={() => signOut()} />
                </>
            ) : (
                <Text style={styles.smallText}>Not signed in.</Text>
            )}
            <View style={{ height: 16 }} />
            <Text style={{ fontWeight: '700', marginBottom: 6 }}>About</Text>
            <Text style={styles.smallText}>RoadHazardApp helps users report road hazards with GPS and media, then sync to Firebase.</Text>
        </View>
    );
}

export default function App() {
    const [authReady, setAuthReady] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const unsub = onAuthStateChanged((u) => {
            setUser(u || null);
            setAuthReady(true);
        });
        return unsub;
    }, []);

    if (!authReady) {
        return (
            <View style={styles.container}>
                <Text style={styles.smallText}>Loading…</Text>
            </View>
        );
    }

    if (!user) {
        return <LoginScreen />;
    }

    return (
        <NavigationContainer>
            <Tab.Navigator
                detachInactiveScreens={false}
                screenOptions={({ route }) => ({
                    headerShown: false,
                    tabBarIcon: ({ focused, color, size }) => {
                        const mapping = {
                            Home: 'home-outline',
                            Reports: 'document-text-outline',
                            Map: 'map-outline',
                            Profile: 'person-outline',
                        };
                        const name = mapping[route.name] || 'ellipse-outline';
                        return <Ionicons name={name} size={22} color={focused ? '#2b8cff' : '#6b6b6b'} />;
                    },
                    tabBarShowLabel: true,
                })}
            >
                <Tab.Screen name="Home" component={HomeScreen} />
                <Tab.Screen name="Reports" component={ReportScreen} options={{ tabBarLabel: 'Reports' }} />
                <Tab.Screen name="Map" component={MapScreen} />
                <Tab.Screen name="Profile" component={ProfileScreen} />
                <Tab.Screen
                    name="History"
                    component={HistoryScreen}
                    options={{
                        tabBarButton: () => null,
                        tabBarItemStyle: { display: 'none' },
                        href: null,
                    }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        paddingTop: 20,
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    input: {
        width: '100%',
        padding: 10,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        backgroundColor: '#fff',
        zIndex: 10,
        elevation: 10,
    },
    image: {
        width: 200,
        height: 150,
        marginVertical: 10,
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginVertical: 10,
        gap: 8,
    },
    reportItem: {
        width: '100%',
        padding: 10,
        borderBottomWidth: 1,
        borderColor: '#eee',
        marginBottom: 8,
    },
    syncedBadge: {
        backgroundColor: '#0a0',
        color: '#fff',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        overflow: 'hidden'
    },
    unsyncedBadge: {
        backgroundColor: '#ffbf00',
        color: '#000',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        overflow: 'hidden'
    },
    thumbnail: {
        width: 120,
        height: 90,
        marginTop: 8,
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    fullImage: {
        width: '90%',
        height: '70%',
        resizeMode: 'contain',
        marginBottom: 12,
    },
    fullVideo: {
        width: '90%',
        height: '70%',
        marginBottom: 12,
    },
    cardForm: {
        margin: 12,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
        width: '100%'
    },
    fieldLabel: {
        fontSize: 13,
        color: '#444',
        marginTop: 8,
        marginBottom: 6,
        fontWeight: '600'
    },
    smallText: { color: '#666', fontSize: 12 },
    chip: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#f2f3f5',
        borderRadius: 20,
        marginRight: 8,
    },
    chipActive: {
        backgroundColor: '#007AFF'
    },
    chipText: { color: '#333' },
    chipTextActive: { color: '#fff' },
    pickerWrap: { borderWidth: 1, borderColor: '#e6e6e6', borderRadius: 8, overflow: 'hidden', width: '100%', zIndex: 1 },
    picker: {
        height: 216,           // Changed from 44 to 216
        width: '100%',
        backgroundColor: '#fff'
    },

    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',  // Changed from 0.3 to 0.5
        zIndex: 9999
    },

    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingBottom: 20,      // ADD this line
        minHeight: 260          // ADD this line
    },

    modalBar: {
        padding: 12,            // Changed from 8 to 12
        borderBottomWidth: 1,   // Changed from borderTopWidth
        borderColor: '#e0e0e0', // Changed from '#eee'
        alignItems: 'flex-end',
        backgroundColor: '#f8f8f8'  // ADD this line
    },

    uploadBtn: {
        backgroundColor: '#007AFF',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
    uploadBtnText: { color: '#fff', fontWeight: '600' },
    previewImage: { width: '100%', height: 180, borderRadius: 8, marginTop: 8 },
    buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
    primaryBtn: { backgroundColor: '#007AFF', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, flex: 1, marginRight: 8 },
    primaryBtnText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
    ghostBtn: { borderWidth: 1, borderColor: '#007AFF', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, flex: 1 },
    ghostBtnText: { color: '#007AFF', textAlign: 'center', fontWeight: '700' },
});
