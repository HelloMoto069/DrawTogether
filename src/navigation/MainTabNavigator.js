import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useSelector } from 'react-redux';
import { selectDarkMode } from '../store/slices/settingsSlice';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, SIZES, SPACING, SHADOWS } from '../theme';
import useTheme from '../hooks/useTheme';

import HomeScreen from '../screens/home/HomeScreen';
import ModeSelectionScreen from '../screens/draw/ModeSelectionScreen';
import WallpaperHomeScreen from '../screens/wallpaper/WallpaperHomeScreen';
import GalleryScreen from '../screens/gallery/GalleryScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

const DrawTabButton = ({ children, onPress }) => {
  const isDark = useSelector(selectDarkMode);
  return (
    <View style={styles.drawTabContainer}>
      <LinearGradient
        colors={COLORS.gradient.primary}
        style={[styles.drawTabGradient, { borderColor: isDark ? COLORS.card.dark : COLORS.white }]}>
        <View style={styles.drawTabInner}>
          {children}
        </View>
      </LinearGradient>
    </View>
  );
};

const MainTabNavigator = () => {
  const { darkMode, colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Draw':
              iconName = focused ? 'brush' : 'brush-outline';
              break;
            case 'Wallpaper':
              iconName = focused ? 'phone-portrait' : 'phone-portrait-outline';
              break;
            case 'Gallery':
              iconName = focused ? 'images' : 'images-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
          }

          if (route.name === 'Draw') {
            return <Icon name={iconName} size={26} color={COLORS.white} />;
          }

          return <Icon name={iconName} size={22} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: darkMode ? COLORS.grey500 : COLORS.grey400,
        tabBarLabelStyle: {
          fontFamily: FONTS.body.medium,
          fontSize: 10,
          marginTop: -2,
          marginBottom: Platform.OS === 'ios' ? 0 : 4,
        },
        tabBarStyle: {
          backgroundColor: darkMode ? COLORS.card.dark : COLORS.white,
          borderTopWidth: darkMode ? StyleSheet.hairlineWidth : 0,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 85 : 65,
          paddingBottom: Platform.OS === 'ios' ? 25 : 8,
          paddingTop: 8,
          ...SHADOWS.lg,
        },
        tabBarHideOnKeyboard: true,
      })}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Gallery"
        component={GalleryScreen}
        options={{ tabBarLabel: 'Gallery' }}
      />
      <Tab.Screen
        name="Draw"
        component={ModeSelectionScreen}
        options={{
          tabBarLabel: '',
          tabBarButton: (props) => <DrawTabButton {...props} />,
        }}
      />
      <Tab.Screen
        name="Wallpaper"
        component={WallpaperHomeScreen}
        options={{ tabBarLabel: 'Wallpaper' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  drawTabContainer: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  drawTabGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
  },
  drawTabInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MainTabNavigator;
