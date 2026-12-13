import { Tabs, useRouter } from 'expo-router';
import { useState } from 'react';
import { ChristmasHat, ChristmasLights, useChristmasTheme } from '@/components/christmas-theme';
import { Pressable, Appearance, useColorScheme, Image, Modal, View, Text, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function ThemeToggle() {
  const theme = useThemeColors();
  const scheme = useColorScheme();

  return (
    <Pressable
      style={{ paddingHorizontal: 16 }}
      onPress={() => {
        Appearance.setColorScheme(scheme === 'dark' ? 'light' : 'dark');
      }}
    >
      <Ionicons
        name={scheme === 'dark' ? 'sunny' : 'moon'}
        size={24}
        color={theme.colors.foreground}
      />
    </Pressable>
  );
}

export default function TabsLayout() {
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();
  const christmas = useChristmasTheme();
  const useColorSchemeValue = useColorScheme();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  function openSearch(value = '') {
    setMenuOpen(false);
    setQuery('');
    router.navigate({ pathname: '/(tabs)/search', params: { q: value } });
  }

  return (
    <>
    <Tabs
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.foreground,
        tabBarStyle: { 
          backgroundColor: theme.colors.surface, 
          borderTopColor: christmas ? '#be263a' : theme.colors.border,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 8
        },
        tabBarActiveTintColor: christmas ? (useColorSchemeValue === 'dark' ? '#fda4af' : '#b91c2c') : theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarIcon: ({ color }) => {
          let name = 'home';
          if (route.name === 'index') name = 'home';
          else if (route.name === 'experiments') name = 'flask';
          else if (route.name === 'my-lab') name = 'bookmark';
          else if (route.name === 'search') name = 'search';
          
          return <Ionicons name={name as any} size={24} color={color} />;
        },
      })}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Home',
          headerTitle: () => <Image source={useColorSchemeValue === 'dark' ? require('../../assets/images/EduOtagalogo-dark.png') : require('../../assets/images/EduOtagalogo-light.png')} style={{ width: 40, height: 40, resizeMode: 'contain' }} />,
          headerTitleAlign: 'center',
          header: christmas ? () => (
            <View style={{ paddingTop: insets.top, backgroundColor: theme.colors.background, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
              <ChristmasLights />
              <View style={{ height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Pressable accessibilityRole="button" accessibilityLabel="Open navigation menu" onPress={() => setMenuOpen(true)} style={{ width: 56, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="menu" size={28} color={theme.colors.foreground} />
                </Pressable>
                <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'flex-end', overflow: 'visible' }}>
                  <Image source={useColorSchemeValue === 'dark' ? require('../../assets/images/EduOtagalogo-dark.png') : require('../../assets/images/EduOtagalogo-light.png')} style={{ width: 46, height: 46, resizeMode: 'contain' }} />
                  <ChristmasHat />
                </View>
                <View style={{ width: 56, alignItems: 'center', justifyContent: 'center' }}><ThemeToggle /></View>
              </View>
            </View>
          ) : undefined,
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Open navigation menu" onPress={() => setMenuOpen(true)} style={{ paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' }}>
              <Ionicons name="menu" size={28} color={theme.colors.foreground} />
            </Pressable>
          ),
          headerRight: () => <ThemeToggle />,
        }} 
      />
      <Tabs.Screen name="experiments" options={{ title: 'Experiments', headerShown: false }} />
      <Tabs.Screen name="my-lab" options={{ title: 'My Lab', headerShown: false }} />
      <Tabs.Screen name="search" options={{ title: 'Search', headerShown: false }} />
    </Tabs>
    <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.45)' }}>
        <View accessibilityViewIsModal style={{ width: '82%', maxWidth: 340, backgroundColor: theme.colors.background, paddingTop: insets.top + (christmas ? 0 : 12), paddingBottom: insets.bottom }}>
          {christmas && <ChristmasLights />}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {christmas && <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'flex-end' }}><Image source={useColorSchemeValue === 'dark' ? require('../../assets/images/EduOtagalogo-dark.png') : require('../../assets/images/EduOtagalogo-light.png')} style={{ width: 46, height: 46, resizeMode: 'contain' }} /><ChristmasHat /></View>}
              <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.foreground }}>EDUOTAGA</Text>
            </View>
            <Pressable accessibilityLabel="Close menu" accessibilityRole="button" onPress={() => setMenuOpen(false)} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="close" size={26} color={theme.colors.foreground} /></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
            {christmas && <Pressable accessibilityRole="button" onPress={() => { setMenuOpen(false); router.push('/experiments'); }} style={{ minHeight: 48, justifyContent: 'center', borderRadius: 12, backgroundColor: '#b91c2c', paddingHorizontal: 12 }}><Text style={{ color: '#fff', fontWeight: '900' }}>🎄 Explore virtual labs →</Text></Pressable>}
            <Text style={{ fontSize: 12, fontWeight: '800', color: theme.colors.muted }}>QUICK SEARCH</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, paddingHorizontal: 10 }}>
              <Ionicons name="search" size={20} color={theme.colors.muted} />
              <TextInput accessibilityLabel="Find a lab" value={query} onChangeText={setQuery} onSubmitEditing={() => openSearch(query.trim())} returnKeyType="search" placeholder="Find a lab..." placeholderTextColor={theme.colors.muted} style={{ flex: 1, minHeight: 48, marginHorizontal: 8, color: theme.colors.foreground }} />
              <Pressable accessibilityLabel="Search" accessibilityRole="button" onPress={() => openSearch(query.trim())} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="arrow-forward" size={22} color={theme.colors.foreground} /></Pressable>
            </View>
            <Pressable accessibilityRole="button" onPress={() => openSearch()} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}><Ionicons name="search" size={22} color={theme.colors.foreground} /><Text style={{ color: theme.colors.foreground, fontWeight: '700' }}>Search all experiments</Text></Pressable>
            <Text style={{ fontSize: 12, fontWeight: '800', marginTop: 12, color: theme.colors.muted }}>LAB SHORTCUTS</Text>
            {(['Physics', 'Chemistry', 'Biology'] as const).map((label) => (
              <Pressable key={label} accessibilityRole="button" onPress={() => openSearch(label)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
                <Ionicons name={label === 'Physics' ? 'planet' : label === 'Chemistry' ? 'flask' : 'leaf'} size={22} color={theme.colors.foreground} />
                <Text style={{ flex: 1, color: theme.colors.foreground, fontWeight: '700' }}>{label}</Text>
                <Ionicons name="chevron-forward" size={18} color={theme.colors.muted} />
              </Pressable>
            ))}
            <Pressable accessibilityRole="button" onPress={() => { setMenuOpen(false); router.push('/about'); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, marginTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.border }}><Ionicons name="settings-outline" size={22} color={theme.colors.foreground} /><Text style={{ flex: 1, fontWeight: '700', color: theme.colors.foreground }}>Settings &amp; About</Text><Ionicons name="chevron-forward" size={18} color={theme.colors.muted} /></Pressable>
          </ScrollView>
        </View>
        <Pressable accessibilityLabel="Close navigation menu" onPress={() => setMenuOpen(false)} style={{ flex: 1 }} />
      </View>
    </Modal>
    </>
  );
}
