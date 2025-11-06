import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
    const router = useRouter();

    useEffect(() => {
        // Wait for the layout to mount, then navigate to login
        const timer = setTimeout(() => {
            router.push("/dashboard");
        }, 100); // small delay helps avoid "before mounting" errors

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <View
            style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            <ActivityIndicator size="large" color="#4285F4" />
        </View>
    );
}
