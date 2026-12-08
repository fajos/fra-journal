import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Text, TextInput } from './AppText';
import { Sparkles, X, Check, Brain, Key, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { LifeArea } from '../types/journal';
import {
  DecomposedPlan,
  decomposeGoal,
  CURRENCY_OPTIONS,
  CurrencyCode,
  getDefaultCurrency,
} from '../services/aiDecomposeService';
import { hapticFeedback } from '../services/hapticsService';

interface AiDecomposeModalProps {
  visible: boolean;
  onClose: () => void;
  area: LifeArea;
  initialGoalText: string;
  year: number;
  isPro?: boolean;
  onUpgrade?: () => void;
  onApply: (plan: DecomposedPlan) => void;
}

export const AiDecomposeModal: React.FC<AiDecomposeModalProps> = ({
  visible,
  onClose,
  area,
  initialGoalText,
  year,
  isPro = false,
  onUpgrade,
  onApply,
}) => {
  const { theme } = useTheme();
  const [goalText, setGoalText] = useState(initialGoalText);
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<DecomposedPlan | null>(null);

  useEffect(() => {
    setGoalText(initialGoalText);
    setPlan(null);
    if (visible) {
      getDefaultCurrency().then(setCurrency).catch(() => {});
    }
  }, [visible, initialGoalText]);

  const handleRun = async () => {
    if (!goalText.trim()) return;
    hapticFeedback.medium();
    setLoading(true);
    setPlan(null);

    try {
      const res = await decomposeGoal(area, goalText, year, currency);
      setPlan(res);
      hapticFeedback.success();
    } catch {
      hapticFeedback.error();
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!plan) return;
    try {
      hapticFeedback.success();
      onApply(plan);
      onClose();
    } catch (err) {
      console.error('Failed to apply decomposition:', err);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.cardBackground,
              borderColor: theme.colors.cardBorder,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Sparkles size={18} color="#D97706" />
              <Text
                style={[
                  styles.title,
                  { color: theme.colors.textDark, fontFamily: theme.typography.fontFamilySerif },
                ]}
              >
                Intelligent Goal Decomposition
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <X size={18} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Area Badge */}
            <View style={styles.metaRow}>
              <View style={[styles.areaBadge, { backgroundColor: theme.colors.primaryLight }]}>
                <Text style={[styles.areaBadgeText, { color: theme.colors.primary }]}>{area}</Text>
              </View>
              <Text style={[styles.yearText, { color: theme.colors.textMuted }]}>Target: {year}</Text>
            </View>

            {/* Goal Input */}
            <Text style={[styles.label, { color: theme.colors.textDark }]}>Yearly Goal Statement</Text>
            <TextInput
              value={goalText}
              onChangeText={setGoalText}
              placeholder="Enter your goal (e.g. Run a half marathon under 2 hours)..."
              placeholderTextColor={theme.colors.textLight}
              multiline
              numberOfLines={2}
              style={[
                styles.goalInput,
                {
                  color: theme.colors.textDark,
                  backgroundColor: theme.colors.primaryLight,
                  borderColor: theme.colors.cardBorder,
                },
              ]}
            />

            {/* Currency Selector for Money-Related Goals */}
            <Text style={[styles.label, { color: theme.colors.textDark, marginTop: 10 }]}>
              Currency (for income, business &amp; savings goals)
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6, paddingBottom: 4 }}
            >
              {CURRENCY_OPTIONS.map((c) => {
                const selected = currency === c.code;
                return (
                  <Pressable
                    key={c.code}
                    onPress={() => {
                      hapticFeedback.selection();
                      setCurrency(c.code);
                    }}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 10,
                      borderWidth: 1,
                      backgroundColor: selected ? theme.colors.primary : theme.colors.background,
                      borderColor: selected ? theme.colors.primary : theme.colors.cardBorder,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11.5,
                        fontWeight: '700',
                        color: selected ? '#FFFFFF' : theme.colors.textDark,
                      }}
                    >
                      {c.symbol} {c.code}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* AI Engine Status Badge */}
            <View
              style={[
                styles.engineBadgeBox,
                { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.cardBorder },
              ]}
            >
              <Brain size={15} color="#D97706" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.engineBadgeTitle, { color: theme.colors.textDark }]}>
                  Intelligent Cascading Decomposition
                </Text>
                <Text style={[styles.engineBadgeSub, { color: theme.colors.textMuted }]}>
                  Intelligently plans quarterly milestones, monthly targets &amp; weekly actions
                </Text>
              </View>
            </View>

            {/* Trigger Button or Pro Upgrade Lock */}
            {!isPro ? (
              <View
                style={[
                  styles.proLockContainer,
                  {
                    backgroundColor: theme.isDark ? '#2E1518' : '#FEF3C7',
                    borderColor: '#F59E0B',
                  },
                ]}
              >
                <View style={styles.proLockHeader}>
                  <Sparkles size={16} color="#D97706" />
                  <Text style={[styles.proLockTitle, { color: '#B45309' }]}>
                    FRA Journal Pro Feature
                  </Text>
                </View>
                <Text style={[styles.proLockDesc, { color: theme.isDark ? '#FDE68A' : '#78350F' }]}>
                  Intelligent cascading AI decomposition automatically plans your quarterly milestones, monthly targets, and weekly action items for {year}.
                </Text>
                <Pressable
                  onPress={() => {
                    hapticFeedback.selection();
                    onUpgrade?.();
                  }}
                  style={[styles.proUpgradeBtn, { backgroundColor: '#D97706' }]}
                >
                  <Sparkles size={15} color="#FFFFFF" />
                  <Text style={styles.proUpgradeBtnText}>
                    Unlock with FRA Journal Pro ($6.99/yr)
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={handleRun}
                disabled={loading || !goalText.trim()}
                style={[
                  styles.runBtn,
                  { backgroundColor: theme.colors.primary, opacity: loading || !goalText.trim() ? 0.6 : 1 },
                ]}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Sparkles size={15} color="#FFFFFF" />
                )}
                <Text style={styles.runBtnText}>
                  {loading ? 'Decomposing Goal...' : 'Auto-Decompose into Quarters, Months & Weeks'}
                </Text>
              </Pressable>
            )}

            {/* Plan Preview */}
            {plan && (
              <View
                style={[
                  styles.previewBox,
                  {
                    backgroundColor: theme.colors.primaryLight,
                    borderColor: theme.colors.cardBorder,
                  },
                ]}
              >
                <View style={styles.previewHeader}>
                  <Text style={[styles.previewTitle, { color: theme.colors.primary }]}>
                    Generated Plan Preview
                  </Text>
                </View>

                {/* Why It Matters */}
                <Text style={[styles.previewSectionLabel, { color: theme.colors.textDark }]}>
                  Why It Matters
                </Text>
                <Text style={[styles.previewBodyText, { color: theme.colors.textMuted }]}>
                  {plan.whyItMatters}
                </Text>

                {/* Milestones */}
                <Text style={[styles.previewSectionLabel, { color: theme.colors.textDark, marginTop: 10 }]}>
                  Quarterly Milestones
                </Text>
                <View style={styles.milestoneGrid}>
                  <Text style={[styles.milestoneItem, { color: theme.colors.textDark }]}>
                    <Text style={{ fontWeight: '700' }}>Q1: </Text>{plan.milestones?.q1}
                  </Text>
                  <Text style={[styles.milestoneItem, { color: theme.colors.textDark }]}>
                    <Text style={{ fontWeight: '700' }}>Q2: </Text>{plan.milestones?.q2}
                  </Text>
                  <Text style={[styles.milestoneItem, { color: theme.colors.textDark }]}>
                    <Text style={{ fontWeight: '700' }}>Q3: </Text>{plan.milestones?.q3}
                  </Text>
                  <Text style={[styles.milestoneItem, { color: theme.colors.textDark }]}>
                    <Text style={{ fontWeight: '700' }}>Q4: </Text>{plan.milestones?.q4}
                  </Text>
                </View>

                {/* 52-Week Coverage Badge */}
                <View style={[styles.coverageBadge, { backgroundColor: '#10B98115', borderColor: '#10B98140' }]}>
                  <Check size={14} color="#10B981" />
                  <Text style={[styles.coverageBadgeText, { color: '#10B981' }]}>
                    Full calendar coverage: 4 Quarters, 12 Months &amp; exact Weekly Planners (4 or 5 weeks per month)
                  </Text>
                </View>

                {/* Apply Button */}
                <Pressable onPress={handleApply} style={styles.applyBtn}>
                  <Check size={16} color="#FFFFFF" />
                  <Text style={styles.applyBtnText}>Apply Breakdown to Journal</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  scroll: {
    paddingBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  areaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  areaBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  yearText: {
    fontSize: 12,
    fontWeight: '600',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  goalInput: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  engineBadgeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  engineBadgeTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  engineBadgeSub: {
    fontSize: 10.5,
    marginTop: 1,
  },
  runBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  runBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  previewBox: {
    marginTop: 14,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  previewSectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 3,
  },
  previewBodyText: {
    fontSize: 12,
    lineHeight: 16,
  },
  milestoneGrid: {
    gap: 4,
    marginTop: 4,
  },
  milestoneItem: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  coverageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 10,
  },
  coverageBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  applyBtn: {
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 14,
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  proLockContainer: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
  },
  proLockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  proLockTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  proLockDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  proUpgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  proUpgradeBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
