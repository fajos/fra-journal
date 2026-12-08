import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../components/AppText';
import { JournalState, LifeArea } from '../types/journal';
import { useTheme } from '../context/ThemeContext';
import { hapticFeedback } from '../services/hapticsService';
import { ChevronLeft } from 'lucide-react-native';
import { GoalBreakdownScreen } from './GoalBreakdownScreen';
import { QuarterPlanScreen } from './QuarterPlanScreen';
import { MonthPlanScreen } from './MonthPlanScreen';
import { WeekPlanScreen } from './WeekPlanScreen';

export type WorkspaceSubTab = 'breakdown' | 'quarters' | 'months' | 'week';

interface GoalWorkspaceScreenProps {
  state: JournalState;
  onUpdateState: (newState: JournalState) => void;
  selectedArea: LifeArea;
  onSelectArea: (area: LifeArea) => void;
  selectedQuarter: 1 | 2 | 3 | 4;
  onSelectQuarter: (q: 1 | 2 | 3 | 4) => void;
  selectedMonth: number;
  onSelectMonth: (m: number) => void;
  selectedWeek: number;
  onSelectWeek: (w: number) => void;
  subTab: WorkspaceSubTab;
  onChangeSubTab: (tab: WorkspaceSubTab) => void;
  onBackToGoals: () => void;
  onNavigateToReview: (area: LifeArea, month: number) => void;
}

export const GoalWorkspaceScreen: React.FC<GoalWorkspaceScreenProps> = ({
  state,
  onUpdateState,
  selectedArea,
  onSelectArea,
  selectedQuarter,
  onSelectQuarter,
  selectedMonth,
  onSelectMonth,
  selectedWeek,
  onSelectWeek,
  subTab,
  onChangeSubTab,
  onBackToGoals,
  onNavigateToReview,
}) => {
  const { theme } = useTheme();

  const segments: { key: WorkspaceSubTab; label: string }[] = [
    { key: 'breakdown', label: 'Vision' },
    { key: 'quarters', label: 'Quarters' },
    { key: 'months', label: 'Months' },
    { key: 'week', label: 'Weeks' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Compact Workspace Top Bar */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: theme.colors.cardBackground,
            borderBottomColor: theme.colors.cardBorder,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => {
              hapticFeedback.selection();
              onBackToGoals();
            }}
            style={[styles.backBtn, { backgroundColor: theme.colors.primaryLight }]}
            hitSlop={8}
          >
            <ChevronLeft size={16} color={theme.colors.primary} />
            <Text style={[styles.backText, { color: theme.colors.primary }]}>Goals</Text>
          </Pressable>
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              {
                color: theme.colors.textDark,
                fontFamily: theme.typography.fontFamilySerif,
              },
            ]}
          >
            {selectedArea}
          </Text>
        </View>

        {/* 4-Way Segmented Control */}
        <View
          style={[
            styles.segmentTrack,
            {
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.cardBorder,
            },
          ]}
        >
          {segments.map((seg) => {
            const active = subTab === seg.key;
            return (
              <Pressable
                key={seg.key}
                onPress={() => {
                  hapticFeedback.selection();
                  onChangeSubTab(seg.key);
                }}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: theme.colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.segmentLabel,
                    { color: active ? '#FFFFFF' : theme.colors.textMuted },
                    active && styles.segmentLabelActive,
                  ]}
                >
                  {seg.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Active Inner Screen */}
      <View style={styles.content}>
        {subTab === 'breakdown' && (
          <GoalBreakdownScreen
            state={state}
            onUpdateState={onUpdateState}
            selectedArea={selectedArea}
            onSelectArea={onSelectArea}
            onNavigateToQuarter={(area, q) => {
              onSelectArea(area);
              onSelectQuarter(q);
              onChangeSubTab('quarters');
            }}
          />
        )}
        {subTab === 'quarters' && (
          <QuarterPlanScreen
            state={state}
            onUpdateState={onUpdateState}
            selectedArea={selectedArea}
            onSelectArea={onSelectArea}
            selectedQuarter={selectedQuarter}
            onSelectQuarter={onSelectQuarter}
            onSelectMonth={(area, m) => {
              onSelectArea(area);
              onSelectMonth(m);
              onChangeSubTab('months');
            }}
          />
        )}
        {subTab === 'months' && (
          <MonthPlanScreen
            state={state}
            onUpdateState={onUpdateState}
            selectedArea={selectedArea}
            onSelectArea={onSelectArea}
            selectedMonth={selectedMonth}
            onSelectMonth={onSelectMonth}
            onNavigateToWeek={(area, m, w) => {
              onSelectArea(area);
              onSelectMonth(m);
              onSelectWeek(w);
              onChangeSubTab('week');
            }}
            onNavigateToReview={(area, m) => onNavigateToReview(area, m)}
          />
        )}
        {subTab === 'week' && (
          <WeekPlanScreen
            state={state}
            onUpdateState={onUpdateState}
            selectedArea={selectedArea}
            onSelectArea={onSelectArea}
            selectedMonth={selectedMonth}
            onSelectMonth={onSelectMonth}
            selectedWeek={selectedWeek}
            onSelectWeek={onSelectWeek}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 2,
  },
  backText: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  segmentLabelActive: {
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
});
