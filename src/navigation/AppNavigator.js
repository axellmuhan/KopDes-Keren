import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { NavigationContainer }    from '@react-navigation/native';
import { createDrawerNavigator }  from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useTheme }  from '../context/ThemeContext';
import { useShop }   from '../context/ShopContext';
import CustomDrawer  from './CustomDrawer';

// ── Import semua screen ───────────────────────────────────
// Saat ini file-file ini belum ada — kita buat placeholder dulu
// supaya navigator bisa jalan tanpa error
import HomeScreen          from '../screens/HomeScreen';
import CartScreen          from '../screens/CartScreen';
import WishlistScreen      from '../screens/WishlistScreen';
import HistoryScreen       from '../screens/HistoryScreen';
import HistoryDetailScreen from '../screens/HistoryDetailScreen';
import ProfileScreen       from '../screens/ProfileScreen';

// ── Inisialisasi navigator ────────────────────────────────
const Drawer = createDrawerNavigator();
const Stack  = createNativeStackNavigator();

// ════════════════════════════════════════════════════════
// STACK NAVIGATORS
// Setiap Stack adalah "sub-navigator" yang hidup di dalam
// satu slot Drawer. Drawer tidak tahu ada Stack di dalamnya
// — dia hanya tahu ada komponen bernama HomeStack.
// ════════════════════════════════════════════════════════

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
    </Stack.Navigator>
  );
}

function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HistoryMain"   component={HistoryScreen} />
      <Stack.Screen name="HistoryDetail" component={HistoryDetailScreen} />
    </Stack.Navigator>
  );
}

// ════════════════════════════════════════════════════════
// SCREEN HEADER — Navbar yang konsisten di semua halaman
// Dibangun sebagai komponen terpisah agar bisa dipakai
// ulang di setiap screen tanpa duplikasi kode.
// ════════════════════════════════════════════════════════

export function ScreenHeader({ navigation, title, showBack = false }) {
  const { theme }     = useTheme();
  const { cartCount } = useShop();

  return (
    <View style={[
      styles.header,
      {
        backgroundColor: theme.navBar,
        paddingTop: Platform.OS === 'android' ? 36 : 54,
      }
    ]}>
      {/* Kiri: hamburger atau tombol back */}
      <TouchableOpacity
        onPress={() => showBack ? navigation.goBack() : navigation.openDrawer()}
        style={styles.headerBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.headerIcon}>
          {showBack ? '←' : '☰'}
        </Text>
      </TouchableOpacity>

      {/* Tengah: judul halaman */}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>

      {/* Kanan: ikon keranjang + badge */}
      <TouchableOpacity
        onPress={() => navigation.navigate('Cart')}
        style={styles.headerBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.headerIcon}>🛒</Text>
        {cartCount > 0 && (
          <View style={[styles.badge, { backgroundColor: theme.secondary }]}>
            <Text style={styles.badgeText}>
              {cartCount > 99 ? '99+' : cartCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

// ════════════════════════════════════════════════════════
// DRAWER NAVIGATOR — Navigator utama
// ════════════════════════════════════════════════════════

export default function AppNavigator() {
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <Drawer.Navigator
        // CustomDrawer adalah komponen sidebar yang kita buat
        // di navigation/CustomDrawer.js
        drawerContent={(props) => <CustomDrawer {...props} />}
        screenOptions={{
          headerShown: false,    // kita pakai ScreenHeader sendiri
          drawerType: 'front',   // overlay di atas konten
          overlayColor: 'rgba(0,0,0,0.5)',
          drawerStyle: {
            width: 280,
            backgroundColor: theme.card,
          },
          // Sembunyikan label default dari Drawer
          // karena CustomDrawer punya UI sendiri
          drawerLabel: () => null,
          drawerIcon:  () => null,
        }}
      >
        {/*
          Urutan di sini menentukan urutan tampil di sidebar.
          Nama screen (name="...") adalah yang dipakai
          navigation.navigate('...') di seluruh app.
          Pastikan konsisten — typo di sini akan menyebabkan
          error "Navigator not found" yang membingungkan.
        */}
        <Drawer.Screen name="Home"     component={HomeStack} />
        <Drawer.Screen name="Wishlist" component={WishlistScreen} />
        <Drawer.Screen name="Cart"     component={CartScreen} />
        <Drawer.Screen name="History"  component={HistoryStack} />
        <Drawer.Screen name="Profile"  component={ProfileScreen} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}

// ════════════════════════════════════════════════════════
// STYLES
// ════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  header: {
    flexDirection:  'row',
    alignItems:     'center',
    paddingHorizontal: 16,
    paddingBottom:  14,
  },
  headerBtn: {
    width:           40,
    height:          40,
    alignItems:      'center',
    justifyContent:  'center',
    position:        'relative',
  },
  headerIcon: {
    fontSize: 22,
    color:    '#FFFFFF',
  },
  headerTitle: {
    flex:       1,
    textAlign:  'center',
    color:      '#FFFFFF',
    fontSize:   18,
    fontWeight: '700',
    letterSpacing: 0.3,
    marginHorizontal: 8,
  },
  badge: {
    position:   'absolute',
    top:        -2,
    right:      -4,
    minWidth:   17,
    height:     17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color:      '#FFFFFF',
    fontSize:   9,
    fontWeight: '800',
  },
});