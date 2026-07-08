import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

import { sp } from '../utils/theme';
import { useApp } from '../context/AppContext';

import HomeScreen        from '../screens/HomeScreen';
import ExamScreen        from '../screens/ExamScreen';
import ResultsScreen     from '../screens/ResultsScreen';
import AnalyticsScreen   from '../screens/AnalyticsScreen';
import ProfileScreen     from '../screens/ProfileScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import OnboardingScreen  from '../screens/OnboardingScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

function PracticeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home"    component={HomeScreen} />
      <Stack.Screen
        name="Exam"
        component={ExamScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="Results"
        component={ResultsScreen}
        options={{ gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
}

function AnalyticsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AnalyticsHome" component={AnalyticsScreen} />
      <Stack.Screen name="Leaderboard"   component={LeaderboardScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Practice:  focused ? 'school'    : 'school-outline',
            Analytics: focused ? 'bar-chart' : 'bar-chart-outline',
            Profile:   focused ? 'person'    : 'person-outline',
          };
          return (
            <Ionicons
              name={icons[route.name]}
              size={size}
              color={color}
            />
          );
        },
        tabBarActiveTintColor:   colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor:  colors.border,
          borderTopWidth:  0.5,
          paddingBottom:   4,
          height:          60,
        },
        tabBarLabelStyle: {
          fontSize:      12,
          fontWeight:    '500',
          paddingBottom: 2,
        },
      })}
    >
      <Tab.Screen name="Practice"  component={PracticeStack} />
      <Tab.Screen name="Analytics" component={AnalyticsStack} />
      <Tab.Screen name="Profile"   component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { hasOnboarded, completeOnboarding } = useApp();

  return (
    <NavigationContainer>
      {hasOnboarded
        ? <MainTabs />
        : <OnboardingScreen onComplete={completeOnboarding} />
      }
    </NavigationContainer>
  );
}