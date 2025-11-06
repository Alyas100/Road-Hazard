// app/login.js
import { makeRedirectUri } from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google'; // ← This will work!
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

WebBrowser.maybeCompleteAuthSession();

console.log("THE URI BEING CREATED:", makeRedirectUri({ useProxy: true }));


export default function LoginScreen() {

    const [request, response, promptAsync] = Google.useAuthRequest({
        expoClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB,
        iosClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS,
        scopes: ['openid', 'profile', 'email'],
        redirectUri: makeRedirectUri({ useProxy: true }),

    });



    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (response?.type === 'success') {
            setLoading(true);
            // Login successful!
            console.log('Login success!', response);

            // Navigate to dashboard after short delay
            setTimeout(() => {
                setLoading(false);
                router.replace('/dashboard');
            }, 1000);
        }

        if (response?.type === 'error') {
            console.log('Login error:', response.error);
            alert('Login failed: ' + response.error);
        }
    }, [response]);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>🛡️ GameGuard</Text>
                <Text style={styles.subtitle}>Protecting Young Gamers</Text>
            </View>

            {/* Login Card */}
            <View style={styles.loginCard}>
                <Text style={styles.welcomeTitle}>Welcome Back</Text>
                <Text style={styles.welcomeSubtitle}>
                    Sign in to monitor your child's gaming activity
                </Text>

                {/* Google Login Button */}
                <TouchableOpacity
                    style={[
                        styles.googleButton,
                        (!request || loading) && styles.buttonDisabled
                    ]}
                    onPress={() => promptAsync()}
                    disabled={!request || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <>
                            <Text style={styles.googleIcon}>G</Text>
                            <Text style={styles.googleButtonText}>
                                Continue with Google
                            </Text>
                        </>
                    )}
                </TouchableOpacity>

                <Text style={styles.note}>
                    Secure login • No password needed
                </Text>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    By continuing, you agree to our Terms and Privacy Policy
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 20,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 60,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
    },
    loginCard: {
        backgroundColor: '#FFFFFF',
        padding: 24,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    welcomeTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
        textAlign: 'center',
        marginBottom: 8,
    },
    welcomeSubtitle: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 20,
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4285F4',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    googleIcon: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginRight: 12,
    },
    googleButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    note: {
        fontSize: 12,
        color: '#6B7280',
        textAlign: 'center',
    },
    footer: {
        marginTop: 40,
    },
    footerText: {
        fontSize: 12,
        color: '#9CA3AF',
        textAlign: 'center',
        lineHeight: 16,
    },
});


