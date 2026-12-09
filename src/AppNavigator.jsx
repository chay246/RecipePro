import React from 'react'

import {createStackNavigator} from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';

import Splash from '../screens/Splash';
import Home from '../screens/Home';
import Search from '../screens/search';
import Details from '../screens/Details';

const Stack = createStackNavigator();


const AppNavigator = () => {
  return (
    <NavigationContainer>
        <Stack.Navigator>
<Stack.Screen name="Splash" component={Splash} options={{headerShown:false}}/>
<Stack.Screen name="Home" component={Home} options={{headerShown:false}} />
<Stack.Screen name="Search" component={Search} options={{headerShown:false}}  />
<Stack.Screen name="Details" component={Details} options={{headerShown:false}}  />
        </Stack.Navigator>
    </NavigationContainer>
   
  )
}

export default AppNavigator