// GameDetailScreen.js - Detailed information about a specific game
// Access via: /game/[gameName] or /game/[gameId]

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { BACKEND_API_URL } from "../../frontend/config_base_url";

import { getGameDetailsByName } from '../lib/api/Game_details/fetch_reports';

// TODO: Replace with actual API call using the gameId/gameName from params
const mockGameData = {
    id: 1,
    name: 'Roblox',
    emoji: '🎮',
    description: 'Roblox is an online platform and game creation system that allows users to program games and play games created by other users.',
    developer: 'Roblox Corporation',
    releaseYear: 2006,
    ageRating: '13+',
    platforms: ['Mobile', 'PC', 'Console'],
    price: 'Free (In-app purchases)',

    // Overall Safety Score
    safetyScore: 4.2,
    safetyRating: 'HIGH RISK',

    // Risk Breakdown
    risks: {
        predatory: 92,
        scams: 85,
        sexual: 68,
        bullying: 54,
        violence: 15,
    },

    // Islamic Compliance
    islamicRating: 'guidance', // 'compliant', 'guidance', 'not-suitable'
    islamicNotes: 'Contains user-generated content that may conflict with Islamic values. Parental supervision required.',

    // Community Stats
    totalReports: 2847,
    reportsThisWeek: 127,
    reportsChange: '+45%',
    activeUsers: '70M+ monthly',

    // Recent Community Reports (from other users)
    communityReports: [
        {
            id: 1,
            date: '2 hours ago',
            platform: 'Mobile',
            description: 'Player asking for personal information in exchange for Robux',
            imageUrl: 'https://i.imgur.com/gKj8vWw.png',
            risks: { predatory: 95, scams: 88, sexual: 10, bullying: 20, violence: 5 },
            status: 'verified',
            upvotes: 234,
        },
        {
            id: 2,
            date: '5 hours ago',
            platform: 'PC',
            description: 'Inappropriate avatars and offensive usernames in public servers',
            risks: { sexual: 75, bullying: 60, predatory: 30, scams: 10, violence: 15 },
            status: 'reviewed',
            upvotes: 189,
        },
        {
            id: 3,
            date: '1 day ago',
            platform: 'Mobile',
            description: 'Players using voice chat to harass younger kids, asking ages and locations',
            risks: { predatory: 88, bullying: 70, sexual: 45, scams: 20, violence: 10 },
            status: 'verified',
            upvotes: 456,
        },
        {
            id: 4,
            date: '2 days ago',
            platform: 'Console',
            description: 'Found links to external gambling/scam websites in game chat',
            risks: { scams: 92, predatory: 40, violence: 10, bullying: 15, sexual: 8 },
            status: 'verified',
            upvotes: 312,
        },
        {
            id: 5,
            date: '3 days ago',
            platform: 'PC',
            description: 'Condos (inappropriate user-created games) still accessible despite reports',
            risks: { sexual: 95, predatory: 85, bullying: 20, scams: 30, violence: 15 },
            status: 'pending',
            upvotes: 678,
        },
    ],

    // Safe Alternatives
    alternatives: [
        { name: 'Minecraft', safetyScore: 7.8, emoji: '⛏️' },
        { name: 'Among Us', safetyScore: 8.5, emoji: '🚀' },
        { name: 'Animal Crossing', safetyScore: 9.2, emoji: '🏝️' },
    ],
};

export default function GameDetailScreen() {

    const params = useLocalSearchParams();
    const gameName = params.gameName || params.id; // Support both /game/Roblox and /game/123

    const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'reports', 'safety'
    const [expandedReports, setExpandedReports] = useState([]);

    // --- CHANGE THIS ---
    // const gameData = mockGameData; // <-- Delete this line
    const [gameData, setGameData] = useState(mockGameData); // <-- Use state, initialized with mock data
    const [isLoading, setIsLoading] = useState(true); // <-- Add loading state
    // --- END CHANGE ---

    // --- ADD USEEFFECT TO FETCH REAL DATA ---
    useEffect(() => {
        if (!gameName) return; // Exit if no game name

        const fetchData = async () => {
            setIsLoading(true);
            try {
                const response = await getGameDetailsByName(gameName);

                // 1. Check if we received the wrapper and the game object
                if (response && response.game) {
                    const realGame = response.game;

                    // 2. Safely update top-level game info (name, description, etc.)
                    setGameData(currentData => ({
                        ...currentData, // Keep mock data (like risks)
                        ...realGame,  // Override with real API data
                        communityReports: [...currentData.communityReports], // Keep reports array reference safe
                    }));

                    // 3. Patch the first mock report card with real report data
                    if (realGame.reports && realGame.reports.length > 0) {
                        const firstRealReport = realGame.reports[0];

                        setGameData(currentData => {
                            const updatedReports = [...currentData.communityReports];

                            // Ensure the report card exists before we try to patch it
                            if (updatedReports.length > 0) {
                                updatedReports[0] = {
                                    ...updatedReports[0],
                                    // Use real data fields (description and imageUrl)
                                    description: firstRealReport.description,
                                    imageUrl: firstRealReport.imageUrl,
                                    // Also patch the date/platform fields for consistency
                                    date: new Date(firstRealReport.createdAt).toLocaleDateString(),
                                    platform: firstRealReport.platform,
                                };
                            }

                            return {
                                ...currentData,
                                communityReports: updatedReports
                            };
                        });
                    }

                } else {
                    console.error("API returned an error or unexpected format.");
                }

            } catch (err) {
                console.error("Failed to fetch game details:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();

    }, [gameName]);

    const getRiskColor = (score) => {
        if (score >= 70) return '#EF4444';
        if (score >= 40) return '#F59E0B';
        return '#10B981';
    };

    const getScoreColor = (score) => {
        if (score >= 7) return '#10B981';
        if (score >= 5) return '#F59E0B';
        return '#EF4444';
    };

    const getTopRisk = (risks) => {
        // 1. Use || {} as a fallback to ensure 'risks' is always an object.
        const entries = Object.entries(risks || {});

        // 2. Check if the object had any entries (i.e., if it was empty)
        if (entries.length === 0) {
            // Return a safe default object if no risks exist
            return { category: 'N/A', score: 0 };
        }

        // 3. Continue with the sorting logic if data exists
        const sorted = entries.sort((a, b) => b[1] - a[1]);
        return { category: sorted[0][0], score: sorted[0][1] };
    };

    const toggleReportExpanded = (reportId) => {
        if (expandedReports.includes(reportId)) {
            setExpandedReports(expandedReports.filter(id => id !== reportId));
        } else {
            setExpandedReports([...expandedReports, reportId]);
        }
    };

    const getStatusColor = (status) => {
        if (status === 'pending') return '#F59E0B';
        if (status === 'reviewed') return '#3B82F6';
        return '#10B981';
    };

    const getStatusBgColor = (status) => {
        if (status === 'pending') return '#FEF3C7';
        if (status === 'reviewed') return '#EFF6FF';
        return '#DEF7EC';
    };

    const scoreColor = getScoreColor(gameData.safetyScore);

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backBtnText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Game Details</Text>
                    <TouchableOpacity style={styles.shareBtn}>
                        <Text style={styles.shareBtnText}>⋮</Text>
                    </TouchableOpacity>
                </View>

                {/* Game Hero Section */}
                <View style={styles.heroSection}>
                    <Text style={styles.gameEmoji}>{gameData.emoji}</Text>
                    <Text style={styles.gameName}>{gameData.name}</Text>
                    <Text style={styles.gameDeveloper}>{gameData.developer}</Text>

                    {/* Safety Score Circle */}
                    <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
                        <Text style={[styles.scoreValue, { color: scoreColor }]}>
                            {gameData.safetyScore}
                        </Text>
                        <Text style={[styles.scoreLabel, { color: scoreColor }]}>
                            {gameData.safetyRating}
                        </Text>
                    </View>

                    {/* Quick Stats */}
                    <View style={styles.quickStats}>
                        <View style={styles.quickStatItem}>
                            <Text style={styles.quickStatValue}>{gameData.totalReports}</Text>
                            <Text style={styles.quickStatLabel}>Reports</Text>
                        </View>
                        <View style={styles.quickStatDivider} />
                        <View style={styles.quickStatItem}>
                            <Text style={styles.quickStatValue}>{gameData.ageRating}</Text>
                            <Text style={styles.quickStatLabel}>Age Rating</Text>
                        </View>
                        <View style={styles.quickStatDivider} />
                        <View style={styles.quickStatItem}>
                            <Text style={styles.quickStatValue}>{gameData.activeUsers}</Text>
                            <Text style={styles.quickStatLabel}>Players</Text>
                        </View>
                    </View>

                    {/* Quick Actions */}
                    <View style={styles.quickActions}>
                        <TouchableOpacity
                            style={[styles.quickActionBtn, styles.primaryAction]}
                            onPress={() => router.push('/report')}
                        >
                            <Text style={styles.quickActionTextPrimary}>📝 Report Issue</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.quickActionBtn, styles.secondaryAction]}>
                            <Text style={styles.quickActionTextSecondary}>📌 Monitor</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Tabs */}
                <View style={styles.tabs}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'overview' && styles.tabActive]}
                        onPress={() => setActiveTab('overview')}
                    >
                        <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>
                            Overview
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'reports' && styles.tabActive]}
                        onPress={() => setActiveTab('reports')}
                    >
                        <Text style={[styles.tabText, activeTab === 'reports' && styles.tabTextActive]}>
                            Reports ({gameData.totalReports})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'safety' && styles.tabActive]}
                        onPress={() => setActiveTab('safety')}
                    >
                        <Text style={[styles.tabText, activeTab === 'safety' && styles.tabTextActive]}>
                            Safety Tips
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Tab Content */}
                <View style={styles.tabContent}>
                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <View>
                            {/* About */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>📖 About</Text>
                                <Text style={styles.description}>{gameData.description}</Text>

                                <View style={styles.infoGrid}>
                                    <View style={styles.infoItem}>
                                        <Text style={styles.infoLabel}>Platforms</Text>
                                        <Text style={styles.infoValue}>
                                            {Array.isArray(gameData.platforms)
                                                ? gameData.platforms.join(', ')
                                                : gameData.platform || 'N/A'}
                                        </Text>                                    </View>
                                    <View style={styles.infoItem}>
                                        <Text style={styles.infoLabel}>Price</Text>
                                        <Text style={styles.infoValue}>{gameData.price}</Text>
                                    </View>
                                    <View style={styles.infoItem}>
                                        <Text style={styles.infoLabel}>Released</Text>
                                        <Text style={styles.infoValue}>{gameData.releaseYear}</Text>
                                    </View>
                                </View>
                            </View>

                            {/* Risk Breakdown */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>⚠️ Risk Breakdown</Text>
                                {Object.entries(gameData.risks)
                                    .sort((a, b) => b[1] - a[1])
                                    .map(([category, score]) => (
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
                                            <Text style={[styles.riskScore, { color: getRiskColor(score) }]}>
                                                {score}%
                                            </Text>
                                        </View>
                                    ))}
                            </View>

                            {/* Islamic Compliance */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>🕌 Islamic Compliance</Text>
                                <View
                                    style={[
                                        styles.islamicCard,
                                        gameData.islamicRating === 'compliant'
                                            ? styles.islamicCompliant
                                            : gameData.islamicRating === 'guidance'
                                                ? styles.islamicGuidance
                                                : styles.islamicNotSuitable
                                    ]}
                                >
                                    <Text style={styles.islamicStatus}>
                                        {gameData.islamicRating === 'compliant' && '✅ Shariah Compliant'}
                                        {gameData.islamicRating === 'guidance' && '⚠️ Requires Parental Guidance'}
                                        {gameData.islamicRating === 'not-suitable' && '❌ Not Suitable'}
                                    </Text>
                                    <Text style={styles.islamicNotes}>{gameData.islamicNotes}</Text>
                                </View>
                            </View>

                            {/* Safer Alternatives */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>✨ Safer Alternatives</Text>
                                {gameData.alternatives.map((alt, index) => (
                                    <TouchableOpacity key={index} style={styles.alternativeCard}>
                                        <Text style={styles.alternativeEmoji}>{alt.emoji}</Text>
                                        <View style={styles.alternativeInfo}>
                                            <Text style={styles.alternativeName}>{alt.name}</Text>
                                            <Text style={styles.alternativeSafety}>
                                                Safety Score: {alt.safetyScore}/10
                                            </Text>
                                        </View>
                                        <Text style={styles.alternativeArrow}>→</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* COMMUNITY REPORTS TAB */}
                    {activeTab === 'reports' && (
                        <View>
                            {/* Reports Header */}
                            <View style={styles.reportsHeader}>
                                <Text style={styles.reportsHeaderTitle}>
                                    Community Reports
                                </Text>
                                <Text style={styles.reportsHeaderSubtitle}>
                                    {gameData.reportsThisWeek} new reports this week ({gameData.reportsChange})
                                </Text>
                            </View>

                            {/* Reports List */}
                            {gameData.communityReports.map((report) => {
                                const topRisk = getTopRisk(report.risks);
                                const isExpanded = expandedReports.includes(report.id);

                                return (
                                    <View key={report.id} style={styles.communityReportCard}>
                                        <TouchableOpacity
                                            onPress={() => toggleReportExpanded(report.id)}
                                        >
                                            {/* Report Header */}
                                            <View style={styles.reportHeader}>
                                                <View style={styles.reportHeaderLeft}>
                                                    <Text style={styles.reportDate}>
                                                        {report.date} • {report.platform}
                                                    </Text>
                                                    <View
                                                        style={[
                                                            styles.reportStatusBadge,
                                                            { backgroundColor: getStatusBgColor(report.status) }
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.reportStatusText,
                                                                { color: getStatusColor(report.status) }
                                                            ]}
                                                        >
                                                            {report.status === 'verified' && '✅ Verified'}
                                                            {report.status === 'reviewed' && '👁️ Reviewed'}
                                                            {report.status === 'pending' && '⏳ Pending'}
                                                        </Text>
                                                    </View>
                                                </View>
                                            </View>

                                            {/* Top Risk */}
                                            <View
                                                style={[
                                                    styles.topRiskBadge,
                                                    { backgroundColor: getRiskColor(topRisk.score) }
                                                ]}
                                            >
                                                <Text style={styles.topRiskText}>
                                                    ⚠️ {topRisk.score}% {topRisk.category.charAt(0).toUpperCase() + topRisk.category.slice(1)}
                                                </Text>
                                            </View>

                                            {/* Description */}
                                            <Text
                                                style={styles.reportDescription}
                                                numberOfLines={isExpanded ? undefined : 2}
                                            >
                                                {report.description}
                                            </Text>

                                            {/* Upvotes */}
                                            <View style={styles.reportFooter}>
                                                <View style={styles.upvoteContainer}>
                                                    <Text style={styles.upvoteIcon}>👍</Text>
                                                    <Text style={styles.upvoteCount}>
                                                        {report.upvotes} parents found this helpful
                                                    </Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>

                                        {/* Expanded Details */}
                                        {isExpanded && (
                                            <View style={styles.expandedSection}>
                                                <View style={styles.divider} />
                                                {report.imageUrl && (
                                                    <>
                                                        <Text style={styles.expandedTitle}>Screenshot Evidence</Text>
                                                        <Image
                                                            source={{ uri: `${BACKEND_API_URL.replace('/api', '')}/${report.imageUrl}` }}
                                                            style={styles.reportImage}
                                                        />
                                                        <View style={styles.divider} />
                                                    </>
                                                )}
                                                <Text style={styles.expandedTitle}>Risk Details</Text>
                                                {Object.entries(report.risks)
                                                    .sort((a, b) => b[1] - a[1])
                                                    .map(([category, score]) => (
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
                                        )}

                                        {/* Expand Button */}
                                        <TouchableOpacity
                                            style={styles.expandButton}
                                            onPress={() => toggleReportExpanded(report.id)}
                                        >
                                            <Text style={styles.expandButtonText}>
                                                {isExpanded ? '▲ Show Less' : '▼ View Details'}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                );
                            })}
                        </View>
                    )}

                    {/* SAFETY TIPS TAB */}
                    {activeTab === 'safety' && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>🛡️ Safety Recommendations</Text>

                            <View style={styles.tipCard}>
                                <Text style={styles.tipTitle}>🔒 Privacy Settings</Text>
                                <Text style={styles.tipText}>
                                    • Disable chat features{'\n'}
                                    • Set account to private{'\n'}
                                    • Limit who can join your child{'\n'}
                                    • Disable in-app purchases
                                </Text>
                            </View>

                            <View style={styles.tipCard}>
                                <Text style={styles.tipTitle}>👨‍👩‍👧 Parental Supervision</Text>
                                <Text style={styles.tipText}>
                                    • Play together with your child{'\n'}
                                    • Review friend requests regularly{'\n'}
                                    • Set time limits{'\n'}
                                    • Discuss online safety rules
                                </Text>
                            </View>

                            <View style={styles.tipCard}>
                                <Text style={styles.tipTitle}>⚠️ Red Flags to Watch</Text>
                                <Text style={styles.tipText}>
                                    • Requests for personal information{'\n'}
                                    • Being asked to move to other platforms{'\n'}
                                    • Offers of free items/currency{'\n'}
                                    • Inappropriate language or content
                                </Text>
                            </View>

                            <TouchableOpacity style={styles.reportButton}>
                                <Text style={styles.reportButtonText}>
                                    📝 Report an Issue with This Game
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <View style={{ height: 30 }} />
            </ScrollView>
        </View>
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
        marginBottom: 20,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    backBtnText: {
        fontSize: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    shareBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    shareBtnText: {
        fontSize: 20,
        color: '#6B7280',
    },
    heroSection: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        padding: 24,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    gameEmoji: {
        fontSize: 64,
        marginBottom: 12,
    },
    gameName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 4,
    },
    gameDeveloper: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 20,
    },
    scoreCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    scoreValue: {
        fontSize: 36,
        fontWeight: '800',
        marginBottom: 4,
    },
    scoreLabel: {
        fontSize: 11,
        fontWeight: '700',
    },
    quickStats: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    quickStatItem: {
        flex: 1,
        alignItems: 'center',
    },
    quickStatValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 4,
    },
    quickStatLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    quickStatDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#E5E7EB',
    },
    quickActions: {
        flexDirection: 'row',
        width: '100%',
        gap: 12,
    },
    quickActionBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    primaryAction: {
        backgroundColor: '#3B82F6',
    },
    secondaryAction: {
        backgroundColor: '#F3F4F6',
    },
    quickActionTextPrimary: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    quickActionTextSecondary: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    tabs: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        borderRadius: 12,
        padding: 4,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    tabActive: {
        backgroundColor: '#EFF6FF',
    },
    tabText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6B7280',
    },
    tabTextActive: {
        color: '#3B82F6',
    },
    tabContent: {
        paddingHorizontal: 20,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 16,
    },
    description: {
        fontSize: 14,
        color: '#374151',
        lineHeight: 22,
        marginBottom: 16,
    },
    infoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    infoItem: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: '#F9FAFB',
        padding: 12,
        borderRadius: 8,
    },
    infoLabel: {
        fontSize: 11,
        color: '#6B7280',
        fontWeight: '600',
        marginBottom: 4,
    },
    infoValue: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '600',
    },
    riskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    riskCategory: {
        fontSize: 13,
        color: '#6B7280',
        width: 80,
        fontWeight: '500',
    },
    riskBarContainer: {
        flex: 1,
        height: 10,
        backgroundColor: '#E5E7EB',
        borderRadius: 5,
        marginHorizontal: 10,
        overflow: 'hidden',
    },
    riskBarFill: {
        height: '100%',
        borderRadius: 5,
    },
    riskScore: {
        fontSize: 13,
        fontWeight: '700',
        width: 50,
        textAlign: 'right',
    },
    islamicCard: {
        padding: 16,
        borderRadius: 12,
        borderWidth: 2,
    },
    islamicCompliant: {
        backgroundColor: '#DEF7EC',
        borderColor: '#10B981',
    },
    islamicGuidance: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B',
    },
    islamicNotSuitable: {
        backgroundColor: '#FEE2E2',
        borderColor: '#EF4444',
    },
    islamicStatus: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
    },
    islamicNotes: {
        fontSize: 13,
        color: '#374151',
        lineHeight: 20,
    },
    alternativeCard: {
        flexDirection: 'row',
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
    alternativeEmoji: {
        fontSize: 32,
        marginRight: 12,
    },
    alternativeInfo: {
        flex: 1,
    },
    alternativeName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    alternativeSafety: {
        fontSize: 12,
        color: '#10B981',
        fontWeight: '600',
    },
    alternativeArrow: {
        fontSize: 20,
        color: '#9CA3AF',
    },
    reportsHeader: {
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
    reportsHeaderTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 4,
    },
    reportsHeaderSubtitle: {
        fontSize: 13,
        color: '#6B7280',
    },
    communityReportCard: {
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
        marginBottom: 12,
    },
    reportHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    reportDate: {
        fontSize: 12,
        color: '#6B7280',
        fontWeight: '500',
    },
    reportStatusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    reportStatusText: {
        fontSize: 11,
        fontWeight: '700',
    },
    topRiskBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        marginBottom: 12,
    },
    topRiskText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    reportDescription: {
        fontSize: 14,
        color: '#374151',
        lineHeight: 20,
        marginBottom: 12,
    },
    reportFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    upvoteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    upvoteIcon: {
        fontSize: 16,
        marginRight: 6,
    },
    upvoteCount: {
        fontSize: 12,
        color: '#6B7280',
        fontWeight: '500',
    },
    expandedSection: {
        marginTop: 12,
    },
    divider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginBottom: 16,
    },
    expandedTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 12,
    },
    expandButton: {
        paddingVertical: 10,
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        marginTop: 8,
    },
    expandButtonText: {
        fontSize: 13,
        color: '#3B82F6',
        fontWeight: '600',
    },
    // --- ADD THIS STYLE ---
    reportImage: {
        width: '100%',
        height: 250, // You can adjust this height
        borderRadius: 12,
        backgroundColor: '#F3F4F6', // A light placeholder color
        marginBottom: 16,
    },
    // --- END ---
    tipCard: {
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
    tipTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 8,
    },
    tipText: {
        fontSize: 13,
        color: '#374151',
        lineHeight: 20,
    },
    reportButton: {
        backgroundColor: '#3B82F6',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    reportButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});