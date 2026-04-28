import React from 'react';
import {
  View, Text, ScrollView,
  Image, Switch, StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useShop }  from '../context/ShopContext';
import { ScreenHeader } from '../navigation/AppNavigator';

function InfoRow({ icon, label, value, theme }) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
      <View style={[styles.infoIcon, { backgroundColor: theme.primary + '18' }]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <View style={styles.infoContent}>
        <Text style={[styles.infoLabel, { color: theme.subtext }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { theme, darkMode, toggleDarkMode } = useTheme();
  const { cart, wishlist, history, cartCount } = useShop();
  const mahasiswa = {
    nama:    'Axell Muhamad Raihan',
    nim:     '00000112638',
    kelas:   'IF670_A',
    prodi:   'Informatika',
    kampus:  'Universitas Multimedia Nusantara',
    foto:    'https://media.licdn.com/dms/image/v2/D4E03AQE2OTAvbSNYDg/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1693066881276?e=1777507200&v=beta&t=tIiYO_V5CxgTAp-LsaAt_1UP3V6eAfCDWKovc3hDuvs',
  };

  const stats = [
    { icon: '🛒', label: 'Keranjang',  value: cartCount },
    { icon: '❤️', label: 'Wishlist',   value: wishlist.length },
    { icon: '📋', label: 'Transaksi',  value: history.length },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader navigation={navigation} title="Profil Saya" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero profil ── */}
        <View style={[styles.hero, { backgroundColor: theme.primary }]}>
          <Image source={{ uri: mahasiswa.foto }} style={styles.avatar} />
          <Text style={styles.heroName}>{mahasiswa.nama}</Text>
          <Text style={styles.heroNim}>{mahasiswa.nim}</Text>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{mahasiswa.kelas}</Text>
          </View>
        </View>

        {/* ── Stats ── */}
        <View style={[styles.statsRow, {
          backgroundColor: theme.card, borderColor: theme.border,
        }]}>
          {stats.map((s, i) => (
            <View
              key={i}
              style={[
                styles.statItem,
                i < stats.length - 1 && {
                  borderRightWidth: 1, borderRightColor: theme.border,
                }
              ]}
            >
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={[styles.statValue, { color: theme.primary }]}>
                {s.value}
              </Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {/* ── Informasi mahasiswa ── */}
        <View style={[styles.section, {
          backgroundColor: theme.card, borderColor: theme.border,
        }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            👤  Informasi Mahasiswa
          </Text>
          <InfoRow icon="🪪" label="Nama Lengkap"  value={mahasiswa.nama}   theme={theme} />
          <InfoRow icon="🔢" label="NIM"            value={mahasiswa.nim}    theme={theme} />
          <InfoRow icon="📚" label="Kode Kelas"     value={mahasiswa.kelas}  theme={theme} />
          <InfoRow icon="🎓" label="Program Studi"  value={mahasiswa.prodi}  theme={theme} />
          <InfoRow icon="🏫" label="Universitas"    value={mahasiswa.kampus} theme={theme} />
        </View>

        {/* ── Pengaturan app ── */}
        <View style={[styles.section, {
          backgroundColor: theme.card, borderColor: theme.border,
        }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            ⚙️  Pengaturan
          </Text>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.infoIcon, { backgroundColor: theme.primary + '18' }]}>
                <Text style={{ fontSize: 16 }}>{darkMode ? '🌙' : '☀️'}</Text>
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>
                  Mode Gelap
                </Text>
                <Text style={[styles.settingSubLabel, { color: theme.subtext }]}>
                  {darkMode ? 'Aktif' : 'Nonaktif'}
                </Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: theme.border, true: theme.primary + 'aa' }}
              thumbColor={darkMode ? theme.primary : '#f0f0f0'}
            />
          </View>
        </View>

        {/* ── Tentang app ── */}
        <View style={[styles.section, {
          backgroundColor: theme.card, borderColor: theme.border,
        }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            🌿  Tentang KopDes-Keren
          </Text>
          <InfoRow icon="📱" label="Nama App"         value="KopDes-Keren"              theme={theme} />
          <InfoRow icon="🏷️" label="Versi"            value="1.0.0"                     theme={theme} />
          <InfoRow icon="⚛️" label="Framework"        value="React Native (Expo)"        theme={theme} />
          <InfoRow icon="🗄️" label="State Management" value="React Context API"          theme={theme} />
          <InfoRow icon="🎯" label="Mata Kuliah"       value="IF670 Mobile Cross Platform" theme={theme} />
        </View>

        <Text style={[styles.footer, { color: theme.subtext }]}>
          KopDes-Keren · UTS IF670 · {mahasiswa.kelas} · 2026
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: 40 },

  // Hero
  hero: {
    alignItems: 'center',
    paddingTop: 28, paddingBottom: 32, paddingHorizontal: 20,
  },
  avatar: {
    width: 96, height: 96, borderRadius: 48,
    borderWidth: 3, borderColor: '#FFFFFF',
    backgroundColor: '#E8E4DC', marginBottom: 12,
  },
  heroName: {
    color: '#FFFFFF', fontSize: 22,
    fontWeight: '800', marginBottom: 4, textAlign: 'center',
  },
  heroNim: {
    color: 'rgba(255,255,255,0.8)', fontSize: 13,
    fontWeight: '600', letterSpacing: 1, marginBottom: 10,
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5,
  },
  heroBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

  // Stats
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16, marginTop: -20,
    borderRadius: 16, borderWidth: 1,
    elevation: 4, shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1, shadowRadius: 6,
    marginBottom: 16, overflow: 'hidden',
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statIcon:  { fontSize: 18, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '900', marginBottom: 2 },
  statLabel: { fontSize: 10, fontWeight: '600', textAlign: 'center' },

  // Section
  section: {
    borderRadius: 18, marginHorizontal: 16,
    marginBottom: 14, borderWidth: 1, overflow: 'hidden',
    elevation: 2, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', padding: 16, paddingBottom: 8 },

  // Info row
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1,
  },
  infoIcon: {
    width: 36, height: 36, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 10, fontWeight: '600', marginBottom: 1, letterSpacing: 0.3 },
  infoValue: { fontSize: 13, fontWeight: '700' },

  // Setting
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingLabel: { fontSize: 14, fontWeight: '600' },
  settingSubLabel: { fontSize: 11, marginTop: 1 },

  footer: { textAlign: 'center', fontSize: 11, paddingVertical: 16 },
});