import React from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';

import ModeSelectionScreen from '../screens/draw/ModeSelectionScreen';
import CollaborativeCanvas from '../screens/draw/CollaborativeCanvas';
import BlindDrawCanvas from '../screens/draw/BlindDrawCanvas';
import BlindRevealScreen from '../screens/draw/BlindRevealScreen';
import DrawingCompleteScreen from '../screens/draw/DrawingCompleteScreen';

const Stack = createStackNavigator();

const DrawNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        ...TransitionPresets.SlideFromRightIOS,
      }}>
      <Stack.Screen name="ModeSelection" component={ModeSelectionScreen} />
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
        options={{
          gestureEnabled: false,
          ...TransitionPresets.ModalFadeTransition,
        }}
      />
      <Stack.Screen
        name="DrawingComplete"
        component={DrawingCompleteScreen}
        options={{ ...TransitionPresets.ModalSlideFromBottomIOS }}
      />
    </Stack.Navigator>
  );
};

export default DrawNavigator;
