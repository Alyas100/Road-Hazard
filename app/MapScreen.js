import { useEffect, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { getReports, upvoteReport } from './reportManager';

export default function MapScreen() {
    const [reports, setReports] = useState([]);
    const [region, setRegion] = useState(null);
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        (async () => {
            const arr = await getReports();
            setReports(arr);
            if (arr.length > 0) {
                // try to center map on first report
                const first = arr[0];
                if (first.location) {
                    const parts = first.location.split(',').map(s => parseFloat(s.trim()));
                    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                        setRegion({ latitude: parts[0], longitude: parts[1], latitudeDelta: 0.05, longitudeDelta: 0.05 });
                    }
                }
            }
        })();
    }, []);

    const renderMarkers = () => {
        return reports
            .map((r) => {
                if (!r.location) return null;
                const parts = r.location.split(',').map(s => parseFloat(s.trim()));
                if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) return null;
                const votes = r.votes || 0;
                // pin color by votes: 0 gray, 1-2 orange, 3+ red
                const pinColor = votes >= 3 ? 'red' : votes >= 1 ? 'orange' : 'gray';
                return (
                    <Marker
                        key={r.id}
                        coordinate={{ latitude: parts[0], longitude: parts[1] }}
                        onPress={() => setSelected(r)}
                        title={r.category}
                        description={`Votes: ${votes}`}
                        pinColor={pinColor}
                    />
                );
            })
            .filter(Boolean);
    };

    return (
        <View style={styles.container}>
            {region ? (
                <MapView style={styles.map} initialRegion={region}>
                    {renderMarkers()}
                </MapView>
            ) : (
                <MapView style={styles.map} showsUserLocation={true} />
            )}

            {selected && (
                <View style={styles.card}>
                    <Text style={{ fontWeight: 'bold' }}>{selected.category}</Text>
                    <Text>{selected.location}</Text>
                    <Text>{selected.timestamp}</Text>
                    <Text>Votes: {selected.votes || 0}</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                        <Button title="Upvote" onPress={async () => {
                            try {
                                const updated = await upvoteReport(selected.id);
                                setSelected(updated);
                                const arr = await getReports();
                                setReports(arr);
                            } catch (e) {
                                alert('Upvote failed: ' + e.message);
                            }
                        }} />
                        <Button title="Close" onPress={() => setSelected(null)} />
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },
    card: {
        position: 'absolute',
        bottom: 16,
        left: 16,
        right: 16,
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 6,
    },
});
