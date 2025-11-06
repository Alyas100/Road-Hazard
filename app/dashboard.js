import { router } from "expo-router";
import { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

import { fetchGames } from "../lib/api/report/games_autocomplete";



// Mock data (replace with API calls later)
const mockData = {
    stats: {
        gamesMonitored: 12,
        reportsSubmitted: 47,
        highRiskGames: 5
    },
    trendingAlerts: [
        { id: 1, game: 'Roblox', change: '+45%', category: 'Scam Reports', severity: 'high' },
        { id: 2, game: 'Free Fire', change: '+23%', category: 'Profanity', severity: 'medium' },
        { id: 3, game: 'Minecraft', change: '-12%', category: 'Issues', severity: 'low' }
    ],
    recentReports: [
        {
            id: 1,
            game: 'Roblox',
            date: '2 days ago',
            description: 'Player asking for personal info in private messages',
            risks: { predatory: 92, violence: 5, sexual: 15 }
        },
        {
            id: 2,
            game: 'PUBG Mobile',
            date: '3 days ago',
            description: 'Excessive toxic behavior in voice chat with racial slurs',
            risks: { profanity: 90, violence: 85, predatory: 10 }
        }
    ]
};

export default function ParentDashboard() {
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // --- ADDED ---
    // This useEffect hook debounces the search. It waits 300ms after
    // the user stops typing before calling the API.
    useEffect(() => {
        // Set up a timer
        const timerId = setTimeout(() => {
            // Only fetch if query is not empty
            if (searchQuery.trim().length > 0) {
                loadSuggestions();
            } else {
                setSuggestions([]); // Clear suggestions if search is empty
            }
        }, 300); // 300ms delay

        // This is the cleanup function
        return () => {
            clearTimeout(timerId); // Clear the timer if the user types again
        };
    }, [searchQuery]); // This effect re-runs every time searchQuery changes

    // --- ADDED ---
    // Function to call your API
    const loadSuggestions = async () => {
        setIsLoading(true);
        try {
            const data = await fetchGames(searchQuery);
            setSuggestions(data);
        } catch (err) {
            console.error("Failed to fetch suggestions:", err);
            setSuggestions([]); // Clear on error
        }
        setIsLoading(false);
    };

    // this is search button on the search bar
    const handleSearchSubmit = () => {
        if (searchQuery.trim().length > 0) {
            console.log("Navigating via search button:", searchQuery);

            // --- THIS IS THE CHANGE ---
            // Navigate to the file 'app/GameDetailsScreen.js' and
            // pass the game name as a parameter.
            router.push({
                pathname: "/GameDetailScreen",
                params: { gameName: searchQuery.trim() }
            });
            // --- END CHANGE ---

            setSearchQuery('');
            setSuggestions([]);
        }
    };

    // --- ADDED ---
    // Function to handle when a user taps a suggestion
    const handleSuggestionPress = (game) => {
        console.log("Navigating to game:", game.name);


        router.push({
            pathname: "/GameDetailScreen",
            params: { gameName: game.name }
        });
        // Clear the search query and suggestions list
        setSearchQuery('');
        setSuggestions([]);
    };


    const getRiskColor = (score) => {
        if (score >= 70) return '#EF4444'; // Red
        if (score >= 40) return '#F59E0B'; // Orange
        return '#10B981'; // Green
    };

    const getSeverityColor = (severity) => {
        if (severity === 'high') return '#EF4444';
        if (severity === 'medium') return '#F59E0B';
        return '#10B981';
    };

    const getTopRisk = (risks) => {
        const entries = Object.entries(risks);
        const sorted = entries.sort((a, b) => b[1] - a[1]);
        return { category: sorted[0][0], score: sorted[0][1] };
    };

    const getSeverityBgColor = (severity) => {
        if (severity === 'high') return '#FEE2E2';
        if (severity === 'medium') return '#FEF3C7';
        return '#DEF7EC';
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello,</Text>
                    <Text style={styles.userName}>Parent 👋</Text>
                </View>
                <View style={styles.profileIcon}>
                    <Text style={styles.profileText}>P</Text>
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchWrapper}>
                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search games..."
                        placeholderTextColor="#9CA3AF"
                        value={searchQuery}
                        onChangeText={setSearchQuery} // This triggers the useEffect
                        onSubmitEditing={handleSearchSubmit} />

                    {/* --- ADDED: Loading spinner --- */}
                    {isLoading && (
                        <ActivityIndicator size="small" color="#6B7280" style={{ marginLeft: 8 }} />
                    )}
                    {/* --- END ADDED --- */}
                    {/* --- ADDED: The Search Button --- */}
                    <TouchableOpacity
                        style={styles.searchButton}
                        onPress={handleSearchSubmit}
                    >
                        <Text style={styles.searchButtonText}>Search</Text>
                    </TouchableOpacity>
                </View>

                {/* --- ADDED: Suggestions FlatList --- */}
                {/* This list is positioned absolutely to overlay content */}
                {suggestions.length > 0 && (
                    <FlatList
                        data={suggestions}
                        keyExtractor={(item) => item.id.toString()}
                        style={styles.suggestionsList}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.suggestionItem}
                                onPress={() => handleSuggestionPress(item)}
                            >
                                <Text style={styles.suggestionIcon}>🎮</Text>
                                <Text style={styles.suggestionText}>{item.name}</Text>
                            </TouchableOpacity>
                        )}
                        // This prop is CRITICAL. It allows tapping a suggestion
                        // to work before the 'onBlur' event hides the list.
                        keyboardShouldPersistTaps="handled"
                    />
                )}
            </View>

            {/* Quick Stats */}
            <View style={styles.statsContainer}>
                <View style={[styles.statCard, styles.bgBlue]}>
                    <Text style={styles.statNumber}>{mockData.stats.gamesMonitored}</Text>
                    <Text style={styles.statLabel}>Games Monitored</Text>
                </View>
                <View style={[styles.statCard, styles.bgPurple]}>
                    <Text style={styles.statNumber}>{mockData.stats.reportsSubmitted}</Text>
                    <Text style={styles.statLabel}>Reports Submitted</Text>
                </View>
                <View style={[styles.statCard, styles.bgRed]}>
                    <Text style={styles.statNumber}>{mockData.stats.highRiskGames}</Text>
                    <Text style={styles.statLabel}>High Risk Games</Text>
                </View>
            </View>

            {/* Trending Alerts */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>🚨 Trending Alerts</Text>
                    <TouchableOpacity>
                        <Text style={styles.seeAll}>See All</Text>
                    </TouchableOpacity>
                </View>

                {mockData.trendingAlerts.map((alert) => (
                    <View key={alert.id} style={styles.alertCard}>
                        <View style={styles.alertLeft}>
                            <View
                                style={[
                                    styles.alertIndicator,
                                    { backgroundColor: getSeverityColor(alert.severity) }
                                ]}
                            />
                            <View style={styles.alertContent}>
                                <Text style={styles.alertGame}>{alert.game}</Text>
                                <Text style={styles.alertCategory}>{alert.category}</Text>
                            </View>
                        </View>
                        <View
                            style={[
                                styles.alertBadge,
                                { backgroundColor: getSeverityBgColor(alert.severity) }
                            ]}
                        >
                            <Text
                                style={[
                                    styles.alertChange,
                                    { color: getSeverityColor(alert.severity) }
                                ]}
                            >
                                {alert.change}
                            </Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* Recent Reports */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>📋 Recent Reports</Text>
                    <TouchableOpacity>
                        <Text style={styles.seeAll}>View All</Text>
                    </TouchableOpacity>
                </View>

                {mockData.recentReports.map((report) => {
                    const topRisk = getTopRisk(report.risks);
                    return (
                        <TouchableOpacity key={report.id} style={styles.reportCard}>
                            <View style={styles.reportHeader}>
                                <View>
                                    <Text style={styles.reportGame}>{report.game}</Text>
                                    <Text style={styles.reportDate}>{report.date}</Text>
                                </View>
                                <View
                                    style={[
                                        styles.riskBadge,
                                        { backgroundColor: getRiskColor(topRisk.score) }
                                    ]}
                                >
                                    <Text style={styles.riskBadgeText}>
                                        {topRisk.score}% {topRisk.category}
                                    </Text>
                                </View>
                            </View>

                            <Text style={styles.reportDescription} numberOfLines={2}>
                                {report.description}
                            </Text>

                            {/* Risk Indicators */}
                            <View style={styles.riskIndicators}>
                                {Object.entries(report.risks).map(([category, score]) => (
                                    <View key={category} style={styles.riskItem}>
                                        <Text style={styles.riskCategory}>
                                            {category.charAt(0).toUpperCase() + category.slice(1)}
                                        </Text>
                                        <View style={styles.riskBarContainer}>
                                            <View
                                                style={[
                                                    styles.riskBarFill,
                                                    {
                                                        width: `${score}%`,
                                                        backgroundColor: getRiskColor(score)
                                                    }
                                                ]}
                                            />
                                        </View>
                                        <Text
                                            style={[
                                                styles.riskScore,
                                                { color: getRiskColor(score) }
                                            ]}
                                        >
                                            {score}%
                                        </Text>
                                    </View>
                                ))}
                            </View>

                            <TouchableOpacity style={styles.viewDetailsBtn}>
                                <Text style={styles.viewDetailsBtnText}>View Full Report →</Text>
                            </TouchableOpacity>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Quick Actions */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>

                <View style={styles.quickActions}>
                    <TouchableOpacity style={[styles.actionBtn, styles.bgBlue]}>
                        <Text style={styles.actionIcon}>🔍</Text>
                        <Text style={styles.actionText}>Search Games</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.actionBtn, styles.bgPurple]}
                        onPress={() => router.push("/report")}
                    >
                        <Text style={styles.actionIcon}>📝</Text>
                        <Text style={styles.actionText}>Submit Report</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.actionBtn, styles.bgGreen]}
                        onPress={() => router.push("/compare_games")}
                    >
                        <Text style={styles.actionIcon}>⚖️</Text>
                        <Text style={styles.actionText}>Compare Games</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.actionBtn, styles.bgOrange]}
                        onPress={() => router.push("/view_analytics")}
                    >
                        <Text style={styles.actionIcon}>📊</Text>
                        <Text style={styles.actionText}>View Analytics</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Islamic Filter Banner */}
            <TouchableOpacity style={styles.islamicBanner}>
                <Text style={styles.islamicIcon}>🕌</Text>
                <View style={styles.islamicContent}>
                    <Text style={styles.islamicTitle}>Islamic Content Filter</Text>
                    <Text style={styles.islamicSubtitle}>
                        View only Shariah-compliant games
                    </Text>
                </View>
                <Text style={styles.islamicArrow}>→</Text>
            </TouchableOpacity>

            {/* Bottom Spacing */}
            <View style={{ height: 30 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
        paddingTop: 50,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    greeting: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
        marginTop: 4,
    },
    profileIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    searchWrapper: {
        position: 'relative',
        marginHorizontal: 20,
        marginBottom: 24,
        zIndex: 10, // Ensures suggestions appear on top of other content
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    searchIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#111827',
    },
    searchButton: {
        backgroundColor: '#3B82F6', // Blue color
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginLeft: 8, // Space between input and button
    },
    searchButtonText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 14,
    },
    suggestionsList: {
        position: 'absolute',
        top: '100%', // Positioned right below the search bar
        left: 0,
        right: 0,
        marginTop: 4, // Small gap
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        maxHeight: 240, // Limit height
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    suggestionIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    suggestionText: {
        fontSize: 15,
        color: '#111827',
        fontWeight: '500',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginHorizontal: 4,
    },
    statNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#FFFFFF',
        opacity: 0.9,
        textAlign: 'center',
    },
    section: {
        marginBottom: 24,
        paddingHorizontal: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    seeAll: {
        fontSize: 14,
        color: '#3B82F6',
        fontWeight: '600',
    },
    alertCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    alertLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    alertIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 12,
    },
    alertContent: {
        flex: 1,
    },
    alertGame: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    alertCategory: {
        fontSize: 14,
        color: '#6B7280',
    },
    alertBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    alertChange: {
        fontSize: 14,
        fontWeight: '700',
    },
    reportCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    reportHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    reportGame: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    reportDate: {
        fontSize: 13,
        color: '#6B7280',
    },
    riskBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    riskBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    reportDescription: {
        fontSize: 14,
        color: '#374151',
        lineHeight: 20,
        marginBottom: 16,
    },
    riskIndicators: {
        marginBottom: 16,
    },
    riskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    riskCategory: {
        fontSize: 12,
        color: '#6B7280',
        width: 80,
        fontWeight: '500',
    },
    riskBarContainer: {
        flex: 1,
        height: 8,
        backgroundColor: '#E5E7EB',
        borderRadius: 4,
        marginHorizontal: 10,
        overflow: 'hidden',
    },
    riskBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    riskScore: {
        fontSize: 12,
        fontWeight: '700',
        width: 45,
        textAlign: 'right',
    },
    viewDetailsBtn: {
        paddingVertical: 10,
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        paddingTop: 12,
    },
    viewDetailsBtnText: {
        fontSize: 14,
        color: '#3B82F6',
        fontWeight: '600',
    },
    quickActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 12,
        justifyContent: 'space-between',
    },
    actionBtn: {
        width: '48%', // 100% - 4% margin = 96% total, 96%/2 = 48% each
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    actionIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    islamicBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#059669',
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
    },
    islamicIcon: {
        fontSize: 32,
        marginRight: 12,
    },
    islamicContent: {
        flex: 1,
    },
    islamicTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    islamicSubtitle: {
        fontSize: 13,
        color: '#FFFFFF',
        opacity: 0.9,
    },
    islamicArrow: {
        fontSize: 24,
        color: '#FFFFFF',
    },
    // Color styles
    bgBlue: {
        backgroundColor: '#3B82F6',
    },
    bgPurple: {
        backgroundColor: '#8B5CF6',
    },
    bgRed: {
        backgroundColor: '#EF4444',
    },
    bgGreen: {
        backgroundColor: '#10B981',
    },
    bgOrange: {
        backgroundColor: '#F59E0B',
    },
});