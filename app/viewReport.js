// MyReportsScreen.js - View all reports submitted by the user

import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

// Mock data - Replace with API call to fetch user's reports
const userReports = [
    {
        id: 1,
        game: 'Roblox',
        date: '2 days ago',
        fullDate: 'Nov 3, 2024',
        description: 'Player asking for personal info in private messages',
        risks: { predatory: 92, violence: 5, sexual: 15, bullying: 30, scams: 25 },
        status: 'reviewed', // 'pending', 'reviewed', 'verified'
        platform: 'Mobile',
        categories: ['Predatory Behavior', 'Scams'],
    },
    {
        id: 2,
        game: 'PUBG Mobile',
        date: '3 days ago',
        fullDate: 'Nov 2, 2024',
        description: 'Excessive toxic behavior in voice chat with racial slurs',
        risks: { profanity: 90, violence: 85, predatory: 10, bullying: 75, sexual: 5 },
        status: 'verified',
        platform: 'Mobile',
        categories: ['Hate Speech', 'Bullying', 'Violence'],
    },
    {
        id: 3,
        game: 'Minecraft',
        date: '1 week ago',
        fullDate: 'Oct 29, 2024',
        description: 'Found inappropriate player skins and chat messages in multiplayer server',
        risks: { sexual: 45, bullying: 20, predatory: 15, violence: 10, scams: 5 },
        status: 'pending',
        platform: 'PC',
        categories: ['Sexual Content', 'Bullying'],
    },
    {
        id: 4,
        game: 'Free Fire',
        date: '2 weeks ago',
        fullDate: 'Oct 22, 2024',
        description: 'Player was promoting gambling websites in game chat',
        risks: { scams: 85, predatory: 40, violence: 15, bullying: 10, sexual: 5 },
        status: 'reviewed',
        platform: 'Mobile',
        categories: ['Scams', 'Predatory Behavior'],
    },
    {
        id: 5,
        game: 'Among Us',
        date: '3 weeks ago',
        fullDate: 'Oct 15, 2024',
        description: 'Cyberbullying and harassment towards younger players in lobby',
        risks: { bullying: 70, profanity: 55, predatory: 20, violence: 10, sexual: 5 },
        status: 'verified',
        platform: 'Mobile',
        categories: ['Bullying', 'Hate Speech'],
    },
];

export default function MyReportsScreen() {
    const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'pending', 'reviewed', 'verified'
    const [expandedReport, setExpandedReport] = useState(null);

    const getRiskColor = (score) => {
        if (score >= 70) return '#EF4444';
        if (score >= 40) return '#F59E0B';
        return '#10B981';
    };

    const getTopRisk = (risks) => {
        const entries = Object.entries(risks);
        const sorted = entries.sort((a, b) => b[1] - a[1]);
        return { category: sorted[0][0], score: sorted[0][1] };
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

    const getStatusIcon = (status) => {
        if (status === 'pending') return '⏳';
        if (status === 'reviewed') return '👁️';
        return '✅';
    };

    const getStatusLabel = (status) => {
        if (status === 'pending') return 'Pending Review';
        if (status === 'reviewed') return 'Reviewed';
        return 'Verified';
    };

    const filteredReports = filterStatus === 'all'
        ? userReports
        : userReports.filter(report => report.status === filterStatus);

    const stats = {
        total: userReports.length,
        pending: userReports.filter(r => r.status === 'pending').length,
        reviewed: userReports.filter(r => r.status === 'reviewed').length,
        verified: userReports.filter(r => r.status === 'verified').length,
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn}>
                        <Text style={styles.backBtnText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>📋 My Reports</Text>
                </View>

                {/* Stats Summary */}
                <View style={styles.statsContainer}>
                    <View style={styles.statBox}>
                        <Text style={styles.statNumber}>{stats.total}</Text>
                        <Text style={styles.statLabel}>Total Reports</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={[styles.statNumber, { color: '#F59E0B' }]}>{stats.pending}</Text>
                        <Text style={styles.statLabel}>Pending</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={[styles.statNumber, { color: '#10B981' }]}>{stats.verified}</Text>
                        <Text style={styles.statLabel}>Verified</Text>
                    </View>
                </View>

                {/* Filter Tabs */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.filterTabs}
                >
                    <TouchableOpacity
                        style={[styles.filterTab, filterStatus === 'all' && styles.filterTabActive]}
                        onPress={() => setFilterStatus('all')}
                    >
                        <Text style={[styles.filterTabText, filterStatus === 'all' && styles.filterTabTextActive]}>
                            All ({stats.total})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.filterTab, filterStatus === 'pending' && styles.filterTabActive]}
                        onPress={() => setFilterStatus('pending')}
                    >
                        <Text style={[styles.filterTabText, filterStatus === 'pending' && styles.filterTabTextActive]}>
                            ⏳ Pending ({stats.pending})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.filterTab, filterStatus === 'reviewed' && styles.filterTabActive]}
                        onPress={() => setFilterStatus('reviewed')}
                    >
                        <Text style={[styles.filterTabText, filterStatus === 'reviewed' && styles.filterTabTextActive]}>
                            👁️ Reviewed ({stats.reviewed})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.filterTab, filterStatus === 'verified' && styles.filterTabActive]}
                        onPress={() => setFilterStatus('verified')}
                    >
                        <Text style={[styles.filterTabText, filterStatus === 'verified' && styles.filterTabTextActive]}>
                            ✅ Verified ({stats.verified})
                        </Text>
                    </TouchableOpacity>
                </ScrollView>

                {/* Reports List */}
                <View style={styles.reportsList}>
                    {filteredReports.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateIcon}>📭</Text>
                            <Text style={styles.emptyStateText}>No reports found</Text>
                            <Text style={styles.emptyStateSubtext}>
                                {filterStatus === 'all'
                                    ? 'Start protecting your child by submitting reports'
                                    : `No ${filterStatus} reports at the moment`
                                }
                            </Text>
                        </View>
                    ) : (
                        filteredReports.map((report) => {
                            const topRisk = getTopRisk(report.risks);
                            const isExpanded = expandedReport === report.id;

                            return (
                                <View key={report.id} style={styles.reportCard}>
                                    <TouchableOpacity
                                        onPress={() => setExpandedReport(isExpanded ? null : report.id)}
                                    >
                                        {/* Report Header */}
                                        <View style={styles.reportHeader}>
                                            <View style={styles.reportHeaderLeft}>
                                                <Text style={styles.reportGame}>{report.game}</Text>
                                                <Text style={styles.reportDate}>{report.date} • {report.platform}</Text>
                                            </View>
                                            <View
                                                style={[
                                                    styles.statusBadge,
                                                    { backgroundColor: getStatusBgColor(report.status) }
                                                ]}
                                            >
                                                <Text style={[styles.statusBadgeText, { color: getStatusColor(report.status) }]}>
                                                    {getStatusIcon(report.status)} {getStatusLabel(report.status)}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Top Risk Badge */}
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

                                        {/* Categories */}
                                        <View style={styles.categoriesContainer}>
                                            {report.categories.map((category, index) => (
                                                <View key={index} style={styles.categoryPill}>
                                                    <Text style={styles.categoryPillText}>{category}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </TouchableOpacity>

                                    {/* Expanded Details */}
                                    {isExpanded && (
                                        <View style={styles.expandedSection}>
                                            <View style={styles.divider} />

                                            <Text style={styles.expandedTitle}>Risk Breakdown</Text>
                                            <View style={styles.riskIndicators}>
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

                                            <View style={styles.reportActions}>
                                                <TouchableOpacity style={styles.actionButton}>
                                                    <Text style={styles.actionButtonText}>📊 View Analytics</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity style={styles.actionButton}>
                                                    <Text style={styles.actionButtonText}>✏️ Edit Report</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    )}

                                    {/* Expand/Collapse Indicator */}
                                    <TouchableOpacity
                                        style={styles.expandButton}
                                        onPress={() => setExpandedReport(isExpanded ? null : report.id)}
                                    >
                                        <Text style={styles.expandButtonText}>
                                            {isExpanded ? '▲ Show Less' : '▼ View Details'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            );
                        })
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
        color: '#111827',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 20,
        gap: 12,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statNumber: {
        fontSize: 28,
        fontWeight: '800',
        color: '#3B82F6',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#6B7280',
        fontWeight: '600',
    },
    filterTabs: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    filterTab: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 20,
        marginRight: 8,
    },
    filterTabActive: {
        backgroundColor: '#EFF6FF',
        borderColor: '#3B82F6',
    },
    filterTabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    filterTabTextActive: {
        color: '#3B82F6',
    },
    reportsList: {
        paddingHorizontal: 20,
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
    reportHeaderLeft: {
        flex: 1,
    },
    reportGame: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 4,
    },
    reportDate: {
        fontSize: 12,
        color: '#6B7280',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
    },
    statusBadgeText: {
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
    categoriesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 12,
    },
    categoryPill: {
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    categoryPillText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#374151',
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
    reportActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 10,
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
        alignItems: 'center',
    },
    actionButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyStateIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyStateText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#374151',
        marginBottom: 8,
    },
    emptyStateSubtext: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        paddingHorizontal: 40,
    },
});