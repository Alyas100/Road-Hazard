// AnalyticsScreen.js

import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function AnalyticsScreen() {
    const [timePeriod, setTimePeriod] = useState('week'); // 'week', 'month', 'all'

    // Mock data (replace with API)
    const stats = {
        reportsSubmitted: 47,
        reportsChange: 12,
        gamesMonitored: 12,
        gamesAdded: 3,
        highRiskDetected: 8,
        riskChange: -25,
        communityReports: 2847,
        communityChange: 450,
    };

    const weeklyTrend = [
        { day: 'Mon', value: 4 },
        { day: 'Tue', value: 6 },
        { day: 'Wed', value: 8 },
        { day: 'Thu', value: 5 },
        { day: 'Fri', value: 10 },
        { day: 'Sat', value: 7 },
        { day: 'Sun', value: 9 },
    ];

    const topGames = [
        { rank: 1, emoji: '🎮', name: 'Roblox', reports: 2847, trend: 15 },
        { rank: 2, emoji: '🔫', name: 'PUBG Mobile', reports: 1923, trend: 8 },
        { rank: 3, emoji: '🔥', name: 'Free Fire', reports: 1456, trend: -5 },
        { rank: 4, emoji: '⛏️', name: 'Minecraft', reports: 456, trend: -12 },
        { rank: 5, emoji: '🚀', name: 'Among Us', reports: 178, trend: -3 },
    ];

    const riskDistribution = [
        { icon: '🚨', name: 'Predatory Behavior', percentage: 35, color: '#EF4444' },
        { icon: '💰', name: 'Scams / Gambling', percentage: 28, color: '#F59E0B' },
        { icon: '⚔️', name: 'Violence', percentage: 18, color: '#3B82F6' },
        { icon: '😢', name: 'Bullying', percentage: 12, color: '#8B5CF6' },
        { icon: '🔞', name: 'Sexual Content', percentage: 7, color: '#EC4899' },
    ];

    const islamicStats = {
        compliant: 45,
        guidance: 35,
        notSuitable: 20,
    };

    const insights = [
        {
            type: 'warning',
            icon: '⚠️',
            title: 'Trend Alert',
            text: 'Roblox predatory behavior reports increased 45% this week. Consider reviewing privacy settings.',
        },
        {
            type: 'success',
            icon: '✅',
            title: 'Good News',
            text: 'Minecraft reports decreased 12%. Community moderation improvements working well.',
        },
        {
            type: 'info',
            icon: '💡',
            title: 'Suggestion',
            text: 'Based on your reports, consider exploring safer alternatives like Among Us (8.5/10 safety score).',
        },
    ];

    const maxTrendValue = Math.max(...weeklyTrend.map(d => d.value));

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn}>
                    <Text style={styles.backBtnText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>📊 Analytics</Text>
            </View>

            {/* Time Period Tabs */}
            <View style={styles.timeTabs}>
                <TouchableOpacity
                    style={[styles.timeTab, timePeriod === 'week' && styles.timeTabActive]}
                    onPress={() => setTimePeriod('week')}
                >
                    <Text style={[styles.timeTabText, timePeriod === 'week' && styles.timeTabTextActive]}>
                        This Week
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.timeTab, timePeriod === 'month' && styles.timeTabActive]}
                    onPress={() => setTimePeriod('month')}
                >
                    <Text style={[styles.timeTabText, timePeriod === 'month' && styles.timeTabTextActive]}>
                        This Month
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.timeTab, timePeriod === 'all' && styles.timeTabActive]}
                    onPress={() => setTimePeriod('all')}
                >
                    <Text style={[styles.timeTabText, timePeriod === 'all' && styles.timeTabTextActive]}>
                        All Time
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>📝</Text>
                    <Text style={styles.statValue}>{stats.reportsSubmitted}</Text>
                    <Text style={styles.statLabel}>Reports Submitted</Text>
                    <Text style={[styles.statChange, styles.statUp]}>
                        ↑ {stats.reportsChange}% vs last week
                    </Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>🎮</Text>
                    <Text style={styles.statValue}>{stats.gamesMonitored}</Text>
                    <Text style={styles.statLabel}>Games Monitored</Text>
                    <Text style={[styles.statChange, styles.statUp]}>
                        ↑ {stats.gamesAdded} new games
                    </Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>🚨</Text>
                    <Text style={styles.statValue}>{stats.highRiskDetected}</Text>
                    <Text style={styles.statLabel}>High Risk Detected</Text>
                    <Text style={[styles.statChange, styles.statDown]}>
                        ↓ {Math.abs(stats.riskChange)}% vs last week
                    </Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>👥</Text>
                    <Text style={styles.statValue}>2.8K</Text>
                    <Text style={styles.statLabel}>Community Reports</Text>
                    <Text style={[styles.statChange, styles.statUp]}>
                        ↑ {stats.communityChange} this week
                    </Text>
                </View>
            </View>

            {/* Reports Trend Chart */}
            <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>📈 Reports Trend (Last 7 Days)</Text>
                <View style={styles.chartBars}>
                    {weeklyTrend.map((item, index) => (
                        <View key={index} style={styles.chartBar}>
                            <View style={[styles.bar, { height: `${(item.value / maxTrendValue) * 100}%` }]}>
                                <Text style={styles.barValue}>{item.value}</Text>
                            </View>
                            <Text style={styles.barLabel}>{item.day}</Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Top Reported Games */}
            <View style={styles.topGames}>
                <Text style={styles.sectionTitle}>🏆 Most Reported Games</Text>
                {topGames.map(game => (
                    <View key={game.rank} style={styles.gameItem}>
                        <View style={[styles.gameRank, game.rank <= 3 && styles.gameRankTop]}>
                            <Text style={[styles.gameRankText, game.rank <= 3 && styles.gameRankTextTop]}>
                                {game.rank}
                            </Text>
                        </View>
                        <Text style={styles.gameItemEmoji}>{game.emoji}</Text>
                        <View style={styles.gameItemInfo}>
                            <Text style={styles.gameItemName}>{game.name}</Text>
                            <Text style={styles.gameItemReports}>
                                {game.reports.toLocaleString()} reports total
                            </Text>
                        </View>
                        <Text style={[styles.gameItemTrend, game.trend > 0 ? styles.trendUp : styles.trendDown]}>
                            {game.trend > 0 ? '↑' : '↓'} {Math.abs(game.trend)}%
                        </Text>
                    </View>
                ))}
            </View>

            {/* Risk Distribution */}
            <View style={styles.riskDistribution}>
                <Text style={styles.sectionTitle}>⚠️ Risk Categories Distribution</Text>
                {riskDistribution.map((risk, index) => (
                    <View key={index} style={styles.riskItem}>
                        <Text style={styles.riskIcon}>{risk.icon}</Text>
                        <View style={styles.riskInfo}>
                            <Text style={styles.riskName}>{risk.name}</Text>
                            <View style={styles.riskBarContainer}>
                                <View
                                    style={[
                                        styles.riskBarFill,
                                        { width: `${risk.percentage}%`, backgroundColor: risk.color }
                                    ]}
                                />
                            </View>
                        </View>
                        <Text style={[styles.riskPercentage, { color: risk.color }]}>
                            {risk.percentage}%
                        </Text>
                    </View>
                ))}
            </View>

            {/* Islamic Compliance Stats */}
            <View style={styles.islamicStats}>
                <Text style={styles.sectionTitle}>🕌 Islamic Compliance Overview</Text>
                <View style={styles.islamicChart}>
                    <View style={styles.islamicSegment}>
                        <View style={[styles.islamicCircle, { backgroundColor: '#10B981' }]}>
                            <Text style={styles.islamicCircleText}>{islamicStats.compliant}%</Text>
                        </View>
                        <Text style={styles.islamicLabel}>Shariah{'\n'}Compliant</Text>
                    </View>
                    <View style={styles.islamicSegment}>
                        <View style={[styles.islamicCircle, { backgroundColor: '#F59E0B' }]}>
                            <Text style={styles.islamicCircleText}>{islamicStats.guidance}%</Text>
                        </View>
                        <Text style={styles.islamicLabel}>Requires{'\n'}Guidance</Text>
                    </View>
                    <View style={styles.islamicSegment}>
                        <View style={[styles.islamicCircle, { backgroundColor: '#EF4444' }]}>
                            <Text style={styles.islamicCircleText}>{islamicStats.notSuitable}%</Text>
                        </View>
                        <Text style={styles.islamicLabel}>Not{'\n'}Suitable</Text>
                    </View>
                </View>
            </View>

            {/* AI Insights */}
            <View style={styles.insightsCard}>
                <Text style={styles.insightsTitle}>
                    🤖 AI Insights & Recommendations
                </Text>
                {insights.map((insight, index) => (
                    <View key={index} style={styles.insightItem}>
                        <Text style={styles.insightText}>
                            <Text style={styles.insightBold}>{insight.icon} {insight.title}:</Text> {insight.text}
                        </Text>
                    </View>
                ))}
            </View>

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
        marginRight: 16,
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
        fontSize: 24,
        fontWeight: 'bold',
    },
    timeTabs: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        padding: 6,
        borderRadius: 12,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    timeTab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    timeTabActive: {
        backgroundColor: '#3B82F6',
    },
    timeTabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    timeTabTextActive: {
        color: '#FFFFFF',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 14,
        marginBottom: 20,
    },
    statCard: {
        width: '47%',
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        margin: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    statValue: {
        fontSize: 28,
        fontWeight: '800',
        color: '#111827',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#6B7280',
        fontWeight: '600',
    },
    statChange: {
        fontSize: 11,
        fontWeight: '700',
        marginTop: 6,
    },
    statUp: {
        color: '#EF4444',
    },
    statDown: {
        color: '#10B981',
    },
    chartCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 16,
    },
    chartBars: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: 150,
        marginBottom: 8,
    },
    chartBar: {
        flex: 1,
        alignItems: 'center',
        gap: 8,
    },
    bar: {
        width: '100%',
        maxWidth: 40,
        background: 'linear-gradient(to top, #3B82F6, #8B5CF6)',
        backgroundColor: '#3B82F6',
        borderTopLeftRadius: 6,
        borderTopRightRadius: 6,
        position: 'relative',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 4,
    },
    barValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    barLabel: {
        fontSize: 11,
        color: '#6B7280',
        fontWeight: '600',
    },
    topGames: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 16,
    },
    gameItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    gameRank: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    gameRankTop: {
        backgroundColor: '#F59E0B',
    },
    gameRankText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#6B7280',
    },
    gameRankTextTop: {
        color: '#FFFFFF',
    },
    gameItemEmoji: {
        fontSize: 28,
        marginRight: 12,
    },
    gameItemInfo: {
        flex: 1,
    },
    gameItemName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 2,
    },
    gameItemReports: {
        fontSize: 12,
        color: '#6B7280',
    },
    gameItemTrend: {
        fontSize: 12,
        fontWeight: '700',
    },
    trendUp: {
        color: '#EF4444',
    },
    trendDown: {
        color: '#10B981',
    },
    riskDistribution: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    riskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    riskIcon: {
        fontSize: 24,
        marginRight: 12,
    },
    riskInfo: {
        flex: 1,
    },
    riskName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 6,
    },
    riskBarContainer: {
        width: '100%',
        height: 8,
        backgroundColor: '#E5E7EB',
        borderRadius: 4,
        overflow: 'hidden',
    },
    riskBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    riskPercentage: {
        fontSize: 16,
        fontWeight: '700',
        marginLeft: 12,
    },
    islamicStats: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    islamicChart: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    islamicSegment: {
        flex: 1,
        alignItems: 'center',
    },
    islamicCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    islamicCircleText: {
        fontSize: 28,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    islamicLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#6B7280',
        textAlign: 'center',
    },
    insightsCard: {
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 12,
        backgroundColor: '#8B5CF6',
        marginBottom: 16,
    },
    insightsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 12,
    },
    insightItem: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
    },
    insightText: {
        fontSize: 13,
        color: '#FFFFFF',
        lineHeight: 18,
    },
    insightBold: {
        fontWeight: '700',
    },
});