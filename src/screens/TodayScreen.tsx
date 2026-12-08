import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text, TextInput } from '../components/AppText';
import { JournalState, LifeArea, LIFE_AREAS, ChecklistItem } from '../types/journal';
import { useTheme } from '../context/ThemeContext';
import { MONTH_NAMES, getWeeksForMonth, updateGoalWeek } from '../storage/journalStorage';
import { hapticFeedback } from '../services/hapticsService';
import {
  Check,
  Plus,
  Star,
  ArrowRight,
  Calendar,
  Sparkles,
  CheckCircle2,
  Target,
  ChevronRight,
} from 'lucide-react-native';

interface TodayScreenProps {
  state: JournalState;
  userName?: string;
  onUpdateState: (newState: JournalState) => void;
  onOpenGoal: (area: LifeArea, subTab?: 'breakdown' | 'quarters' | 'months' | 'week') => void;
  onNavigateToGoals: () => void;
  onNavigateToPlanner: (subTab?: 'week' | 'month' | 'review') => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({
  state,
  userName,
  onUpdateState,
  onOpenGoal,
  onNavigateToGoals,
  onNavigateToPlanner,
}) => {
  const { theme } = useTheme();
  const [quickTask, setQuickTask] = useState('');

  const allAreas = Array.from(
    new Set([
      ...LIFE_AREAS.map((a) => a.key),
      ...(state.customAreas || []),
      ...Object.keys(state.goals || {}),
    ])
  ) as LifeArea[];

  const [quickArea, setQuickArea] = useState<LifeArea>(allAreas[0] || 'Personal growth');

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const weeksInMonth = getWeeksForMonth(state.year, currentMonth);
  const currentWeekIdx = Math.min(Math.max(1, Math.ceil(now.getDate() / 7)), weeksInMonth.length);

  const greeting = (() => {
    const hr = now.getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  const firstName = userName ? userName.trim().split(/\s+/)[0] : 'Friend';
  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const definedGoalsCount = allAreas.filter((area) => Boolean(state.goals[area]?.text?.trim())).length;
  const topThreeGoals = allAreas.filter((area) => Boolean(state.goals[area]?.isTopThree));
  const fallbackGoals = allAreas.filter((area) => Boolean(state.goals[area]?.text?.trim())).slice(0, 3);
  const spotlightGoals = topThreeGoals.length > 0 ? topThreeGoals : fallbackGoals;

  // Gather all weekly priorities across every life area for the current week
  const unifiedPriorities: { area: LifeArea; item: ChecklistItem }[] = [];
  for (const area of allAreas) {
    const g = state.goals[area];
    const wPlan = g?.monthPlans?.[currentMonth]?.weeks?.[currentWeekIdx];
    if (wPlan?.topPriorities?.length) {
      for (const item of wPlan.topPriorities) {
        if (item.text?.trim()) {
          unifiedPriorities.push({ area, item });
        }
      }
    }
  }

  const completedCount = unifiedPriorities.filter((p) => p.item.completed).length;

  const handleTogglePriority = (area: LifeArea, itemId: string) => {
    hapticFeedback.selection();
    const g = state.goals[area];
    const wPlan = g?.monthPlans?.[currentMonth]?.weeks?.[currentWeekIdx];
    if (!wPlan) return;
    const updated = wPlan.topPriorities.map((it) =>
      it.id === itemId ? { ...it, completed: !it.completed } : it
    );
    onUpdateState(updateGoalWeek(state, area, currentMonth, currentWeekIdx, { topPriorities: updated }));
  };

  const handleQuickAdd = () => {
    const trimmed = quickTask.trim();
    if (!trimmed) return;
    hapticFeedback.medium();
    const targetArea = state.goals[quickArea] ? quickArea : allAreas[0] || 'Personal growth';
    const g = state.goals[targetArea];
    const existing = g?.monthPlans?.[currentMonth]?.weeks?.[currentWeekIdx]?.topPriorities || [];
    const cleaned = existing.filter((it) => it.text.trim() !== '');
    const newItem: ChecklistItem = {
      id: `qt_${Date.now()}`,
      text: trimmed,
      completed: false,
    };
    onUpdateState(
      updateGoalWeek(state, targetArea, currentMonth, currentWeekIdx, {
        topPriorities: [...cleaned, newItem],
      })
    );
    setQuickTask('');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Greeting Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.colors.cardBackground,
              borderColor: theme.colors.cardBorder,
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            <Text style={[styles.dateLabel, { color: theme.colors.primary }]}>
              {dateLabel.toUpperCase()}
            </Text>
            <View style={[styles.yearBadge, { backgroundColor: theme.colors.primaryLight }]}>
              <Text style={[styles.yearBadgeText, { color: theme.colors.primary }]}>
                {state.year}
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.greetingTitle,
              {
                color: theme.colors.textDark,
                fontFamily: theme.typography.fontFamilySerif,
              },
            ]}
          >
            {greeting}, {firstName}
          </Text>
          <Text style={[styles.greetingSub, { color: theme.colors.textMuted }]}>
            Focus on what moves the needle today. Small consistent steps compound.
          </Text>

          {/* 3 Compact Stat Pills */}
          <View style={styles.statsRow}>
            <Pressable
              onPress={onNavigateToGoals}
              style={[styles.statPill, { backgroundColor: theme.colors.background, borderColor: theme.colors.cardBorder }]}
            >
              <Text style={[styles.statValue, { color: theme.colors.textDark }]}>
                {definedGoalsCount}/{allAreas.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Goals Set</Text>
            </Pressable>

            <Pressable
              onPress={onNavigateToGoals}
              style={[styles.statPill, { backgroundColor: theme.colors.background, borderColor: theme.colors.cardBorder }]}
            >
              <Text style={[styles.statValue, { color: theme.colors.accentGold }]}>
                {topThreeGoals.length}/3
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Top Focus</Text>
            </Pressable>

            <Pressable
              onPress={() => onNavigateToPlanner('week')}
              style={[styles.statPill, { backgroundColor: theme.colors.background, borderColor: theme.colors.cardBorder }]}
            >
              <Text style={[styles.statValue, { color: theme.colors.success }]}>
                {completedCount}/{unifiedPriorities.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>This Week</Text>
            </Pressable>
          </View>
        </View>

        {/* Quick Capture Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.cardBackground,
              borderColor: theme.colors.cardBorder,
            },
          ]}
        >
          <Text style={[styles.sectionEyebrow, { color: theme.colors.textMuted }]}>
            QUICK ADD TO THIS WEEK
          </Text>
          <View style={styles.quickInputRow}>
            <TextInput
              value={quickTask}
              onChangeText={setQuickTask}
              onSubmitEditing={handleQuickAdd}
              placeholder="Add a priority (e.g. Read 20 pages)..."
              placeholderTextColor={theme.colors.textLight}
              style={[
                styles.quickInput,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.cardBorder,
                  color: theme.colors.textDark,
                },
              ]}
            />
            <Pressable
              onPress={handleQuickAdd}
              style={[styles.quickAddBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Plus size={18} color="#FFFFFF" />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.areaChipsRow}
          >
            {allAreas.map((area) => {
              const selected = quickArea === area;
              return (
                <Pressable
                  key={area}
                  onPress={() => {
                    hapticFeedback.selection();
                    setQuickArea(area);
                  }}
                  style={[
                    styles.areaChip,
                    {
                      backgroundColor: selected ? theme.colors.primary : theme.colors.background,
                      borderColor: selected ? theme.colors.primary : theme.colors.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.areaChipText,
                      { color: selected ? '#FFFFFF' : theme.colors.textMuted },
                    ]}
                  >
                    {area}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Unified This Week's Priorities */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.cardBackground,
              borderColor: theme.colors.cardBorder,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View>
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: theme.colors.textDark,
                    fontFamily: theme.typography.fontFamilySerif,
                  },
                ]}
              >
                This Week&apos;s Priorities
              </Text>
              <Text style={[styles.sectionSub, { color: theme.colors.textMuted }]}>
                {MONTH_NAMES[currentMonth - 1]} • Week {currentWeekIdx} • All Life Areas
              </Text>
            </View>
            <Pressable
              onPress={() => onNavigateToPlanner('week')}
              style={[styles.linkPill, { backgroundColor: theme.colors.primaryLight }]}
            >
              <Text style={[styles.linkPillText, { color: theme.colors.primary }]}>Planner</Text>
              <ChevronRight size={13} color={theme.colors.primary} />
            </Pressable>
          </View>

          {unifiedPriorities.length > 0 ? (
            <View style={styles.taskList}>
              {unifiedPriorities.map(({ area, item }) => (
                <Pressable
                  key={`${area}_${item.id}`}
                  onPress={() => handleTogglePriority(area, item.id)}
                  style={[
                    styles.taskRow,
                    {
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.cardBorder,
                      opacity: item.completed ? 0.6 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        borderColor: item.completed ? theme.colors.primary : theme.colors.checkboxBorder,
                        backgroundColor: item.completed ? theme.colors.primary : 'transparent',
                      },
                    ]}
                  >
                    {item.completed && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                  <View style={styles.taskBody}>
                    <Text
                      style={[
                        styles.taskText,
                        { color: theme.colors.textDark },
                        item.completed && styles.taskCompleted,
                      ]}
                    >
                      {item.text}
                    </Text>
                    <Text style={[styles.taskAreaTag, { color: theme.colors.primary }]}>
                      {area}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <CheckCircle2 size={28} color={theme.colors.textLight} />
              <Text style={[styles.emptyTitle, { color: theme.colors.textDark }]}>
                No priorities scheduled yet
              </Text>
              <Text style={[styles.emptySub, { color: theme.colors.textMuted }]}>
                Use the quick-add box above or run AI Goal Breakdown on any goal to fill your weekly plan.
              </Text>
            </View>
          )}
        </View>

        {/* Top 3 Annual Focus Spotlight */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.cardBackground,
              borderColor: theme.colors.cardBorder,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View style={styles.rowCenter}>
              <Star size={16} color={theme.colors.accentGold} fill={theme.colors.accentGold} />
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: theme.colors.textDark,
                    fontFamily: theme.typography.fontFamilySerif,
                    marginLeft: 6,
                  },
                ]}
              >
                Top Focus Goals
              </Text>
            </View>
            <Pressable onPress={onNavigateToGoals}>
              <Text style={[styles.textLink, { color: theme.colors.primary }]}>See All</Text>
            </Pressable>
          </View>

          {spotlightGoals.length > 0 ? (
            <View style={styles.spotlightList}>
              {spotlightGoals.map((area) => {
                const g = state.goals[area];
                return (
                  <Pressable
                    key={area}
                    onPress={() => onOpenGoal(area, 'breakdown')}
                    style={[
                      styles.spotlightItem,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.cardBorder,
                      },
                    ]}
                  >
                    <View style={styles.spotlightHeader}>
                      <View style={styles.rowCenter}>
                        <Target size={14} color={theme.colors.primary} />
                        <Text style={[styles.spotlightArea, { color: theme.colors.primary }]}>
                          {area}
                        </Text>
                      </View>
                      <ArrowRight size={14} color={theme.colors.textMuted} />
                    </View>
                    <Text
                      numberOfLines={2}
                      style={[styles.spotlightText, { color: theme.colors.textDark }]}
                    >
                      {g?.text || 'Tap to define your vision and milestones...'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Pressable
              onPress={onNavigateToGoals}
              style={[styles.ctaButton, { backgroundColor: theme.colors.primary }]}
            >
              <Sparkles size={15} color="#FFFFFF" />
              <Text style={styles.ctaButtonText}>Set Your {state.year} Goals</Text>
            </Pressable>
          )}
        </View>

        {/* Month-in-Review Quick Shortcut */}
        <Pressable
          onPress={() => onNavigateToPlanner('review')}
          style={[
            styles.reviewShortcut,
            {
              backgroundColor: theme.colors.cardBackground,
              borderColor: theme.colors.cardBorder,
            },
          ]}
        >
          <View style={[styles.reviewIconBox, { backgroundColor: theme.colors.primaryLight }]}>
            <Calendar size={18} color={theme.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.reviewTitle, { color: theme.colors.textDark }]}>
              {MONTH_NAMES[currentMonth - 1]} in Review
            </Text>
            <Text style={[styles.reviewSub, { color: theme.colors.textMuted }]}>
              Capture wins, lessons learned, and gratitude
            </Text>
          </View>
          <ArrowRight size={16} color={theme.colors.textMuted} />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  yearBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  yearBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  greetingTitle: {
    fontSize: 25,
    fontWeight: '700',
    marginBottom: 4,
  },
  greetingSub: {
    fontSize: 13,
    lineHeight: 19,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  statPill: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  quickInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  quickInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  quickAddBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  areaChipsRow: {
    gap: 6,
    marginTop: 10,
    paddingBottom: 2,
  },
  areaChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  areaChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  linkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 2,
  },
  linkPillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  taskList: {
    gap: 8,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  taskBody: {
    flex: 1,
  },
  taskText: {
    fontSize: 13.5,
    fontWeight: '500',
    lineHeight: 19,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
  },
  taskAreaTag: {
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
    maxWidth: 280,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textLink: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  spotlightList: {
    gap: 8,
  },
  spotlightItem: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  spotlightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spotlightArea: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  spotlightText: {
    fontSize: 13,
    lineHeight: 18,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  reviewShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  reviewIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  reviewSub: {
    fontSize: 12,
    marginTop: 2,
  },
});
