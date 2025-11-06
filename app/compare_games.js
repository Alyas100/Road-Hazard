// GameBrowserScreen.js

import { useEffect, useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// Mock games data
const allGames = [
    {
        id: 1,
        name: 'Minecraft',
        emoji: '⛏️',
        age: 7,
        ageLabel: '7+',
        price: 'RM89',
        safetyScore: 7.8,
        platforms: ['Mobile', 'PC', 'Console'],
        risks: { violence: 25, predatory: 20, scams: 12, bullying: 35, sexual: 5 },
        islamicRating: 'compliant',
        reports: 456,
    },
    {
        id: 2,
        name: 'Among Us',
        emoji: '🚀',
        age: 10,
        ageLabel: '10+',
        price: 'Free',
        safetyScore: 8.5,
        platforms: ['Mobile', 'PC'],
        risks: { violence: 10, predatory: 15, scams: 18, bullying: 30, sexual: 8 },
        islamicRating: 'guidance',
        reports: 178,
    },
    {
        id: 3,
        name: 'Roblox',
        emoji: '🎮',
        age: 13,
        ageLabel: '13+',
        price: 'Free',
        safetyScore: 4.2,
        platforms: ['Mobile', 'PC', 'Console'],
        risks: { violence: 15, predatory: 92, scams: 85, bullying: 54, sexual: 68 },
        islamicRating: 'guidance',
        reports: 2847,
    },
    {
        id: 4,
        name: 'PUBG Mobile',
        emoji: '🔫',
        age: 17,
        ageLabel: '17+',
        price: 'Free',
        safetyScore: 3.5,
        platforms: ['Mobile'],
        risks: { violence: 90, predatory: 10, scams: 20, bullying: 60, sexual: 15 },
        islamicRating: 'guidance',
        reports: 1923,
    },
];

export default function GameBrowserScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredGames, setFilteredGames] = useState(allGames);
    const [sortBy, setSortBy] = useState('safety');
    const [showFilterModal, setShowFilterModal] = useState(false);

    // Filter states
    const [filters, setFilters] = useState({
        ageRange: null, // '3-7', '8-12', '13-16', '17+'
        platforms: [], // ['Mobile', 'PC', 'Console']
        excludeRisks: [], // ['violence', 'predatory', etc.]
        islamicOnly: false,
        minSafetyScore: 0,
    });

    const [tempFilters, setTempFilters] = useState(filters);

    useEffect(() => {
        applyFiltersAndSort();
    }, [searchQuery, filters, sortBy]);

    const applyFiltersAndSort = () => {
        let result = [...allGames];

        // Search filter
        if (searchQuery) {
            result = result.filter(game =>
                game.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Age filter
        if (filters.ageRange) {
            const [min, max] = filters.ageRange.split('-').map(Number);
            result = result.filter(game => {
                const gameAge = game.age;
                if (max) {
                    return gameAge >= min && gameAge <= max;
                } else {
                    return gameAge >= min; // For '17+'
                }
            });
        }

        // Platform filter
        if (filters.platforms.length > 0) {
            result = result.filter(game =>
                filters.platforms.some(platform => game.platforms.includes(platform))
            );
        }

        // Exclude risks filter
        if (filters.excludeRisks.length > 0) {
            result = result.filter(game => {
                return filters.excludeRisks.every(risk => {
                    return game.risks[risk] < 70; // Only show if risk < 70%
                });
            });
        }

        // Islamic filter
        if (filters.islamicOnly) {
            result = result.filter(game => game.islamicRating === 'compliant');
        }

        // Min safety score
        if (filters.minSafetyScore > 0) {
            result = result.filter(game => game.safetyScore >= filters.minSafetyScore);
        }

        // Sorting
        result.sort((a, b) => {
            switch (sortBy) {
                case 'safety':
                    return b.safetyScore - a.safetyScore;
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'age':
                    return a.age - b.age;
                case 'reports':
                    return b.reports - a.reports;
                default:
                    return 0;
            }
        });

        setFilteredGames(result);
    };

    const getActiveFilterCount = () => {
        let count = 0;
        if (filters.ageRange) count++;
        if (filters.platforms.length > 0) count += filters.platforms.length;
        if (filters.excludeRisks.length > 0) count += filters.excludeRisks.length;
        if (filters.islamicOnly) count++;
        if (filters.minSafetyScore > 0) count++;
        return count;
    };

    const toggleArrayFilter = (key, value) => {
        setTempFilters(prev => ({
            ...prev,
            [key]: prev[key].includes(value)
                ? prev[key].filter(item => item !== value)
                : [...prev[key], value]
        }));
    };

    const applyFiltersFromModal = () => {
        setFilters(tempFilters);
        setShowFilterModal(false);
    };

    const clearAllFilters = () => {
        const emptyFilters = {
            ageRange: null,
            platforms: [],
            excludeRisks: [],
            islamicOnly: false,
            minSafetyScore: 0,
        };
        setTempFilters(emptyFilters);
        setFilters(emptyFilters);
    };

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

    const getTopRisks = (risks) => {
        return Object.entries(risks)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
    };

    const riskLabels = {
        violence: 'Violence',
        predatory: 'Predatory',
        sexual: 'Sexual',
        bullying: 'Bullying',
        scams: 'Scams',
        hate: 'Hate Speech',
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn}>
                        <Text style={styles.backBtnText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>🎮 Browse Games</Text>
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search games..."
                        placeholderTextColor="#9CA3AF"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Filter/Sort Bar */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.filterBar}
                >
                    <TouchableOpacity
                        style={[styles.filterBtn, getActiveFilterCount() > 0 && styles.filterBtnActive]}
                        onPress={() => setShowFilterModal(true)}
                    >
                        <Text style={[styles.filterBtnText, getActiveFilterCount() > 0 && styles.filterBtnTextActive]}>
                            ⚙️ Filters
                        </Text>
                        {getActiveFilterCount() > 0 && (
                            <View style={styles.filterBadge}>
                                <Text style={styles.filterBadgeText}>{getActiveFilterCount()}</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.filterBtn, filters.islamicOnly && styles.filterBtnActive]}
                        onPress={() => setFilters(prev => ({ ...prev, islamicOnly: !prev.islamicOnly }))}
                    >
                        <Text style={[styles.filterBtnText, filters.islamicOnly && styles.filterBtnTextActive]}>
                            🕌 Shariah
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.filterBtn, filters.minSafetyScore === 7 && styles.filterBtnActive]}
                        onPress={() => setFilters(prev => ({
                            ...prev,
                            minSafetyScore: prev.minSafetyScore === 7 ? 0 : 7
                        }))}
                    >
                        <Text style={[styles.filterBtnText, filters.minSafetyScore === 7 && styles.filterBtnTextActive]}>
                            🛡️ Safe Only
                        </Text>
                    </TouchableOpacity>
                </ScrollView>

                {/* Results Header */}
                <View style={styles.resultsHeader}>
                    <Text style={styles.resultsCount}>
                        Showing {filteredGames.length} games
                    </Text>
                    <TouchableOpacity style={styles.sortButton} onPress={() => {
                        // Cycle through sort options
                        const sorts = ['safety', 'name', 'age', 'reports'];
                        const currentIndex = sorts.indexOf(sortBy);
                        setSortBy(sorts[(currentIndex + 1) % sorts.length]);
                    }}>
                        <Text style={styles.sortButtonText}>
                            {sortBy === 'safety' && '🛡️ Safety'}
                            {sortBy === 'name' && '🔤 Name'}
                            {sortBy === 'age' && '📅 Age'}
                            {sortBy === 'reports' && '📊 Reports'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Game Cards */}
                {filteredGames.map(game => {
                    const topRisks = getTopRisks(game.risks);
                    const scoreColor = getScoreColor(game.safetyScore);

                    return (
                        <TouchableOpacity key={game.id} style={styles.gameCard}>
                            <View style={styles.gameCardHeader}>
                                <View style={styles.gameInfo}>
                                    <Text style={styles.gameEmoji}>{game.emoji}</Text>
                                    <Text style={styles.gameName}>{game.name}</Text>
                                    <View style={styles.gameMeta}>
                                        <Text style={styles.gameMetaText}>
                                            Age {game.ageLabel} • {game.price}
                                        </Text>
                                        <Text style={styles.gameMetaText}>
                                            {game.platforms.join(', ')}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.safetyScore}>
                                    <Text style={[styles.scoreLarge, { color: scoreColor }]}>
                                        {game.safetyScore}
                                    </Text>
                                    <Text style={[styles.scoreLabel, { color: scoreColor }]}>
                                        {game.safetyScore >= 7 ? 'SAFE' : game.safetyScore >= 5 ? 'MODERATE' : 'HIGH RISK'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.riskBadges}>
                                {topRisks.map(([risk, value]) => {
                                    const color = getRiskColor(value);
                                    return (
                                        <View
                                            key={risk}
                                            style={[
                                                styles.riskBadge,
                                                { backgroundColor: color + '20', borderColor: color }
                                            ]}
                                        >
                                            <Text style={[styles.riskBadgeText, { color }]}>
                                                {riskLabels[risk]}: {value}%
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>

                            <View style={[
                                styles.islamicBadge,
                                game.islamicRating === 'compliant' ? styles.islamicCompliant : styles.islamicGuidance
                            ]}>
                                <Text style={[
                                    styles.islamicBadgeText,
                                    { color: game.islamicRating === 'compliant' ? '#059669' : '#D97706' }
                                ]}>
                                    {game.islamicRating === 'compliant' ? '✓ Shariah Compliant' : '⚠️ Requires Guidance'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}

                {filteredGames.length === 0 && (
                    <View style={styles.noResults}>
                        <Text style={styles.noResultsText}>😔 No games found</Text>
                        <Text style={styles.noResultsSubtext}>Try adjusting your filters</Text>
                    </View>
                )}

                <View style={{ height: 30 }} />
            </ScrollView>

            {/* Filter Modal */}
            <Modal
                visible={showFilterModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowFilterModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>⚙️ Filter Games</Text>
                                <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                                    <Text style={styles.modalClose}>✕</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Age Filter */}
                            <View style={styles.filterSection}>
                                <Text style={styles.filterSectionTitle}>📅 AGE APPROPRIATENESS</Text>
                                <View style={styles.filterChips}>
                                    {['3-7', '8-12', '13-16', '17+'].map(age => (
                                        <TouchableOpacity
                                            key={age}
                                            style={[
                                                styles.filterChip,
                                                tempFilters.ageRange === age && styles.filterChipSelected
                                            ]}
                                            onPress={() => setTempFilters(prev => ({
                                                ...prev,
                                                ageRange: prev.ageRange === age ? null : age
                                            }))}
                                        >
                                            <Text style={[
                                                styles.filterChipText,
                                                tempFilters.ageRange === age && styles.filterChipTextSelected
                                            ]}>
                                                {age} years
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Platform Filter */}
                            <View style={styles.filterSection}>
                                <Text style={styles.filterSectionTitle}>📱 PLATFORM</Text>
                                <View style={styles.filterChips}>
                                    {[{ label: '📱 Mobile', value: 'Mobile' }, { label: '💻 PC', value: 'PC' }, { label: '🎮 Console', value: 'Console' }].map(platform => (
                                        <TouchableOpacity
                                            key={platform.value}
                                            style={[
                                                styles.filterChip,
                                                tempFilters.platforms.includes(platform.value) && styles.filterChipSelected
                                            ]}
                                            onPress={() => toggleArrayFilter('platforms', platform.value)}
                                        >
                                            <Text style={[
                                                styles.filterChipText,
                                                tempFilters.platforms.includes(platform.value) && styles.filterChipTextSelected
                                            ]}>
                                                {platform.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Exclude Risks */}
                            <View style={styles.filterSection}>
                                <Text style={styles.filterSectionTitle}>⚠️ EXCLUDE THESE RISKS</Text>
                                <View style={styles.filterChips}>
                                    {[
                                        { label: '⚔️ Violence', value: 'violence' },
                                        { label: '🚨 Predatory', value: 'predatory' },
                                        { label: '🔞 Sexual', value: 'sexual' },
                                        { label: '😢 Bullying', value: 'bullying' },
                                        { label: '💰 Scams', value: 'scams' },
                                    ].map(risk => (
                                        <TouchableOpacity
                                            key={risk.value}
                                            style={[
                                                styles.filterChip,
                                                tempFilters.excludeRisks.includes(risk.value) && styles.filterChipSelected
                                            ]}
                                            onPress={() => toggleArrayFilter('excludeRisks', risk.value)}
                                        >
                                            <Text style={[
                                                styles.filterChipText,
                                                tempFilters.excludeRisks.includes(risk.value) && styles.filterChipTextSelected
                                            ]}>
                                                {risk.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Actions */}
                            <View style={styles.filterActions}>
                                <TouchableOpacity style={styles.filterClear} onPress={clearAllFilters}>
                                    <Text style={styles.filterClearText}>Clear All</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.filterApply} onPress={applyFiltersFromModal}>
                                    <Text style={styles.filterApplyText}>Apply Filters</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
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
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 16,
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
    filterBar: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 20,
        marginRight: 8,
    },
    filterBtnActive: {
        backgroundColor: '#EFF6FF',
        borderColor: '#3B82F6',
    },
    filterBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    filterBtnTextActive: {
        color: '#3B82F6',
    },
    filterBadge: {
        backgroundColor: '#3B82F6',
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        marginLeft: 6,
    },
    filterBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    resultsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    resultsCount: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    sortButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 8,
    },
    sortButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
    },
    gameCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    gameCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    gameInfo: {
        flex: 1,
    },
    gameEmoji: {
        fontSize: 32,
        marginBottom: 8,
    },
    gameName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 4,
    },
    gameMeta: {
        gap: 4,
    },
    gameMetaText: {
        fontSize: 12,
        color: '#6B7280',
    },
    safetyScore: {
        alignItems: 'flex-end',
    },
    scoreLarge: {
        fontSize: 32,
        fontWeight: '800',
        marginBottom: 4,
    },
    scoreLabel: {
        fontSize: 11,
        fontWeight: '700',
    },
    riskBadges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 12,
    },
    riskBadge: {
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 12,
        borderWidth: 1,
    },
    riskBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    islamicBadge: {
        alignSelf: 'flex-start',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
    },
    islamicCompliant: {
        backgroundColor: '#DEF7EC',
    },
    islamicGuidance: {
        backgroundColor: '#FEF3C7',
    },
    islamicBadgeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    noResults: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    noResultsText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#374151',
        marginBottom: 8,
    },
    noResultsSubtext: {
        fontSize: 14,
        color: '#6B7280',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    modalClose: {
        fontSize: 24,
        color: '#6B7280',
    },
    filterSection: {
        marginBottom: 24,
    },
    filterSectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#6B7280',
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    filterChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    filterChip: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        backgroundColor: '#FFFFFF',
    },
    filterChipSelected: {
        backgroundColor: '#EFF6FF',
        borderColor: '#3B82F6',
    },
    filterChipText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    filterChipTextSelected: {
        color: '#3B82F6',
    },
    filterActions: {
        flexDirection: 'row',
        gap: 12,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    filterClear: {
        flex: 1,
        padding: 14,
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        alignItems: 'center',
    },
    filterClearText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
    },
    filterApply: {
        flex: 2,
        padding: 14,
        backgroundColor: '#3B82F6',
        borderRadius: 12,
        alignItems: 'center',
    },
    filterApplyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});