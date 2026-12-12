import { useState } from 'react';
import { ScrollView, Text, View, RefreshControl, ActivityIndicator, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { CATEGORIES } from '@eduotaga/constants';
import type { CategoryId, ExperimentSummary } from '@eduotaga/types';
import { categoryStyle } from '@/constants/category-style';
import { SectionHeading } from '@/components/section-heading';
import { SubjectAccordion } from '@/components/subject-accordion';
import { EmptyState } from '@/components/empty-state';
import { useExperiments } from '@/hooks/use-experiments';
import { useThemeColors } from '@/hooks/use-theme-colors';

function groupByCategoryAndSubject(experiments: ExperimentSummary[]) {
  const result: Record<string, {
    categoryName: string;
    subjects: Record<string, { subjectName: string; experiments: ExperimentSummary[] }>;
  }> = {};

  for (const exp of experiments) {
    if (!result[exp.categoryId]) {
      const cat = CATEGORIES[exp.categoryId as keyof typeof CATEGORIES];
      result[exp.categoryId] = {
        categoryName: cat?.name ?? exp.categoryId,
        subjects: {},
      };
    }
    const category = result[exp.categoryId];
    if (!category.subjects[exp.subjectId]) {
      category.subjects[exp.subjectId] = { subjectName: exp.subjectName, experiments: [] };
    }
    category.subjects[exp.subjectId].experiments.push(exp);
  }

  return result;
}

const ORDER = ['physics', 'chemistry', 'biology'];
const orderOf = (id: string) => (ORDER.indexOf(id) < 0 ? 99 : ORDER.indexOf(id));
function CategoryCard({ id, name, description, topics, labs, hasNew, onPress }: {
  id: string; name: string; description?: string; topics: string[]; labs: number; hasNew: boolean; onPress: () => void;
}) {
  const theme = useThemeColors();
  const style = categoryStyle(id as CategoryId);
  const preview = topics.slice(0, 3).join(' · ') + (topics.length > 3 ? ` +${topics.length - 3}` : '');
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${name}: ${labs} ${labs === 1 ? 'lab' : 'labs'}, ${topics.length} topics${hasNew ? ', new labs' : ''}`}
      style={({ pressed }) => ({
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: theme.colors.surface, borderColor: theme.colors.foreground, borderWidth: 2, borderRadius: theme.radii.xl,
        paddingVertical: 12, paddingHorizontal: 12,
        shadowColor: theme.colors.foreground, shadowOffset: { width: pressed ? 1 : 3, height: pressed ? 1 : 3 }, shadowOpacity: 1, shadowRadius: 0, elevation: pressed ? 1 : 4,
        transform: [{ translateY: pressed ? 1 : 0 }],
      })}>
      <View style={{ width: 52, height: 52, borderRadius: 14, borderWidth: 2, borderColor: '#000', backgroundColor: style.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={style.icon} size={26} color="#000" />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 18, fontWeight: '900', color: theme.colors.foreground }}>{name}</Text>
          {hasNew && (
            <View style={{ backgroundColor: '#ffde59', borderWidth: 1.5, borderColor: '#000', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 1 }}>
              <Text style={{ fontSize: 9, fontWeight: '900', color: '#000' }}>NEW</Text>
            </View>
          )}
        </View>
        <Text numberOfLines={1} style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600' }}>{description || preview}</Text>
        <Text numberOfLines={1} style={{ color: theme.colors.foreground, fontSize: 12, fontWeight: '800' }}>
          {labs} {labs === 1 ? 'lab' : 'labs'}  ·  {topics.length} {topics.length === 1 ? 'topic' : 'topics'}
        </Text>
      </View>
      <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: theme.colors.foreground, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="chevron-forward" size={16} color={theme.colors.foreground} />
      </View>
    </Pressable>
  );
}

export default function ExperimentsScreen() {
  const theme = useThemeColors();
  const params = useLocalSearchParams<{ categoryId?: string }>();
  const [selected, setSelected] = useState<string | null>(params.categoryId && params.categoryId in CATEGORIES ? params.categoryId : null);
  const { data: experiments = [], isPending, refetch, isRefetching } = useExperiments({});
  const insets = useSafeAreaInsets();

  const grouped = groupByCategoryAndSubject(experiments);
  const ordered = Object.entries(grouped).sort(([a], [b]) => orderOf(a) - orderOf(b));
  const current = selected ? grouped[selected] : undefined;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ maxWidth: 800, width: '100%', alignSelf: 'center', padding: theme.spacing.md, paddingTop: Math.max(insets.top, theme.spacing.md), paddingBottom: theme.spacing['2xl'] }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.colors.primary} colors={[theme.colors.primary]} />}
    >
      {isPending ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : experiments.length === 0 ? (
        <View style={{ marginTop: theme.spacing.xl }}>
          <EmptyState title="No experiments found" />
        </View>
      ) : !selected || !current ? (
        <View>
          <SectionHeading eyebrow="Experiments" title="Choose a subject" description="Tap a subject to see all its virtual labs." />
          <View style={{ gap: theme.spacing.md }}>
            {ordered.map(([catId, category]) => {
              const subs = Object.values(category.subjects);
              return (
                <CategoryCard key={catId} id={catId} name={category.categoryName}
                  description={CATEGORIES[catId as keyof typeof CATEGORIES]?.description}
                  topics={subs.map((s) => s.subjectName)}
                  labs={subs.reduce((n, s) => n + s.experiments.length, 0)}
                  hasNew={subs.some((s) => s.experiments.some((e) => e.isNew))}
                  onPress={() => setSelected(catId)} />
              );
            })}
          </View>
        </View>
      ) : (
        <View>
          <Pressable onPress={() => setSelected(null)} accessibilityRole="button"
            style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderColor: theme.colors.foreground, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, marginBottom: theme.spacing.md }}>
            <Ionicons name="arrow-back" size={16} color={theme.colors.foreground} />
            <Text style={{ color: theme.colors.foreground, fontWeight: '900' }}>All subjects</Text>
          </Pressable>
          <SectionHeading eyebrow="Experiments" title={`${current.categoryName} labs`} description={CATEGORIES[selected as keyof typeof CATEGORIES]?.description} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: theme.spacing.md }}>
            {ordered.map(([catId, category]) => {
              const on = catId === selected;
              return (
                <Pressable key={catId} onPress={() => setSelected(catId)} accessibilityState={{ selected: on }}
                  style={{ borderWidth: 2, borderColor: theme.colors.foreground, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: on ? theme.colors.foreground : 'transparent' }}>
                  <Text style={{ fontWeight: '900', color: on ? theme.colors.background : theme.colors.foreground }}>{category.categoryName}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={{ gap: theme.spacing.md }}>
            {Object.entries(current.subjects).map(([subId, subject]) => (
              <SubjectAccordion key={subId} subjectName={subject.subjectName} experiments={subject.experiments} />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
