import { ActivityIndicator, Pressable, ScrollView, Text, View, Image, useColorScheme, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { ChristmasHolly, ChristmasRevisionCard, ChristmasSnow, ChristmasSubjectAccent, useChristmasTheme } from '@/components/christmas-theme';
import { SnowPile } from '@/components/snow-pile';
import { Ionicons } from '@expo/vector-icons';
import {
  CATEGORY_LIST,
} from '@eduotaga/constants';
import { SectionHeading } from '@/components/section-heading';
import { ContinueLearningCard } from '@/components/continue-learning-card';
import { ExperimentListItem } from '@/components/experiment-list-item';
import { DotGridBackground } from '@/components/dot-grid-background';
import { useExperiments } from '@/hooks/use-experiments';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { useLastOpenedSlug } from '@/hooks/use-last-opened';

export default function HomeScreen() {
  const theme = useThemeColors();
  const christmas = useChristmasTheme();
  const router = useRouter();
  const isDark = useColorScheme() === 'dark';
  const { data: experiments, isPending, refetch, isRefetching } = useExperiments();
  const { slug: lastOpenedSlug, isLoaded: isLastOpenedLoaded } = useLastOpenedSlug();
  const insets = useSafeAreaInsets();

  const continueExperiment =
    experiments?.find((experiment) => experiment.slug === lastOpenedSlug) ?? experiments?.[0];
  const popular = experiments?.slice(0, 4) ?? [];
  const resumed = Boolean(lastOpenedSlug && experiments?.some((experiment) => experiment.slug === lastOpenedSlug));
  const labCount = (categoryId: string) => {
    const n = experiments?.filter((experiment) => experiment.categoryId === categoryId).length ?? 0;
    return `${n} ${n === 1 ? 'lab' : 'labs'}`;
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {isDark && <DotGridBackground color="#333333" />}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ maxWidth: 800, width: '100%', alignSelf: 'center', padding: theme.spacing.md, gap: theme.spacing.xl, paddingBottom: theme.spacing['2xl'] }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      >
      {christmas && <SnowPile inset={14}><ChristmasRevisionCard onPress={() => router.push("/experiments")} /></SnowPile>}
      <SnowPile inset={14}>
      <View style={{ backgroundColor: theme.colors.surface, borderRadius: theme.radii.xl, borderWidth: 2, borderColor: theme.colors.foreground, overflow: 'hidden', padding: theme.spacing.lg, minHeight: 160, justifyContent: 'center', shadowColor: theme.colors.foreground, shadowOffset: { width: 2, height: 2 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 }}>
        <View style={{ width: '55%', zIndex: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: 'bold', color: theme.colors.foreground, marginBottom: 6 }}>
            Welcome to EDUOTAGA 👋
          </Text>
          <Text style={{ fontSize: 24, fontWeight: '900', color: theme.colors.foreground, lineHeight: 28 }}>
            Let's learn something new today!
          </Text>
        </View>
        <Image
          source={christmas ? require('../../assets/images/christmas-boy.png') : require('../../assets/images/boy.png')}
          style={{ position: 'absolute', right: -15, bottom: -10, width: 160, height: 160, resizeMode: 'contain' }}
        />
      </View>
      </SnowPile>

      <Link href="/search" asChild>
        <Pressable style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.foreground, borderRadius: theme.radii.xl, paddingHorizontal: 16, height: 56, shadowColor: christmas ? '#b91c33' : theme.colors.foreground, shadowOffset: { width: christmas ? 3 : 2, height: christmas ? 3 : 2 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 }}>
          {christmas && <ChristmasHolly />}
          <Ionicons name="search" size={22} color={christmas ? '#b91c33' : theme.colors.muted} style={{ marginRight: 12 }} />
          <Text numberOfLines={1} style={{ flex: 1, color: theme.colors.muted, fontSize: 15, fontWeight: '600' }}>Search experiments, topics...</Text>
          <Ionicons name="options" size={22} color={theme.colors.foreground} style={{ marginLeft: 12 }} />
        </Pressable>
      </Link>

      <View style={{ gap: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: theme.colors.foreground }}>Continue Learning</Text>
          <Link href={"/experiments" as any} style={{ color: theme.colors.primary, fontWeight: '700', fontSize: theme.typography.sizes.sm }}>View all</Link>
        </View>
        {isPending || !isLastOpenedLoaded ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : (
          continueExperiment && <ContinueLearningCard experiment={continueExperiment} resumed={resumed} />
        )}
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: theme.colors.foreground }}>Subjects</Text>
          <Link href={"/experiments" as any} style={{ color: theme.colors.primary, fontWeight: '700', fontSize: theme.typography.sizes.sm }}>View all</Link>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {[
            { name: 'Physics', icon: 'planet', bg: '#c4b5fd', categoryId: 'physics' },
            { name: 'Chemistry', icon: 'flask', bg: '#fb923c', categoryId: 'chemistry' },
            { name: 'Biology', icon: 'leaf', bg: '#f9a8d4', categoryId: 'biology' },
            { name: 'Electronics', icon: 'hardware-chip', bg: '#86efac', categoryId: 'electronics' },
          ].map(sub => (
            <Link key={sub.name} href={{ pathname: '/experiments', params: { categoryId: sub.categoryId } }} asChild>
              <Pressable accessibilityLabel={experiments ? `${sub.name}, ${labCount(sub.categoryId)}` : sub.name} style={{ width: '23%', alignItems: 'center', gap: 8 }}>
                <SnowPile inset={6} style={{ width: '100%' }}>
                <View style={{ backgroundColor: sub.bg, width: '100%', aspectRatio: 1, borderRadius: theme.radii.xl, borderWidth: 2, borderColor: theme.colors.foreground, alignItems: 'center', justifyContent: 'center', shadowColor: theme.colors.foreground, shadowOffset: { width: 2, height: 2 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 }}>
                  <Ionicons name={sub.icon as any} size={32} color={theme.colors.foreground} />
                  {christmas && <ChristmasSubjectAccent kind={sub.categoryId} />}
                </View>
                </SnowPile>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', textAlign: 'center', color: theme.colors.foreground }}>{sub.name}</Text>
                  {experiments && <Text style={{ fontSize: 10, fontWeight: '600', textAlign: 'center', color: theme.colors.muted }}>{labCount(sub.categoryId)}</Text>}
                </View>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: theme.colors.foreground }}>Featured Experiments</Text>
          <Link href={"/experiments" as any} style={{ color: theme.colors.primary, fontWeight: '700', fontSize: theme.typography.sizes.sm }}>View all</Link>
        </View>
        {isPending ? (
          <ActivityIndicator color={theme.colors.primary} />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: theme.spacing.sm, rowGap: theme.spacing.sm }}>
            {popular.map((experiment) => (
              <View key={experiment.id} style={{ width: '48%' }}>
                <ExperimentListItem experiment={experiment} />
              </View>
            ))}
          </View>
        )}
      </View>
      <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: theme.spacing.md, alignItems: 'center', gap: 4 }}>
        <Text style={{ color: theme.colors.muted, fontSize: 12, textAlign: 'center' }}>EDUOTAGA · Practical learning companion</Text>
        <Link href="/about" style={{ color: theme.colors.primary, fontWeight: '700', paddingVertical: 12 }}>About &amp; policies</Link>
        <Link href="https://otaga.in/" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel="Developed by OTAGA, visit company website" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
            <Text style={{ color: theme.colors.foreground, fontSize: 13, fontWeight: '700', textDecorationLine: 'underline', textAlign: 'center' }}>Developed by OTAGA (otaga.in)</Text>
          </Pressable>
        </Link>
      </View>
      </ScrollView>
      {christmas && <ChristmasSnow />}
    </View>
  );
}
