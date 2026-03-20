import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { useSelector, useDispatch } from 'react-redux';
import auth from '@react-native-firebase/auth';

import {
  selectIsAuthenticated,
  selectIsProfileComplete,
  selectIsPaired,
  setUser,
  setUserProfile,
} from '../store/slices/authSlice';
import { selectDarkMode } from '../store/slices/settingsSlice';

import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import DrawNavigator from './DrawNavigator';

// Standalone screens imported directly
import PairPartnerScreen from '../screens/home/PairPartnerScreen';
import ProfileSetupScreen from '../screens/auth/ProfileSetupScreen';
import CollaborativeCanvas from '../screens/draw/CollaborativeCanvas';
import BlindDrawCanvas from '../screens/draw/BlindDrawCanvas';
import BlindRevealScreen from '../screens/draw/BlindRevealScreen';
import DrawingCompleteScreen from '../screens/draw/DrawingCompleteScreen';
import CreateWallpaperScreen from '../screens/wallpaper/CreateWallpaperScreen';
import WallpaperOverlayScreen from '../screens/wallpaper/WallpaperOverlayScreen';
import WallpaperPreviewScreen from '../screens/wallpaper/WallpaperPreviewScreen';
import ActiveWallpaperView from '../screens/wallpaper/ActiveWallpaperView';
import GalleryDetailScreen from '../screens/gallery/GalleryDetailScreen';
import PublicGalleryScreen from '../screens/gallery/PublicGalleryScreen';
import CoupleStatsScreen from '../screens/profile/CoupleStatsScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';

import { COLORS } from '../theme';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isProfileComplete = useSelector(selectIsProfileComplete);
  const isPaired = useSelector(selectIsPaired);
  const darkMode = useSelector(selectDarkMode);

  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(async (user) => {
      if (user) {
        dispatch(setUser({
          uid: user.uid,
          phoneNumber: user.phoneNumber,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        }));

        // Fetch user profile from Firestore
        try {
          const firestore = require('@react-native-firebase/firestore').default;
          const userDoc = await firestore().collection('users').doc(user.uid).get();
          if (userDoc.exists) {
            const data = userDoc.data();
            // Convert Firestore Timestamps to plain numbers for Redux
            const serialized = {};
            Object.keys(data).forEach(key => {
              const val = data[key];
              serialized[key] = val && typeof val === 'object' && val.seconds !== undefined && val.nanoseconds !== undefined
                ? val.seconds * 1000 + Math.floor(val.nanoseconds / 1000000)
                : val;
            });
            dispatch(setUserProfile({ id: userDoc.id, ...serialized }));
          }
        } catch (e) {
          console.log('Error fetching user profile:', e);
        }
      } else {
        dispatch(setUser(null));
        dispatch(setUserProfile(null));
      }

      if (initializing) setInitializing(false);
    });

    return subscriber;
  }, [dispatch, initializing]);

  const navigationTheme = {
    dark: darkMode,
    colors: {
      primary: COLORS.primary,
      background: darkMode ? COLORS.background.dark : COLORS.background.light,
      card: darkMode ? COLORS.card.dark : COLORS.card.light,
      text: darkMode ? COLORS.text.dark : COLORS.text.light,
      border: darkMode ? COLORS.border.dark : COLORS.border.light,
      notification: COLORS.primary,
    },
  };

  if (initializing) return null;

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        barStyle={darkMode ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          ...TransitionPresets.SlideFromRightIOS,
        }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : !isProfileComplete ? (
          <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        ) : !isPaired ? (
          <Stack.Screen name="PairPartner" component={PairPartnerScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabNavigator} />

            {/* Drawing Flow */}
            <Stack.Screen name="ModeSelection" component={DrawNavigator} />
            <Stack.Screen
              name="CollaborativeCanvas"
              component={CollaborativeCanvas}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="BlindDrawCanvas"
              component={BlindDrawCanvas}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="BlindReveal"
              component={BlindRevealScreen}
              options={{ ...TransitionPresets.ModalFadeTransition }}
            />
            <Stack.Screen
              name="DrawingComplete"
              component={DrawingCompleteScreen}
              options={{ ...TransitionPresets.ModalSlideFromBottomIOS }}
            />

            {/* Wallpaper Flow */}
            <Stack.Screen name="CreateWallpaper" component={CreateWallpaperScreen} />
            <Stack.Screen name="WallpaperOverlay" component={WallpaperOverlayScreen} />
            <Stack.Screen
              name="WallpaperPreview"
              component={WallpaperPreviewScreen}
              options={{ ...TransitionPresets.ModalSlideFromBottomIOS }}
            />
            <Stack.Screen name="ActiveWallpaper" component={ActiveWallpaperView} />

            {/* Gallery Flow */}
            <Stack.Screen name="GalleryDetail" component={GalleryDetailScreen} />
            <Stack.Screen name="PublicGallery" component={PublicGalleryScreen} />

            {/* Profile Flow */}
            <Stack.Screen name="CoupleStats" component={CoupleStatsScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="PairPartner" component={PairPartnerScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
