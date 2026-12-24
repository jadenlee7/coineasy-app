import React, { useContext } from 'react';
import { View } from 'react-native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Home from '../screens/Home';
import UniversityPath from '../screens/UniversityPath';
import ExploreHub from '../screens/ExploreHub';
import Profile from '../screens/Profile';
import * as Haptics from 'expo-haptics';

import { NavHomeIcon, NavProfileIcon, NavSearchIcon, NavCourseIcon } from "../components/Icons";
import { GlobalContext } from '../contexts/GlobalContext';
import NewFeatureModal from '../components/modals/NewFeatureModal';
import { COINEASY_BRAND } from '../utils/coineasyBrand.mjs';

const Tab = createBottomTabNavigator();

const BottomTabsNavigator = () => {
    const { newFeatureVis } = useContext(GlobalContext);

    const showIcons = (title) => {
        return (
            {
                tabBarLabel: '',
                tabBarIcon: ({ focused }) => (
                    title == 'home' ?
                        <View style={{marginTop: '20%', width: 60, alignItems: 'center'}}>
                            <NavHomeIcon color={focused ? COINEASY_BRAND.primary : "#959595" } />
                        </View>
                    : title == 'learn' ?
                        <View style={{marginTop: '20%', width: 60, alignItems: 'center'}}>
                            <NavCourseIcon color={focused ? COINEASY_BRAND.primary : "#959595" }/>
                        </View>
                    : title == 'explore' ?
                        <View style={{marginTop: '20%', width: 60, alignItems: 'center'}}>
                            <NavSearchIcon color={focused ? COINEASY_BRAND.primary : "#959595" }/>
                        </View>
                    :
                        <View style={{marginTop: '20%', width: 60, alignItems: 'center'}}>
                            <NavProfileIcon color={focused ? COINEASY_BRAND.primary : "#959595" }/>
                        </View>
                ),
                tabBarStyle: {
                    minHeight: 60,
                    borderTopWidth: 0,
                    elevation: 0,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0,
                    backgroundColor: COINEASY_BRAND.surface,
                },
                tabBarActiveTintColor: COINEASY_BRAND.primary,
                tabBarInactiveTintColor: "#959595",
                lazy: false
            }
        )
    }

    return (
        <>
            <Tab.Navigator screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true }} style={{minHeight: 150}}>
                <Tab.Screen name="Home" component={Home} options={showIcons('home')}
                    listeners={{
                        tabPress: () => {
                            Haptics.selectionAsync();
                        },
                    }}
                />
                <Tab.Screen name="Learn" component={UniversityPath} options={showIcons('learn')}
                    listeners={{
                        tabPress: () => {
                            Haptics.selectionAsync();
                        },
                    }}
                />
                <Tab.Screen name="Explore" component={ExploreHub} options={showIcons('explore')}
                    listeners={{
                        tabPress: () => {
                            Haptics.selectionAsync();
                        },
                    }}
                />
                <Tab.Screen name="Profile" component={Profile} options={showIcons('profile')}
                    listeners={{
                        tabPress: () => {
                            Haptics.selectionAsync();
                        },
                    }}
                />
            </Tab.Navigator>

            {newFeatureVis && (
                <View style={{
                    zIndex: 9999,
                    position: 'absolute',
                    flex: 1,
                    width: '100%',
                    height:'100%',
                }}>
                    <NewFeatureModal />
                </View>
            )}
        </>
    )
};

export default BottomTabsNavigator
