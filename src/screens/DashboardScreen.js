import React, { useState, useEffect } from 'react'; // Traz o React e os Hooks
import { StyleSheet, View, Text, Image, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import api from '../services/api';

export default function DashboardScreen({ token, emailUsuario, onLogout }) {
 const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      try {
        
        // Fazendo o GET enviando Headers E Params (E-mail)
        const response = await api.get('/users/perfil', {
          headers: { 
            Authorization: `Bearer ${token}` 
          },
          params: {
            email: emailUsuario 
          }
        });
        
        console.log("Resposta do Railway:", response.data);
        setUserData(response.data); 
      } catch (error) {
        console.error("Erro ao buscar dados:", error.response?.data || error.message);
      } finally {
        setLoading(false);
      }
    }

    if (token && emailUsuario) {
      fetchUserData();
    }

  }, [token, emailUsuario]);

  const formatarUltimoAcesso = (dataIso) => {
  if (!dataIso) return "Nenhum acesso registrado";

  const dataFronteira = new Date(dataIso);
  const hoje = new Date();
  
  // Criando a data de ontem para comparação
  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);

  // ⏰ Lógica para o Horário de 12h (AM/PM)
  let horas = dataFronteira.getHours();
  const minutos = String(dataFronteira.getMinutes()).padStart(2, '0');
  const ampm = horas >= 12 ? 'PM' : 'AM';
  
  horas = horas % 12;
  horas = horas ? horas : 12; // O ponteiro 00:00 deve virar 12 AM
  const horasFormatadas = String(horas).padStart(2, '0');
  const horarioFormatado = `${horasFormatadas}:${minutos} ${ampm}`;

  // 📅 Lógica para descobrir se é Hoje, Ontem ou outra data anterior
  if (dataFronteira.toDateString() === hoje.toDateString()) {
    return `Hoje, às ${horarioFormatado}`;
  } else if (dataFronteira.toDateString() === ontem.toDateString()) {
    return `Ontem, às ${horarioFormatado}`;
  } else {
    // Caso seja mais antigo, mostra a data normal (Ex: 20/06/2026)
    const dataNormal = dataFronteira.toLocaleDateString('pt-BR');
    return `${dataNormal}, às ${horarioFormatado}`;
  }
};
  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PontoComum</Text>
        <TouchableOpacity onPress={onLogout}>
          <Feather name="log-out" size={22} color="#64748b" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Image
            source={{ uri: userData?.url_photo }}
            style={styles.avatar}
          />
          <Text style={styles.profileName}>{userData?.name}</Text>
          <Text style={styles.profileRole}>{userData?.position}</Text>

          <View style={styles.infoRow}>
            <Feather name="briefcase" size={16} color="#64748b" style={styles.infoIcon} />
            <Text style={styles.infoText}>Dep: {userData?.department}</Text>
          </View>
          <View style={styles.infoRow}>
            <Feather name="mail" size={16} color="#64748b" style={styles.infoIcon} />
            <Text style={styles.infoText}>{userData?.email}</Text>
          </View>
        </View>

        {/* Privacy Registry Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Feather name="shield" size={18} color="#0f766e" style={{ marginRight: 6 }} />
            <Text style={styles.sectionTitleGreen}>Registro de privacidade</Text>
          </View>
          <View style={styles.logBox}>
            <Feather name="clock" size={18} color="#64748b" style={{ marginRight: 10 }} />
            <View>
              <Text style={styles.logTitle}>Acesso ao perfil</Text>
              <Text style={styles.logTime}>{formatarUltimoAcesso(userData?.last_accessed)}</Text>
            </View>
          </View>
        </View>

        {/* My Records Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRowInline}>
            <Text style={styles.sectionTitle}>Meus registros</Text>
            <TouchableOpacity style={styles.verTudoBtn}>
              <Text style={styles.verTudoText}>Ver tudo</Text>
              <Feather name="arrow-right" size={14} color="#2563eb" />
            </TouchableOpacity>
          </View>

          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Você ainda não possui registros</Text>
            <TouchableOpacity style={styles.createRecordBtn}>
              <Feather name="plus-circle" size={18} color="#64748b" style={{ marginRight: 6 }} />
              <Text style={styles.createRecordText}>Crie seu primeiro registro</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Tab Bar Simulation */}
      <View style={styles.bottomTab}>
        <TouchableOpacity style={styles.tabItem}>
          <Feather name="layout" size={22} color="#2563eb" />
          <Text style={[styles.tabText, styles.tabTextActive]}>Painel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <Feather name="plus-circle" size={22} color="#64748b" />
          <Text style={styles.tabText}>Nova Ocorrência</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { height: 56, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#e2e8f0' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b' },
  scrollContent: { padding: 16, paddingBottom: 100 },
  profileCard: { backgroundColor: '#fff', borderRadius: 12, padding: 24, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 12 },
  profileName: { fontSize: 22, fontWeight: '700', color: '#1e293b' },
  profileRole: { fontSize: 12, fontWeight: '600', color: '#64748b', letterSpacing: 1, marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, width: '100%', justifyContent: 'flex-start', paddingHorizontal: 16 },
  infoIcon: { marginRight: 10 },
  infoText: { fontSize: 14, color: '#475569' },
  sectionCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionHeaderRowInline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitleGreen: { fontSize: 14, fontWeight: '600', color: '#0f766e' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  verTudoBtn: { flexDirection: 'row', alignItems: 'center' },
  verTudoText: { fontSize: 13, color: '#2563eb', fontWeight: '600', marginRight: 4 },
  logBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 8, padding: 12 },
  logTitle: { fontSize: 14, fontWeight: '500', color: '#334155' },
  logTime: { fontSize: 12, color: '#64748b', marginTop: 2 },
  emptyContainer: { alignItems: 'center', paddingVertical: 24 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#1e293b', marginBottom: 16 },
  createRecordBtn: { flexDirection: 'row', alignItems: 'center' },
  createRecordText: { fontSize: 14, color: '#64748b', fontWeight: '500' },
  bottomTab: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 65, backgroundColor: '#fff', flexDirection: 'row', borderTopWidth: 1, borderColor: '#e2e8f0', paddingBottom: 10 },
  tabItem: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabText: { fontSize: 11, color: '#64748b', marginTop: 4, fontWeight: '500' },
  tabTextActive: { color: '#2563eb' },
});