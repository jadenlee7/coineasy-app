import React from 'react'
import { StyleSheet } from 'react-native'
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';

import BottomTabsNavigator from './BottomTabsNavigator';
import ProfileSelected from '../screens/Navigation/Profile/ProfileSelected';
import Notifications from '../screens/Navigation/Notifications';
import PostDetails from '../screens/Navigation/PostDetails';
import FollowNavigation from '../screens/Navigation/Follow/FollowNavigation';
import FlashMessage from 'react-native-flash-message';
import ConversationScreen from '../screens/Navigation/Chat/ConversationScreen';
import ConversationDetails from '../screens/Navigation/Chat/ConversationDetails';
import RewardHistory from '../screens/Navigation/RewardHistory';
import CourseSelectorScreen from '../screens/Navigation/Trophies/CourseSelectorScreen';
import CourseDetailScreen from '../screens/Navigation/Trophies/CourseDetailScreen';
import TrophiePresentation from '../screens/Navigation/Trophies/TrophiePresentationScreen';
import OrangeNavigation from '../screens/Navigation/OrangeNavigation';
import Search from '../screens/Search';
import Categories from '../screens/Categories';
import DailyRun from '../screens/DailyRun';
import DailyRunPracticeMissions from '../screens/DailyRunPracticeMissions';
import CaseFiles from '../screens/CaseFiles';
import WeeklyOnchainBoss from '../screens/WeeklyOnchainBoss';
import { WEEKLY_ONCHAIN_BOSS_W0_ENABLED } from '../data/weeklyOnchainBoss.mjs';
import UniversityPath from '../screens/UniversityPath';
import UniversityQuiz from '../screens/UniversityQuiz';
import KnowledgeQuests from '../screens/KnowledgeQuests';
import ExploreWebView from '../screens/ExploreWebView';
import CommunityFeed from '../screens/CommunityFeed';
import News from '../screens/News';
import Trophies from '../screens/Trophies';

// const Stack = createNativeStackNavigator();

const Stack = createStackNavigator();

const AppNavigator = ({ navigationRef, onNavigationReady }) => {
    return (
        <>
            <NavigationContainer ref={navigationRef} onReady={onNavigationReady}>
                <Stack.Navigator>
                    <Stack.Screen name="Navigator" component={BottomTabsNavigator} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="ProfileSelected" component={ProfileSelected} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="Notifications" component={Notifications} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="PostDetails" component={PostDetails} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="FollowNavigation" component={FollowNavigation} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="ConversationScreen" component={ConversationScreen} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="ConversationDetails" component={ConversationDetails} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="OrangeNavigation" component={OrangeNavigation} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="RewardHistory" component={RewardHistory} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="CourseSelector" component={CourseSelectorScreen} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="CourseDetail" component={CourseDetailScreen} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="TrophiePresentation" component={TrophiePresentation} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="Search" component={Search} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="Categories" component={Categories} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="DailyRun" component={DailyRun} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="DailyRunPracticeMissions" component={DailyRunPracticeMissions} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="CaseFiles" component={CaseFiles} options={{ headerShown: false, gestureEnabled: true }} />
                    {WEEKLY_ONCHAIN_BOSS_W0_ENABLED ? (
                        <Stack.Screen name="WeeklyOnchainBoss" component={WeeklyOnchainBoss} options={{ headerShown: false, gestureEnabled: true }} />
                    ) : null}
                    <Stack.Screen name="UniversityPath" component={UniversityPath} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="UniversityQuiz" component={UniversityQuiz} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="KnowledgeQuests" component={KnowledgeQuests} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="ExploreWebView" component={ExploreWebView} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="CommunityFeed" component={CommunityFeed} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="News" component={News} options={{ headerShown: false, gestureEnabled: true }} />
                    <Stack.Screen name="Trophies" component={Trophies} options={{ headerShown: false, gestureEnabled: true }} />
                </Stack.Navigator>
            </NavigationContainer>

            <FlashMessage position="top" statusBarHeight={40} style={{position: 'absolute',zIndex: 9999999999}}/>
        </>
    )
}

export default AppNavigator

const styles = StyleSheet.create({

})
