import { Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ExperimentSummary } from '@eduotaga/types';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { useMyLab } from '@/hooks/use-my-lab';
import { categoryStyle, DIFFICULTY_STYLE } from '@/constants/category-style';
import { SnowPile } from '@/components/snow-pile';

export function ExperimentListItem({ experiment }: { experiment: ExperimentSummary }) {
  const theme = useThemeColors();
  const { isSaved, toggleSave } = useMyLab();
  const saved = isSaved(experiment.id);
  const style = categoryStyle(experiment.categoryId);
  const difficulty = DIFFICULTY_STYLE[experiment.difficulty];

  return (
    <Link href={{ pathname: '/experiments/[slug]', params: { slug: experiment.slug } }} asChild>
      <Pressable accessibilityLabel={`${experiment.title}, ${style.label}${difficulty ? ', ' + difficulty.label : ''}`}>
        {({ pressed }) => (
          <View>
          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii.xl,
              borderWidth: 2,
              borderColor: theme.colors.foreground,
              minHeight: 176,
              overflow: 'hidden',
              shadowColor: theme.colors.foreground,
              shadowOffset: { width: pressed ? 1 : 3, height: pressed ? 1 : 3 },
              shadowOpacity: 1,
              shadowRadius: 0,
              elevation: pressed ? 1 : 4,
              transform: [{ translateY: pressed ? 1 : 0 }],
            }}
          >
            {/* Subject band */}
            <View style={{ height: 62, backgroundColor: style.bg, borderBottomWidth: 2, borderBottomColor: theme.colors.foreground, paddingHorizontal: 10, paddingVertical: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ alignSelf: 'flex-start', borderWidth: 1.5, borderColor: '#000', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 999, paddingHorizontal: 7, paddingVertical: 2 }}>
                <Text style={{ color: '#000', fontSize: 9, fontWeight: '900', letterSpacing: .5 }}>{style.label.toUpperCase()}</Text>
              </View>
              <Ionicons name={style.icon} size={30} color="#000" style={{ alignSelf: 'flex-end' }} />
            </View>

            <View style={{ flex: 1, padding: 10, justifyContent: 'space-between', gap: 10 }}>
              <Text style={{ color: theme.colors.foreground, fontWeight: '900', fontSize: 14, lineHeight: 18 }} numberOfLines={3}>
                {experiment.title}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                {difficulty ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 }}>
                    <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: difficulty.dot }} />
                    <Text numberOfLines={1} style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '700' }}>{difficulty.label}</Text>
                  </View>
                ) : <View />}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={saved ? 'Remove from My Lab' : 'Save to My Lab'}
                  onPress={() => toggleSave(experiment.id)}
                  hitSlop={10}
                  style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: theme.colors.foreground, alignItems: 'center', justifyContent: 'center', backgroundColor: saved ? theme.colors.foreground : 'transparent' }}
                >
                  <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={14} color={saved ? theme.colors.background : theme.colors.foreground} />
                </Pressable>
              </View>
            </View>
          </View>
          <SnowPile inset={8} />
          </View>
        )}
      </Pressable>
    </Link>
  );
}
