import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/badge';
import { EmptyState } from '@/components/empty-state';
import { SectionHeading } from '@/components/section-heading';
import { useSearch } from '@/hooks/use-search';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { ChristmasHolly, useChristmasTheme } from '@/components/christmas-theme';
import { SnowPile } from '@/components/snow-pile';

const TYPE_LABEL = { experiment: 'Experiment', subject: 'Subject', video: 'Video' } as const;

export default function SearchScreen() {
  const theme = useThemeColors();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(typeof q === 'string' ? q : '');
  useEffect(() => { if (typeof q === 'string') setQuery(q); }, [q]);
  const { data: results, isFetching, isError, refetch } = useSearch(query);
  const insets = useSafeAreaInsets();
  const christmas = useChristmasTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1, padding: theme.spacing.md, paddingTop: Math.max(insets.top, theme.spacing.md), maxWidth: 800, width: '100%', alignSelf: 'center' }}>


        <SectionHeading eyebrow="Search" title="Find a lab" description="Search by experiment name, topic or subject." />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: theme.spacing.md }}>
        <SnowPile inset={26} style={{ flex: 1 }}>
        {christmas && <ChristmasHolly side="right" />}
        <TextInput
        accessibilityLabel="Search experiments"
        returnKeyType="search"
        autoCorrect={false}
        value={query}
        onChangeText={setQuery}
        placeholder="Search experiments, subjects, videos…"
        placeholderTextColor={theme.colors.muted}
        style={{
          flex: 1,
          minHeight: 48,
          borderRadius: theme.radii.full,
          borderWidth: christmas ? 2 : 1,
          borderColor: christmas ? '#b91c33' : theme.colors.border,
          paddingHorizontal: theme.spacing.md,
          color: theme.colors.foreground,
          backgroundColor: theme.colors.surface,
        }}
      />
        </SnowPile>
      {query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="close-circle" size={24} color={theme.colors.muted} /></Pressable>}
      </View>
      {!query.trim() && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {['Physics', 'Chemistry', 'Biology', 'Convex lens', 'Vernier calipers'].map((label) => <Pressable key={label} accessibilityRole="button" onPress={() => setQuery(label)} style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' }}><Text style={{ color: theme.colors.foreground, fontWeight: '600' }}>{label}</Text></Pressable>)}
      </View>}
      {isError && <Pressable accessibilityRole="button" onPress={() => refetch()} style={{ paddingVertical: 12 }}><Text style={{ color: theme.colors.foreground }}>Search unavailable. Tap to retry.</Text></Pressable>}

      {isFetching && <ActivityIndicator style={{ marginTop: theme.spacing.md }} color={theme.colors.primary} />}

      <FlatList
        keyboardShouldPersistTaps="handled"
        data={results?.filter((item) => item.type !== 'video' || item.url.startsWith('/experiments/'))}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        contentContainerStyle={{ gap: theme.spacing.sm, paddingVertical: theme.spacing.md }}
        renderItem={({ item }) => (
          <Link
            href={
              item.type === 'subject'
                ? { pathname: '/subjects/[subject]', params: { subject: item.slug } }
                : { pathname: '/experiments/[slug]', params: { slug: item.slug } }
            }
            asChild
          >
            <Pressable
              style={{
                borderWidth: 1,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
                padding: theme.spacing.sm,
                gap: 4,
              }}
            >
              <Badge label={TYPE_LABEL[item.type]} tone="primary" />
              <Text style={{ color: theme.colors.foreground, fontWeight: '600' }}>{item.title}</Text>
              <Text style={{ color: theme.colors.muted, fontSize: theme.typography.sizes.sm }} numberOfLines={2}>
                {item.description}
              </Text>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          query.trim().length > 1 && !isFetching && !isError ? (
            <EmptyState title="No results" description="Try a different search term." />
          ) : null
        }
      />
      </View>
    </View>
  );
}
