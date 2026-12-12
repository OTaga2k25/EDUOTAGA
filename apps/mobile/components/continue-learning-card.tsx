import { Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ExperimentSummary } from '@eduotaga/types';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { categoryStyle, DIFFICULTY_STYLE } from '@/constants/category-style';
import { ChristmasSnowCap, useChristmasTheme } from '@/components/christmas-theme';

export function ContinueLearningCard({
  experiment,
  resumed = false,
}: {
  experiment: ExperimentSummary;
  /** True when the student opened this lab before; false when it is only a suggestion. */
  resumed?: boolean;
}) {
  const theme = useThemeColors();
  const festive = useChristmasTheme();
  const style = categoryStyle(experiment.categoryId);
  const difficulty = DIFFICULTY_STYLE[experiment.difficulty];

  return (
    <Link href={{ pathname: '/experiments/[slug]', params: { slug: experiment.slug } }} asChild>
      <Pressable accessibilityLabel={`${resumed ? 'Continue' : 'Start'} ${experiment.title}`}>
        {({ pressed }) => (
          <View style={{ backgroundColor: theme.colors.surface, borderRadius: theme.radii.xl, borderWidth: 2, borderColor: theme.colors.foreground, padding: 12, flexDirection: 'row', alignItems: 'stretch', gap: 12, shadowColor: theme.colors.foreground, shadowOffset: { width: pressed ? 1 : 3, height: pressed ? 1 : 3 }, shadowOpacity: 1, shadowRadius: 0, elevation: pressed ? 1 : 4, transform: [{ translateY: pressed ? 1 : 0 }] }}>
            {festive && <ChristmasSnowCap />}

            {/* Subject tile */}
            <View style={{ width: 88, minHeight: 88, backgroundColor: style.bg, borderRadius: theme.radii.lg, borderWidth: 2, borderColor: theme.colors.foreground, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={style.icon} size={40} color="#000" />
              <View style={{ position: 'absolute', right: 5, bottom: 5, width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#000', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="play" size={12} color="#000" style={{ marginLeft: 2 }} />
              </View>
            </View>

            {/* Content */}
            <View style={{ flex: 1, justifyContent: 'space-between', gap: 6 }}>
              <View>
                <Text style={{ fontSize: 10, fontWeight: '900', letterSpacing: .6, color: theme.colors.muted }}>
                  {resumed ? 'PICK UP WHERE YOU LEFT OFF' : 'SUGGESTED TO START'}
                </Text>
                <Text numberOfLines={2} style={{ fontSize: 16, lineHeight: 20, fontWeight: '900', color: theme.colors.foreground, marginTop: 2 }}>{experiment.title}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ backgroundColor: style.bg, borderWidth: 1.5, borderColor: '#000', borderRadius: 999, paddingHorizontal: 7, paddingVertical: 2 }}>
                  <Text style={{ fontSize: 10, fontWeight: '900', color: '#000' }}>{style.label}</Text>
                </View>
                {difficulty && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 }}>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: difficulty.dot }} />
                  <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted }}>{difficulty.label}</Text>
                </View>}
                <View style={{ marginLeft: 'auto', width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: theme.colors.foreground, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.primary }}>
                  <Ionicons name="arrow-forward" size={16} color="#fff" />
                </View>
              </View>
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  );
}
