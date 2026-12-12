import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Pressable, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { EmptyState } from '@/components/empty-state';
import { useExperiment } from '@/hooks/use-experiments';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { useTrackLastOpened } from '@/hooks/use-last-opened';

import { API_BASE_URL } from '@/services/api';
import { experimentLoadState, isNotFound, resolveSimulationUrl, SIMULATION_LOAD_TIMEOUT_MS, isCompanyLink, isBrowserLink } from '@/services/experiment-loading';

function LoadNotice({ title, description, retry, leave, busy = false }: {
  title: string;
  description: string;
  retry?: () => void;
  leave?: () => void;
  busy?: boolean;
}) {
  const theme = useThemeColors();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: theme.spacing.lg, gap: theme.spacing.md }}>
      {busy && <ActivityIndicator color={theme.colors.primary} accessibilityLabel={title} />}
      <EmptyState title={title} description={description} />
      {retry && (
        <Pressable accessibilityRole="button" onPress={retry} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.colors.foreground, borderRadius: theme.radii.lg, backgroundColor: theme.colors.surface }}>
          <Text style={{ color: theme.colors.foreground, fontWeight: '700' }}>Try again</Text>
        </Pressable>
      )}
      {leave && (
        <Pressable accessibilityRole="button" onPress={leave} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.colors.foreground, fontWeight: '600' }}>Go back</Text>
        </Pressable>
      )}
    </View>
  );
}

// Each retry mounts a fresh WebView and timer. An error cannot be overwritten by
// onLoad firing after onHttpError, and navigation/unmount clears the timeout.
function SimulationView({ uri, title, leave }: { uri: string; title: string; leave: () => void }) {
  const theme = useThemeColors();
  const [attempt, setAttempt] = useState(0);
  const [load, setLoad] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    if (load !== 'loading') return;
    const timer = setTimeout(() => setLoad((current) => current === 'loading' ? 'error' : current), SIMULATION_LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [attempt, load]);

  function openExternal(url: string) {
    if (!isBrowserLink(url)) return;
    void Linking.openURL(url).catch(() => {
      Alert.alert('Unable to open link', 'Please open the link in your browser. Your experiment is still available.');
    });
  }

  if (load === 'error') return <LoadNotice title="Simulation could not load" description="Check your connection and try again. Your experiment page is still available." retry={() => { setLoad('loading'); setAttempt((n) => n + 1); }} leave={leave} />;

  return (
    <View style={{ flex: 1 }}>
      <WebView
        key={attempt}
        source={{ uri }}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        nestedScrollEnabled
        showsVerticalScrollIndicator
        domStorageEnabled
        javaScriptEnabled
        setSupportMultipleWindows
        onOpenWindow={({ nativeEvent }) => openExternal(nativeEvent.targetUrl)}
        onShouldStartLoadWithRequest={(request) => {
          if (request.isTopFrame !== false && isCompanyLink(request.url)) {
            openExternal(request.url);
            return false;
          }
          return true;
        }}
        onLoadStart={() => setLoad((current) => current === 'error' ? current : 'loading')}
        onLoad={() => setLoad((current) => current === 'error' ? current : 'ready')}
        onError={() => setLoad('error')}
        onHttpError={({ nativeEvent }) => {
          // Ignore failed subresources; a top-level HTTP failure needs a retry.
          if (nativeEvent.url.split('#')[0] === uri.split('#')[0]) setLoad('error');
        }}
        onContentProcessDidTerminate={() => setLoad('error')}
        onRenderProcessGone={() => setLoad('error')}
        style={{ flex: 1, backgroundColor: 'transparent' }}
      />
      {load === 'loading' && (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', top: '45%', left: 16, right: 16, alignItems: 'center', gap: 8 }}>
          <ActivityIndicator color={theme.colors.primary} />
          <Text style={{ color: theme.colors.foreground, backgroundColor: theme.colors.surface, padding: 8, borderRadius: theme.radii.lg, textAlign: 'center' }}>Loading {title}…</Text>
        </View>
      )}
    </View>
  );
}

export default function ExperimentScreen() {
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ slug?: string | string[] }>();
  const slug = (Array.isArray(params.slug) ? params.slug[0] : params.slug)?.trim() ?? '';
  const { data: experiment, isPending, isFetching, isError, error, fetchStatus, refetch } = useExperiment(slug);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useTrackLastOpened(experiment?.slug);

  const exitFullscreen = useCallback(() => setIsFullscreen(false), []);
  const leave = useCallback(() => { if (isFullscreen) exitFullscreen(); else if (router.canGoBack()) router.back(); else router.replace('/experiments'); }, [isFullscreen, exitFullscreen, router]);

  // Android hardware back should leave fullscreen first, not the screen —
  // otherwise the only way out is a button the user just hid the chrome around.
  useEffect(() => {
    if (!isFullscreen) return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      exitFullscreen();
      return true; // handled; don't pop the navigation stack
    });

    return () => subscription.remove();
  }, [isFullscreen, exitFullscreen]);

  const loadState = experimentLoadState(slug, Boolean(experiment), isPending, isFetching, fetchStatus === 'paused', isError);
  if (!experiment) {
    const missing = loadState === 'invalid' || loadState === 'missing' || isNotFound(error);
    const offline = loadState === 'offline';
    const busy = loadState === 'loading';
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <LoadNotice
          title={busy ? 'Loading experiment…' : missing ? 'Experiment not found' : offline ? 'Waiting for a connection' : 'Unable to load experiment'}
          description={busy ? 'Fetching the experiment details.' : missing ? 'This experiment may have moved or is unavailable. Return to the experiment list.' : offline ? 'Reconnect to the internet and try again.' : 'The server could not be reached or returned an error. Please try again.'}
          busy={busy}
          retry={!busy && !missing ? () => { void refetch(); } : undefined}
          leave={leave}
        />
      </View>
    );
  }

  const showSimulation = experiment.simulationAvailable;
  const simulationUri = resolveSimulationUrl(API_BASE_URL, experiment.simulationUrl);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Hiding the navigation header is what actually buys the vertical space. */}
      <Stack.Screen options={{ headerShown: !isFullscreen }} />
      <StatusBar style="auto" hidden={isFullscreen} />

      {!isFullscreen && (
        <View style={{ padding: theme.spacing.md, paddingBottom: theme.spacing.sm }}>
          <Text
            style={{
              color: theme.colors.foreground,
              fontSize: theme.typography.sizes.xl,
              fontWeight: '700',
              marginTop: theme.spacing.sm,
            }}
          >
            {experiment.title}
          </Text>
          <Text style={{ color: theme.colors.muted, marginTop: 4 }}>{experiment.summary}</Text>
        </View>
      )}

      <View style={{ flex: 1 }}>
        {showSimulation && simulationUri ? (
          <SimulationView key={simulationUri} uri={simulationUri} title={experiment.title} leave={leave} />
        ) : (
          <View style={{ padding: theme.spacing.md }}>
            <EmptyState
              title={showSimulation ? 'Simulation unavailable' : 'Simulation coming soon'}
              description={showSimulation ? 'The simulation address is missing or invalid. Return to the experiment list and try again.' : "This experiment's interactive simulation hasn't been added yet."}
            />
          </View>
        )}

        {showSimulation && simulationUri && (
          <Pressable
            onPress={() => setIsFullscreen((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={isFullscreen ? 'Exit fullscreen' : 'View simulation fullscreen'}
            hitSlop={8}
            style={{
              position: 'absolute',
              right: theme.spacing.md,
              // With the header hidden there is nothing keeping the button clear
              // of the notch, so inset it manually.
              top: (isFullscreen ? insets.top : 0) + theme.spacing.md,
              zIndex: 100,
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.xs,
              paddingHorizontal: theme.spacing.sm + 2,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.radii.full,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              // Keep it legible over whatever the simulation draws underneath.
              shadowColor: '#000',
              shadowOpacity: 0.2,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
              elevation: 4,
            }}
          >
            <Ionicons
              name={isFullscreen ? 'contract-outline' : 'expand-outline'}
              size={18}
              color={theme.colors.foreground}
            />
            <Text
              style={{
                color: theme.colors.foreground,
                fontSize: theme.typography.sizes.sm,
                fontWeight: '600',
              }}
            >
              {isFullscreen ? 'Exit' : 'Fullscreen'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
