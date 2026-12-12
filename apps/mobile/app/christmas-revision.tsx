import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useExperiments } from '@/hooks/use-experiments';
import { useThemeColors } from '@/hooks/use-theme-colors';

const sections = [
  { id: 'physics', name: 'Physics', slugs: ['vernier-calipers', 'screw-gauge', 'simple-pendulum', 'hookes-law', 'surface-tension', 'ohms-law-series-parallel', 'meter-bridge-resistance', 'lens-focal-length-3d', 'prism-minimum-deviation-3d', 'concave-mirror-3d'] },
  { id: 'chemistry', name: 'Chemistry', slugs: ['acid-base-titration', 'kmno4-redox-titration', 'salt-analysis', 'organic-functional-groups', 'chemical-kinetics', 'electrochemical-cell'] },
  { id: 'biology', name: 'Biology', slugs: ['mitosis-onion-root-tip', 'plasmolysis', 'potato-osmometer', 'stomatal-distribution', 'hydrilla-photosynthesis', 'flower-dissection', 'mendelian-inheritance', 'quadrat-method', 'salivary-amylase'] },
];

export default function ChristmasRevisionScreen() {
  const theme = useThemeColors();
  const { data: labs = [], isPending, isError, refetch } = useExperiments();
  const lookup = new Map(labs.map(lab => [lab.slug, lab]));
  return <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 18, width: '100%', maxWidth: 800, alignSelf: 'center' }}>
    <Text style={{ color: theme.colors.foreground, fontSize: 26, fontWeight: '900' }}>Plus One &amp; Plus Two science revision</Text>
    <Text style={{ color: theme.colors.muted, lineHeight: 21 }}>Practise selected virtual labs alongside your textbook and teacher's announced exam portions. This is not an official syllabus or predicted question paper. Simulations are under ongoing scientific review.</Text>
    {isPending && <ActivityIndicator color={theme.colors.primary} />}
    {isError && <Pressable onPress={() => refetch()} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}><Text style={{ color: theme.colors.foreground }}>Unable to load labs. Tap to retry.</Text></Pressable>}
    {!isPending && !isError && sections.map(section => <View key={section.id} style={{ gap: 8 }}>
      <Text style={{ color: theme.colors.foreground, fontSize: 20, fontWeight: '900' }}>{section.name}</Text>
      {section.slugs.map(slug => {
        const lab = lookup.get(slug);
        if (!lab || lab.categoryId !== section.id) return null;
        return <Link key={slug} href={{ pathname: '/experiments/[slug]', params: { slug } }} asChild><Pressable style={{ minHeight: 54, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, padding: 12, borderRadius: 12, justifyContent: 'center' }}><Text style={{ color: theme.colors.foreground, fontWeight: '700' }}>{lab.title} →</Text></Pressable></Link>;
      })}
    </View>)}
    <Text style={{ color: theme.colors.muted, lineHeight: 20 }}>Revise the aim, apparatus, formula, observations, calculations and precautions. Virtual labs complement supervised practical work; do not attempt real chemical or biological procedures at home.</Text>
  </ScrollView>;
}
