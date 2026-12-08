import React from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Text } from '../components/AppText';
import { useTheme } from '../context/ThemeContext';
import {
  Home,
  Target,
  Calendar,
  Settings,
} from 'lucide-react-native';

export type TabKey = 'today' | 'goals' | 'planner' | 'settings';

interface JournalNavBarProps {
  currentTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

export const JournalNavBar: React.FC<JournalNavBarProps> = ({ currentTab, onSelectTab }) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const { theme } = useTheme();

  const tabs: { key: TabKey; label: string; icon: React.FC<{ size: number; color: string }> }[] = [
    { key: 'today', label: 'Today', icon: Home },
    { key: 'goals', label: 'Goals', icon: Target },
    { key: 'planner', label: 'Planner', icon: Calendar },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <View
      style={[
        styles.container,
        isDesktop && styles.containerDesktop,
        {
          backgroundColor: theme.colors.cardBackground,
          borderTopColor: theme.colors.cardBorder,
        },
      ]}
    >
      <View style={[styles.tabRow, isDesktop && styles.tabRowDesktop]}>
        {tabs.map(({ key, label, icon: IconComponent }) => {
          const isActive = currentTab === key;
          const color = isActive ? theme.colors.primary : theme.colors.textMuted;
          return (
            <Pressable
              key={key}
              onPress={() => onSelectTab(key)}
              style={[
                styles.tabButton,
                isActive && { backgroundColor: theme.colors.primaryLight },
              ]}
              hitSlop={6}
            >
              <IconComponent size={isDesktop ? 20 : 19} color={color} />
              <Text
                style={[
                  styles.tabLabel,
                  { color, fontFamily: theme.typography.fontFamilySans },
                  isActive && styles.tabLabelActive,
                ]}
              >
                {label}
              </Text>
              {isActive && (
                <View
                  style={[
                    styles.activeIndicator,
                    { backgroundColor: theme.colors.primary },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  containerDesktop: {
    paddingVertical: 8,
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  tabRowDesktop: {
    justifyContent: 'center',
    gap: 20,
  },
  tabButton: {
    flex: 1,
    maxWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    position: 'relative',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 3,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -4,
    width: 18,
    height: 3,
    borderRadius: 1.5,
  },
});
