import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LEGAL_EMAIL, LEGAL_UPDATED, LEARNING_NOTICE, LEGAL_SECTIONS, PRIVACY_SECTIONS, TERMS_SECTIONS } from '@eduotaga/constants';
import { useThemeColors } from '@/hooks/use-theme-colors';

const documents = [
  { title: 'Privacy Policy', icon: 'shield-checkmark-outline', sections: PRIVACY_SECTIONS },
  { title: 'Legal Disclaimer', icon: 'information-circle-outline', sections: LEGAL_SECTIONS },
  { title: 'Terms of Use', icon: 'document-text-outline', sections: TERMS_SECTIONS },
  { title: 'Open-source licences', icon: 'book-outline', sections: [
    { title: 'Repository licence', body: 'The EDUOTAGA repository includes an MIT licence. Third-party software and educational resources retain their respective rights and licence requirements.' },
    { title: 'Acknowledgements', body: 'EDUOTAGA uses open-source technologies including React, Expo, Next.js and Three.js. Contact OTAGA about missing attribution or copyright concerns.' },
  ] },
] as const;

export default function AboutScreen() {
  const theme = useThemeColors();
  const [expanded, setExpanded] = useState<string | null>(null);
  async function openLink(url: string) {
    try { await Linking.openURL(url); }
    catch { Alert.alert('Unable to open link', 'Contact ' + LEGAL_EMAIL + ' using your email application.'); }
  }
  return <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 16, gap: 14, width: '100%', maxWidth: 760, alignSelf: 'center', paddingBottom: 32 }}>
    <View style={{ borderWidth: 2, borderColor: theme.colors.foreground, borderRadius: 16, backgroundColor: theme.colors.surface, padding: 20, gap: 9 }}>
      <Ionicons name="flask-outline" size={32} color={theme.colors.foreground} />
      <Text style={{ color: theme.colors.muted, fontWeight: '700', fontSize: 12 }}>DEVELOPED BY OTAGA</Text>
      <Text accessibilityRole="header" style={{ color: theme.colors.foreground, fontSize: 27, fontWeight: '900' }}>About EDUOTAGA</Text>
      <Text style={{ color: theme.colors.foreground, fontSize: 15, lineHeight: 23 }}>{LEARNING_NOTICE}</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Policies updated {LEGAL_UPDATED}</Text>
    </View>
    {documents.map(doc => <View key={doc.title} style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 14, backgroundColor: theme.colors.surface, overflow: 'hidden' }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: expanded === doc.title }} onPress={() => setExpanded(old => old === doc.title ? null : doc.title)} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 }}>
        <Ionicons name={doc.icon} size={23} color={theme.colors.foreground} />
        <Text style={{ flex: 1, color: theme.colors.foreground, fontWeight: '800', fontSize: 16 }}>{doc.title}</Text>
        <Ionicons name={expanded === doc.title ? 'chevron-up' : 'chevron-down'} size={20} color={theme.colors.muted} />
      </Pressable>
      {expanded === doc.title && <View style={{ padding: 16, gap: 16, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
        {doc.sections.map(section => <View key={section.title} style={{ gap: 6 }}>
          <Text accessibilityRole="header" style={{ color: theme.colors.foreground, fontWeight: '800', fontSize: 15 }}>{section.title}</Text>
          <Text style={{ color: theme.colors.foreground, fontSize: 14, lineHeight: 23 }}>{section.body}</Text>
        </View>)}
        {doc.title === 'Open-source licences' && <Pressable accessibilityRole="link" onPress={() => openLink('https://github.com/OTaga2k25/EDUOTAGA/blob/main/LICENSE')} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Read the MIT licence</Text></Pressable>}
      </View>}
    </View>)}
    <View style={{ padding: 16, gap: 8, backgroundColor: theme.colors.surface, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border }}>
      <Text accessibilityRole="header" style={{ fontSize: 17, fontWeight: '800', color: theme.colors.foreground }}>Report an issue</Text>
      <Text style={{ fontSize: 14, lineHeight: 22, color: theme.colors.foreground }}>Contact us about scientific, technical, privacy or copyright concerns. Children should ask a parent, guardian or teacher for help. Do not include student personal details.</Text>
      <Pressable accessibilityRole="link" onPress={() => openLink('mailto:' + LEGAL_EMAIL)} style={{ minHeight: 44, justifyContent: 'center' }}><Text selectable style={{ color: theme.colors.primary, fontWeight: '700' }}>{LEGAL_EMAIL}</Text></Pressable>
    </View>
  </ScrollView>;
}
