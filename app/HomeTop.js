import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Video } from 'expo-av';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getReports } from '../app/reportManager';

const IconTile = ({ label, iconName, onPress }) => {
    return (
        <TouchableOpacity style={styles.tile} activeOpacity={0.8} onPress={onPress}>
            <View style={styles.iconWrapAlt}>
                <Ionicons name={iconName} size={20} color="#fff" />
            </View>
            <Text style={styles.tileLabel}>{label}</Text>
        </TouchableOpacity>
    );
};

export default function HomeTop() {
    const [nearby, setNearby] = useState(null);
    const [loadingNearby, setLoadingNearby] = useState(true);
    const nav = useNavigation();

    useEffect(() => {
        let mounted = true;
        (async () => {
            setLoadingNearby(true);
            try {
                const locPerm = await Location.requestForegroundPermissionsAsync();
                let userCoords = null;
                if (locPerm.status === 'granted') {
                    const pos = await Location.getCurrentPositionAsync({});
                    userCoords = pos.coords;
                }
                const reports = await getReports();
                const enriched = reports.map(r => {
                    let dist = Infinity;
                    if (userCoords && r.location) {
                        const parts = (r.location || '').split(',').map(s => parseFloat(s.trim()));
                        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                            dist = haversineDistance(userCoords.latitude, userCoords.longitude, parts[0], parts[1]);
                        }
                    }
                    return { ...r, _distance: dist };
                }).filter(r => r._distance !== Infinity);
                enriched.sort((a, b) => a._distance - b._distance);
                if (mounted) setNearby(enriched.slice(0, 3));
            } catch (e) {
                console.warn('Nearby load failed', e.message);
                if (mounted) setNearby([]);
            }
            if (mounted) setLoadingNearby(false);
        })();
        return () => { mounted = false; };
    }, []);

    const openReports = () => nav.navigate('History');

    function haversineDistance(lat1, lon1, lat2, lon2) {
        function toRad(x) { return x * Math.PI / 180; }
        const R = 6371e3; // meters
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    const renderCard = ({ item }) => {
        const dist = item._distance != null && isFinite(item._distance) ? (item._distance < 1000 ? `${Math.round(item._distance)} m` : `${(item._distance / 1000).toFixed(1)} km`) : '—';
        const media = item.video ? 'video' : (item.image ? 'image' : 'none');
        return (
            <TouchableOpacity style={styles.hazardCard} activeOpacity={0.9} onPress={() => nav.navigate('History')}>
                <View style={styles.thumbWrap}>
                    {media === 'video' ? (
                        <View>
                            <Video source={{ uri: item.video }} style={styles.hazardThumb} useNativeControls={false} shouldPlay={false} isMuted resizeMode="cover" />
                            <View style={styles.playOverlay}><Text style={styles.playIcon}>▶</Text></View>
                        </View>
                    ) : media === 'image' ? (
                        <Image source={{ uri: item.image }} style={styles.hazardThumb} />
                    ) : (
                        <View style={[styles.hazardThumb, { backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' }]}>
                            <Text style={{ color: '#666' }}>No media</Text>
                        </View>
                    )}
                </View>
                <View style={{ padding: 8, flex: 1 }}>
                    <Text style={{ fontWeight: '700' }}>{item.category}</Text>
                    <Text style={{ color: '#666', fontSize: 12, marginTop: 6 }}>{dist} • {item.timestamp}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.bannerWrap}>
                <Text style={styles.bannerDecor}>HAZARDS</Text>
                <Text style={styles.bannerTitle}>Report road hazards near you</Text>
                <View style={styles.card}>
                    <View style={styles.row}>
                        <IconTile label="Report" iconName="warning-outline" onPress={() => nav.navigate('Reports')} />
                        <IconTile label="History" iconName="time-outline" onPress={() => nav.navigate('History')} />
                    </View>
                    <View style={[styles.row, { marginBottom: 0 }]}>
                        <IconTile label="Map" iconName="map-outline" onPress={() => nav.navigate('Map')} />
                        <IconTile label="Stats" iconName="analytics-outline" onPress={() => nav.navigate('History')} />
                    </View>
                </View>
            </View>
            <View style={styles.nearbySection}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Text style={{ fontWeight: '700' }}>Nearby Hazards</Text>
                    <TouchableOpacity onPress={openReports}><Text style={{ color: '#2b8cff' }}>See all</Text></TouchableOpacity>
                </View>
                {loadingNearby ? (
                    <ActivityIndicator />
                ) : (
                    <FlatList data={nearby || []} keyExtractor={i => i.id} renderItem={renderCard} showsVerticalScrollIndicator={false} ItemSeparatorComponent={() => <View style={{ height: 12 }} />} />
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginTop: 12,
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    bannerWrap: {
        marginHorizontal: 0,
        marginTop: 0,
        paddingTop: Platform.OS === 'ios' ? 64 : 20,
        paddingBottom: 18,
        paddingHorizontal: 12,
        borderRadius: 0,
        backgroundColor: '#3B82F6',
        overflow: 'hidden',
    },
    bannerDecor: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 24 : 12,
        left: 12,
        right: 12,
        textAlign: 'center',
        color: '#ffffff',
        opacity: 0.08,
        fontSize: 64,
        fontWeight: '900',
        includeFontPadding: false,
    },
    bannerTitle: {
        textAlign: 'center',
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    tile: { alignItems: 'center', flex: 1 },
    iconWrapAlt: { backgroundColor: '#2b8cff', width: 46, height: 46, borderRadius: 12, marginBottom: 8, justifyContent: 'center', alignItems: 'center' },
    iconAlt: { color: '#fff', fontSize: 18, fontWeight: '800' },
    tileLabel: { fontSize: 12, marginTop: 4, textAlign: 'center' },
    nearbySection: { marginHorizontal: 16, marginTop: 12 },
    hazardCard: { width: '100%', backgroundColor: '#fff', borderRadius: 10, overflow: 'hidden', flexDirection: 'column', alignItems: 'stretch', paddingBottom: 8 },
    thumbWrap: { width: '100%', height: 180 },
    hazardThumb: { width: '100%', height: 180 },
    playOverlay: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.15)' },
    playIcon: { color: '#fff', fontSize: 38, textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
});
