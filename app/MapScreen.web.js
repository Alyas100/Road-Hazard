import { StyleSheet, Text, View } from 'react-native';

export default function MapScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Map</Text>
            <Text style={styles.subtitle}>Map view isn’t available on web in this build.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 8,
    },
    subtitle: {
        color: '#555',
        textAlign: 'center',
        lineHeight: 20,
    },
});
