import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import api from '../services/api';

export default function LoginScreen({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  // Estados para controlar os erros visuais de cada campo
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);

  const handleLogin = async () => {
    // Limpa os erros ao tentar submeter novamente
    setEmailError(false);
    setPasswordError(false);

    if (!email || !password) {
      if (!email) setEmailError(true);
      if (!password) setPasswordError(true);
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/users/login', {
        email: email,
        password: password,
      });

      const token = response.data.token || response.data.data?.token || 'token_mockado_sucesso';

      if (rememberMe) {
        await AsyncStorage.setItem('@PontoComum:token', token);
        await AsyncStorage.setItem('@PontoComum:email', email);
      }

      onLoginSuccess(token, email);
    } catch (error) {
      console.error(error);
      
      const status = error.response?.status;

      // Tratamento baseado nas respostas do Java (401 = E-mail / 403 = Senha)
      if (status === 401) {
        // Cenário 1: E-mail inválido ou não cadastrado
        setEmailError(true);
        setPasswordError(false);
      } else if (status === 403) {
        // Cenário 2: O e-mail existe, mas a senha está incorreta
        setEmailError(false);
        setPasswordError(true);
      } else {
        // Fallback para outros erros (ex: 500 do servidor ou queda de conexão)
        setEmailError(true);
        setPasswordError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Bem-vindo(a) ao PontoComum</Text>
        <Text style={styles.subtitle}>Acesse seu painel para gerenciar registros de mediação.</Text>

        <Text style={styles.label}>Email Corporativo</Text>
        <View style={[styles.inputContainer, emailError && styles.inputErrorBorder]}>
          <Feather name="mail" size={20} color="#94a3b8" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="nome@empresa.com.br"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (emailError) setEmailError(false); // Limpa o erro enquanto o usuário digita
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        
        {emailError ? (
          <Text style={styles.errorText}>E-mail inválido ou não cadastrado.</Text>
        ) : (
          <Text style={styles.hintText}>O link de verificação será enviado para este endereço.</Text>
        )}

        <View style={styles.rowLabel}>
          <Text style={styles.label}>Senha</Text>
          <TouchableOpacity>
            <Text style={styles.forgotPassword}>Esqueceu sua senha?</Text>
          </TouchableOpacity>
        </View>
        
        <View style={[styles.inputContainer, passwordError && styles.inputErrorBorder]}>
          <Feather name="lock" size={20} color="#94a3b8" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#94a3b8"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (passwordError) setPasswordError(false); // Limpa o erro enquanto o usuário digita
            }}
            secureTextEntry={secureTextEntry}
          />
          <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)}>
            <Feather name={secureTextEntry ? 'eye-off' : 'eye'} size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {passwordError && (
          <Text style={styles.errorText}>Senha incorreta. Tente novamente.</Text>
        )}

        <TouchableOpacity 
          style={styles.checkboxContainer} 
          onPress={() => setRememberMe(!rememberMe)}
        >
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe && <View style={styles.checkboxInner} />}
          </View>
          <Text style={styles.checkboxLabel}>Manter-me conectado</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Entrar</Text>}
        </TouchableOpacity>

        <View style={styles.securityBox}>
          <Feather name="shield" size={20} color="#0f766e" style={{ marginRight: 8, marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.securityTitle}>Ponto de Acesso Seguro</Text>
            <Text style={styles.securityText}>
              Este terminal é monitorado por motivos de segurança. Seu endereço IP e tentativa de login serão registrados no livro de privacidade.
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.footerText}>© 2026 Resolution Center Management</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center' },
  card: { width: '90%', backgroundColor: '#fff', borderRadius: 12, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 2 },
  title: { fontSize: 22, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#1e293b', marginBottom: 8 },
  rowLabel: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, marginBottom: 8 },
  forgotPassword: { fontSize: 13, color: '#2563eb', fontWeight: '500' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 8, paddingHorizontal: 12, height: 48, borderWidth: 1, borderColor: 'transparent' },
  
  // Estilos de erro que dão o feedback visual ao usuário
  inputErrorBorder: {
    borderColor: '#ef4444', 
    backgroundColor: '#f8fafc'
  },
  errorText: {
    fontSize: 11,
    color: '#ef4444',
    fontWeight: '500',
    marginTop: 6,
  },
  
  inputIcon: { marginRight: 8 },
  input: { flex: 1, color: '#1e293b', fontSize: 15 },
  hintText: { fontSize: 11, color: '#64748b', marginTop: 4 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 24 },
  checkbox: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  checkboxChecked: { borderColor: '#2563eb' },
  checkboxInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2563eb' },
  checkboxLabel: { fontSize: 14, color: '#475569' },
  button: { backgroundColor: '#0052cc', height: 48, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  securityBox: { flexDirection: 'row', backgroundColor: '#f0fdfa', borderRadius: 8, padding: 12, marginTop: 24, borderWidth: 1, borderColor: '#ccfbf1' },
  securityTitle: { fontSize: 13, fontWeight: '600', color: '#0f766e', marginBottom: 2 },
  securityText: { fontSize: 11, color: '#115e59', lineHeight: 16 },
  footerText: { position: 'absolute', bottom: 20, fontSize: 12, color: '#94a3b8' },
});