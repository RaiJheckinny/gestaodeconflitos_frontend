import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';

const Stack = createNativeStackNavigator();

const isTokenExpired = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let strPuras = base64.replace(/=+$/, ''); 
    let jsonString = '';
    
    for (let i = 0; i < strPuras.length; i += 4) {
      const c1 = chars.indexOf(strPuras.charAt(i));
      const c2 = chars.indexOf(strPuras.charAt(i + 1));
      const c3 = i + 2 < strPuras.length ? chars.indexOf(strPuras.charAt(i + 2)) : 64;
      const c4 = i + 3 < strPuras.length ? chars.indexOf(strPuras.charAt(i + 3)) : 64;
      
      const byte1 = (c1 << 2) | (c2 >> 4);
      const byte2 = ((c2 & 15) << 4) | (c3 >> 2);
      const byte3 = ((c3 & 3) << 6) | c4;
      
      jsonString += String.fromCharCode(byte1);
      if (c3 !== 64) jsonString += String.fromCharCode(byte2);
      if (c4 !== 64) jsonString += String.fromCharCode(byte3);
    }

    const { exp } = JSON.parse(jsonString);
    const agoraInSegundos = Math.floor(Date.now() / 1000);

    return agoraInSegundos >= exp;
  } catch (error) {
    return true; 
  }
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const tokenSalvo = await AsyncStorage.getItem('@PontoComum:token');
        const emailSalvo = await AsyncStorage.getItem('@PontoComum:email');

        if (tokenSalvo && emailSalvo) {
          if (isTokenExpired(tokenSalvo)) {
            console.log("O tempo do token acabou. Limpando credenciais...");
            await AsyncStorage.removeItem('@PontoComum:token');
            await AsyncStorage.removeItem('@PontoComum:email');
            setUserToken(null);
            setUserEmail(null);
          } else {
            setUserToken(tokenSalvo);
            setUserEmail(emailSalvo);
          }
        }
      } catch (error) {
        console.error('Erro ao ler dados de autenticação local:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkLoginStatus();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0052cc" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userToken === null ? (
          <Stack.Screen name="Login">
            {(props) => (
              <LoginScreen 
                {...props} 
                onLoginSuccess={(token, email) => {
                  setUserToken(token);
                  setUserEmail(email);
                }} 
              />
            )}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Dashboard">
            {(props) => (
              <DashboardScreen 
                {...props} 
                token={userToken} 
                emailUsuario={userEmail} 
                onLogout={async () => {
                  await AsyncStorage.removeItem('@PontoComum:token');
                  await AsyncStorage.removeItem('@PontoComum:email');
                  setUserToken(null);
                  setUserEmail(null);
                }} 
              />
            )}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
});