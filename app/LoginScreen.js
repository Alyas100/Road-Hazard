import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { signInWithEmailPassword, signUpWithEmailPassword } from './firebaseService';

export default function LoginScreen() {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [mode, setMode] = useState('signIn'); // signIn | signUp
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const canSubmit = useMemo(() => {
        const e = email.trim();
        if (!e || !e.includes('@')) return false;
        if (!password || password.length < 6) return false;
        return true;
    }, [email, password]);

    const submit = async () => {
        if (busy) return;
        setBusy(true);
        setError(null);
        try {
            const normalizedEmail = email.trim();
            if (mode === 'signUp') {
                await signUpWithEmailPassword({ email: normalizedEmail, password });
            } else {
                await signInWithEmailPassword({ email: normalizedEmail, password });
            }
        } catch (e) {
            let message = e?.message || 'Login failed';
            try {
                const trimmed = String(message).trim();
                if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
                    const parsed = JSON.parse(trimmed);
                    message = parsed?.error?.message || message;
                }
            } catch {
                // ignore
            }
            setError(message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.title}>Sign in</Text>
                <Text style={styles.subtitle}>
                    {mode === 'signUp' ? 'Create an account with email + password.' : 'Sign in with your email + password.'}
                </Text>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                    style={styles.input}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    placeholder="you@example.com"
                    value={email}
                    onChangeText={setEmail}
                />

                <Text style={styles.fieldLabel}>Password</Text>
                <TextInput
                    style={styles.input}
                    secureTextEntry
                    placeholder="Min 6 characters"
                    value={password}
                    onChangeText={setPassword}
                />

                <TouchableOpacity
                    style={[styles.btn, (!canSubmit || busy) && styles.btnDisabled]}
                    activeOpacity={0.9}
                    disabled={!canSubmit || busy}
                    onPress={submit}
                >
                    {busy ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.btnText}>{mode === 'signUp' ? 'Create account' : 'Sign in'}</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.linkBtn}
                    onPress={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
                    disabled={busy}
                >
                    <Text style={styles.linkText}>
                        {mode === 'signIn' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.hint}>Make sure Email/Password is enabled in Firebase Auth.</Text>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        width: '100%',
        maxWidth: 420,
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 12,
        padding: 18,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        marginBottom: 6,
    },
    subtitle: {
        color: '#555',
        marginBottom: 16,
    },
    fieldLabel: {
        fontWeight: '700',
        marginBottom: 6,
        marginTop: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#e5e5e5',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        backgroundColor: '#fff',
        marginBottom: 8,
    },
    btn: {
        backgroundColor: '#007AFF',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
        alignItems: 'center',
    },
    btnDisabled: {
        opacity: 0.5,
    },
    btnText: {
        color: '#fff',
        fontWeight: '800',
    },
    errorText: {
        color: '#b00020',
        marginBottom: 12,
    },
    hint: {
        marginTop: 12,
        color: '#777',
        fontSize: 12,
    },
    linkBtn: {
        paddingVertical: 10,
        alignItems: 'center',
    },
    linkText: {
        color: '#007AFF',
        fontWeight: '700',
    },
});
