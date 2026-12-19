import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { COINEASY_BRAND } from '../utils/coineasyBrand.mjs';
import { getExploreDestination, isAllowedExploreUrl } from '../utils/exploreDestinations.mjs';

export default function ExploreWebView({ navigation, route }) {
  const webRef = useRef(null);
  const destination = getExploreDestination(route.params?.destinationId);
  const title = route.params?.title || destination?.title || 'CoinEasy';
  const url = route.params?.url || destination?.url;
  const allowed = useMemo(() => isAllowedExploreUrl(url), [url]);
  const [loading, setLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);

  function onBack() {
    if (canGoBack && webRef.current) {
      webRef.current.goBack();
      return;
    }
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>뒤로</Text>
        </TouchableOpacity>
        <Text numberOfLines={1} style={styles.headerTitle}>{title}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>닫기</Text>
        </TouchableOpacity>
      </View>
      {!allowed ? (
        <View style={styles.blocked}>
          <Text style={styles.blockedText}>허용된 CoinEasy 주소만 열 수 있어요.</Text>
        </View>
      ) : (
        <View style={styles.webWrap}>
          <WebView
            onLoadEnd={() => setLoading(false)}
            onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
            onShouldStartLoadWithRequest={(request) => isAllowedExploreUrl(request.url)}
            ref={webRef}
            source={{ uri: url }}
            startInLoadingState
          />
          {loading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={COINEASY_BRAND.primary} />
            </View>
          ) : null}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COINEASY_BRAND.cream, flex: 1 },
  header: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.surface,
    borderBottomColor: COINEASY_BRAND.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerButton: { minWidth: 48, paddingVertical: 6 },
  headerButtonText: { color: COINEASY_BRAND.primary, fontFamily: 'GmarketBold', fontSize: 13 },
  headerTitle: { color: COINEASY_BRAND.ink, flex: 1, fontFamily: 'GmarketBold', fontSize: 15, textAlign: 'center' },
  webWrap: { flex: 1 },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blocked: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 24 },
  blockedText: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketMedium', fontSize: 14, textAlign: 'center' },
});
