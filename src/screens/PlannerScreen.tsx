import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../components/AppText';
import { JournalState, LifeArea } from '../types/journal';
import { useTheme } from '../context/ThemeContext';
import { hapticFeedback } from '../services/hapticsService';
import { WeekPlanScreen } from './WeekPlanScreen';
import { MonthPlanScreen } from './MonthPlanScreen';
import { MonthReviewScreen } from './MonthReviewScreen';

export type PlannerSubTab = 'week' | 'month' | 'review';

interface PlannerScreenProps {
  state: JournalState;
  onUpdateState: (newState: JournalState) => void;
  selectedArea: LifeArea;
  onSelectArea: (area: LifeArea) => void;
  selectedMonth: number;
  onSelectMonth: (m: number) => void;
  selectedWeek: number;
  onSelectWeek: (w: number) => void;
  subTab: PlannerSubTab;
  onChangeSubTab: (tab: PlannerSubTab) => void;
}

export const PlannerScreen: React.FC<PlannerScreenProps> = ({
  state,
  onUpdateState,
  selectedArea,
  onSelectArea,
  selectedMonth,
  onSelectMonth,
  selectedWeek,
  onSelectWeek,
  subTab,
  onChangeSubTab,
}) => {
  const { theme } = useTheme();

  const segments: { key: PlannerSubTab; label: string }[] = [
    { key: 'week', label: 'Weekly' },
    { key: 'month', label: 'Monthly' },
    { key: 'review', label: 'Review' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: theme.colors.cardBackground,
            borderBottomColor: theme.colors.cardBorder,
          },
        ]}
      >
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

      <View style={styles.content}>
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
        {subTab === 'month' && (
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
            onNavigateToReview={(area, m) => {
              onSelectArea(area);
              onSelectMonth(m);
              onChangeSubTab('review');
            }}
          />
        )}
        {subTab === 'review' && (
          <MonthReviewScreen
            state={state}
            onUpdateState={onUpdateState}
            selectedArea={selectedArea}
            onSelectArea={onSelectArea}
            selectedMonth={selectedMonth}
            onSelectMonth={onSelectMonth}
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
    paddingVertical: 10,
    borderBottomWidth: 1,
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
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  segmentLabelActive: {
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
});
