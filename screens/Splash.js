import { View, Text, Image, StyleSheet } from 'react-native'
import * as Animatable from 'react-native-animatable';
import React, { useEffect } from 'react'
import { useNavigation } from '@react-navigation/native';

const styles = StyleSheet.create({
    container:{
        flex:1,
        backgroundColor:'green',
        alignItems:'center',
        justifyContent:'center' 
    },
    appname:{
 fontSize:40,
 fontWeight:'bold',
 color:'white'
    },
    tagline:{
        fontSize:20,
        position:'absolute',
        top:100,
        fontStyle:'italic',
        fontWeight:'600',
        color:'black'
    }
})

const Splash = () => {
    const navigation = useNavigation();
    useEffect(()=>{
        const timer = setTimeout(() => {
            navigation.replace('Home');
        }, 1200);

        return () => clearTimeout(timer);
    }, [navigation])

  return (
    <View style={styles.container}>
        <Animatable.Image animation ={'slideInUp'} duration={1000}
  source={require("../assets/recipe-logo.png")}
  style={{
    width: 250,
    height: 250,
    resizeMode: "contain",
  }}
/>
      <Animatable.Text animation ={'slideInUp'} duration={1000}
        style={styles.appname}
      >
        Recipe Pro
      </Animatable.Text>
      <Animatable.Text animation ={'slideInUp'} duration={1000}
        style={styles.tagline}
      >
        Discover Recipes from Around the World
      </Animatable.Text>
    </View>
  )
}

export default Splash