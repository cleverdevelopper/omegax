import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

interface FloatingTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  navigateToTab: (routeKey: string) => void;
}

function HomeTabIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V10.5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 21V13H15V21"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TicketTabIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 7C3 5.89543 3.89543 5 5 5H19C20.1046 5 21 5.89543 21 7V10C19.8954 10 19 10.8954 19 12C19 13.1046 19.8954 14 21 14V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V14C4.10457 14 5 13.1046 5 12C5 10.8954 4.10457 10 3 10V7Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M10 9V15M14 9V15" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function RouteTabIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C8.68629 2 6 4.68629 6 8C6 12.2 12 18 12 18C12 18 18 12.2 18 8C18 4.68629 15.3137 2 12 2Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="8" r="2.2" stroke={color} strokeWidth={1.8} />
      <Path d="M5 21H19" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function ProfileTabIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Circle cx="12" cy="9.5" r="2.8" stroke={color} strokeWidth={1.8} />
      <Path
        d="M7 18.2C8.2 16.2 9.9 15.2 12 15.2C14.1 15.2 15.8 16.2 17 18.2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function FloatingTabBar({ state, navigateToTab }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const barWidth = Platform.OS === 'web' ? Math.min(windowWidth - 40, 440) : windowWidth - 40;

  const activeRouteName = state.routes[state.index]?.name;

  const navigateTo = (routeName: string) => {
    const targetRoute = state.routes.find((r) => r.name === routeName);
    if (targetRoute) {
      navigateToTab(targetRoute.key);
    }
  };

  const isHomeActive = activeRouteName === 'home';

  return (
    <View style={[styles.tabBarOuter, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.tabBarRow, { width: barWidth }]}>
        <Pressable
          onPress={() => navigateTo('home')}
          accessibilityRole="tab"
          accessibilityLabel="Início"
          accessibilityState={{ selected: isHomeActive }}
          style={({ pressed }) => [
            styles.homeCircleButton,
            isHomeActive ? styles.homeCircleActive : styles.homeCircleInactive,
            pressed && styles.pressed,
          ]}>
          <HomeTabIcon color={isHomeActive ? '#FFFFFF' : '#1E293B'} />
        </Pressable>

        <View style={styles.pillBar}>
          <Pressable
            onPress={() => navigateTo('tickets')}
            accessibilityRole="tab"
            accessibilityLabel="Bilhetes"
            accessibilityState={{ selected: activeRouteName === 'tickets' }}
            style={({ pressed }) => [styles.pillTabButton, pressed && styles.pressed]}>
            <TicketTabIcon color={activeRouteName === 'tickets' ? '#4338CA' : '#1E293B'} />
          </Pressable>

          <Pressable
            onPress={() => navigateTo('routes')}
            accessibilityRole="tab"
            accessibilityLabel="Rotas"
            accessibilityState={{ selected: activeRouteName === 'routes' }}
            style={({ pressed }) => [styles.pillTabButton, pressed && styles.pressed]}>
            <RouteTabIcon color={activeRouteName === 'routes' ? '#4338CA' : '#1E293B'} />
          </Pressable>

          <Pressable
            onPress={() => navigateTo('profile')}
            accessibilityRole="tab"
            accessibilityLabel="Perfil"
            accessibilityState={{ selected: activeRouteName === 'profile' }}
            style={({ pressed }) => [styles.pillTabButton, pressed && styles.pressed]}>
            <ProfileTabIcon color={activeRouteName === 'profile' ? '#4338CA' : '#1E293B'} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen name="home" options={{ title: 'Início' }} />
      <Tabs.Screen name="tickets" options={{ title: 'Bilhetes' }} />
      <Tabs.Screen name="routes" options={{ title: 'Rotas' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
      <Tabs.Screen name="search-results" options={{ title: 'Viagens Disponíveis' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  tabBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  homeCircleButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
  homeCircleActive: {
    backgroundColor: '#4338CA',
  },
  homeCircleInactive: {
    backgroundColor: '#FFFFFF',
  },
  pillBar: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  pillTabButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
