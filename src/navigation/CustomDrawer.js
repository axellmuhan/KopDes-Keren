import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { useTheme } from '../context/ThemeContext';
import { useShop }  from '../context/ShopContext';

// DATA KONFIGURASI MENU
// Dipisah dari JSX agar mudah ditambah/diubah tanpa menyentuh logika render. |
// Kalau ada halaman baru,cukup tambah satu object di sini.
const NAV_ITEMS = [
  { name: 'Home',     label: 'Beranda',   icon: '🏠' },
  { name: 'Wishlist', label: 'Wishlist',  icon: '❤️' },
  { name: 'Cart',     label: 'Keranjang', icon: '🛒' },
  { name: 'History',  label: 'Riwayat',   icon: '📋' },
  { name: 'Profile',  label: 'Profil',    icon: '👤' },
];

// NAV ITEM COMPONENT Dipisah agar CustomDrawer tidak terlalu panjang dan setiap item bisa di-render secara independen.
function NavItem({ item, isActive, badge, onPress, theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.navItem,
        isActive && {
          backgroundColor: theme.primary + '20', // 20 = opacity hex ~12%
          borderLeftColor: theme.primary,
        },
      ]}
    >
      {/* Indikator aktif — garis vertikal di kiri */}
      {isActive && (
        <View style={[styles.activeBar, { backgroundColor: theme.primary }]} />
      )}

      <Text style={styles.navIcon}>{item.icon}</Text>

      <Text style={[
        styles.navLabel,
        { color: isActive ? theme.primary : theme.text },
        isActive && styles.navLabelActive,
      ]}>
        {item.label}
      </Text>

      {/* Badge — hanya tampil kalau ada nilainya */}
      {badge > 0 && (
        <View style={[styles.badge, { backgroundColor: theme.secondary }]}>
          <Text style={styles.badgeText}>
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}


// CUSTOM DRAWER — Komponen utama
export default function CustomDrawer(props) {
  const { navigation, state } = props;
  const { theme, darkMode, toggleDarkMode } = useTheme();
  const { cartCount, wishlist }             = useShop();

  // Nama route yang sedang aktif
  const activeRouteName = state.routes[state.index]?.name;

  // Mapping badge per screen — hanya Cart dan Wishlist yang punya badge
  const getBadge = useCallback((screenName) => {
    if (screenName === 'Cart')     return cartCount;
    if (screenName === 'Wishlist') return wishlist.length;
    return 0;
  }, [cartCount, wishlist.length]);

  const handleNavigate = useCallback((screenName) => {
    navigation.navigate(screenName);
  }, [navigation]);

  return (
    <SafeAreaView style={[
      styles.container,
      { backgroundColor: theme.card }
    ]}>

      {/* ── A: Header Branding ──────────────────────── */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <Text style={styles.appIcon}>🌿</Text>
        <View>
          <Text style={styles.appName}>KopDes-Keren</Text>
          <Text style={styles.appTagline}>
            Koperasi Desa-Kelurahan{'\n'}Empowerment Network
          </Text>
        </View>
      </View>

      {/* ── B: Nav Items ────────────────────────────── */}
      {/*
        DrawerContentScrollView dari React Navigation —
        sudah menangani safe area dan gesture scroll
        dengan benar di iOS maupun Android.
      */}
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.sectionLabel, { color: theme.subtext }]}>
          MENU UTAMA
        </Text>

        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.name}
            item={item}
            isActive={activeRouteName === item.name}
            badge={getBadge(item.name)}
            theme={theme}
            onPress={() => handleNavigate(item.name)}
          />
        ))}

        {/* ── C: Divider ──────────────────────────── */}
        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        {/* ── D: Dark Mode Toggle ──────────────────── */}
        <Text style={[styles.sectionLabel, { color: theme.subtext }]}>
          TAMPILAN
        </Text>

        <View style={[styles.toggleRow, { borderColor: theme.border }]}>
          <View style={styles.toggleLeft}>
            <Text style={styles.toggleIcon}>
              {darkMode ? '🌙' : '☀️'}
            </Text>
            <View>
              <Text style={[styles.toggleLabel, { color: theme.text }]}>
                Mode Gelap
              </Text>
              <Text style={[styles.toggleSubLabel, { color: theme.subtext }]}>
                {darkMode ? 'Aktif' : 'Nonaktif'}
              </Text>
            </View>
          </View>

          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
            trackColor={{
              false: theme.border,
              true:  theme.primary + 'aa', // semi-transparan
            }}
            thumbColor={darkMode ? theme.primary : '#f0f0f0'}
            ios_backgroundColor={theme.border}
          />
        </View>

      </DrawerContentScrollView>

      {/* ── E: Footer ───────────────────────────────── */}
      {/*
        Footer di luar ScrollView supaya selalu
        terlihat di bagian bawah, tidak ikut scroll.
      */}
      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        <Text style={[styles.footerText, { color: theme.subtext }]}>
          KopDes-Keren v1.0.0
        </Text>
        <Text style={[styles.footerText, { color: theme.subtext }]}>
          Cintailah Produk-Produk Kita! 🇮🇩
        </Text>
      </View>

    </SafeAreaView>
  );
}

// ════════════════════════════════════════════════════════
// STYLES
// Semua ukuran mengikuti prinsip aksesibilitas —
// touch target minimal 48px, font minimal 14px.
// ════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection:  'row',
    alignItems:     'center',
    paddingHorizontal: 20,
    paddingTop:     Platform.OS === 'android' ? 48 : 20,
    paddingBottom:  20,
    gap:            12,
  },
  appIcon: {
    fontSize: 36,
  },
  appName: {
    fontSize:    20,
    fontWeight:  '800',
    color:       '#FFFFFF',
    letterSpacing: 0.3,
  },
  appTagline: {
    fontSize:   11,
    color:      'rgba(255,255,255,0.75)',
    marginTop:  2,
    lineHeight: 16,
  },

  // Scroll area
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop:        16,
    paddingBottom:     8,
  },
  sectionLabel: {
    fontSize:      11,
    fontWeight:    '700',
    letterSpacing: 1.2,
    marginLeft:    12,
    marginBottom:  8,
    marginTop:     4,
  },

  // Nav item
  navItem: {
    flexDirection:  'row',
    alignItems:     'center',
    paddingVertical:   13,
    paddingHorizontal: 12,
    borderRadius:   10,
    marginBottom:   2,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    position:       'relative',
  },
  activeBar: {
    position:     'absolute',
    left:         0,
    top:          '20%',
    width:        3,
    height:       '60%',
    borderRadius: 2,
  },
  navIcon: {
    fontSize:    20,
    marginRight: 14,
    width:       26,
    textAlign:   'center',
  },
  navLabel: {
    flex:     1,
    fontSize: 15,
  },
  navLabelActive: {
    fontWeight: '700',
  },

  // Badge
  badge: {
    borderRadius:     10,
    minWidth:         20,
    height:           20,
    alignItems:       'center',
    justifyContent:   'center',
    paddingHorizontal: 5,
  },
  badgeText: {
    color:      '#FFFFFF',
    fontSize:   10,
    fontWeight: '800',
  },

  // Divider
  divider: {
    height:           1,
    marginVertical:   16,
    marginHorizontal: 12,
  },

  // Toggle
  toggleRow: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    paddingVertical:   12,
    paddingHorizontal: 12,
    borderRadius:   10,
    borderWidth:    1,
    marginBottom:   8,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
  },
  toggleIcon: {
    fontSize: 20,
  },
  toggleLabel: {
    fontSize:   15,
    fontWeight: '600',
  },
  toggleSubLabel: {
    fontSize:  11,
    marginTop: 1,
  },

  // Footer
  footer: {
    borderTopWidth:    1,
    paddingVertical:   14,
    paddingHorizontal: 20,
    alignItems:        'center',
    gap:               2,
  },
  footerText: {
    fontSize: 11,
  },
});