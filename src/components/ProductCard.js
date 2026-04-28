import React, { useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { useShop }  from '../context/ShopContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Lebar kartu — dua kolom dengan gap dan padding
// 16px padding kiri + 16px padding kanan + 12px gap tengah = 44px
// Sisa dibagi 2 untuk masing-masing kolom
const CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;

// ── Warna badge per tipe ──────────────────────────────────
// Dipisah ke luar komponen agar tidak dibuat ulang tiap render.
// Ini lookup table sederhana — lebih bersih dari if-else berantai.
const BADGE_COLORS = {
  'Terlaris':       '#1B6B3A',
  'Organik':        '#2E7D32',
  'Handmade':       '#6B4226',
  'Segar':          '#1565C0',
  'Premium':        '#C8881A',
  'Herbal':         '#558B2F',
  'Alami':          '#2E7D32',
  'Warisan Budaya': '#B83232',
};
const DEFAULT_BADGE_COLOR = '#5C6B5E';

// ── Helper: render bintang dari angka rating ─────────────
// Contoh: rating 4.6 → "★★★★½"
// Dipisah ke luar agar tidak didefinisikan ulang tiap render.
const renderStars = (rating) => {
  const full    = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  return '★'.repeat(full) + (hasHalf ? '½' : '');
};

// ════════════════════════════════════════════════════════
// PRODUCT CARD COMPONENT
//
// React.memo — komponen ini hanya re-render kalau `product`
// prop berubah. Sangat penting karena ada banyak kartu
// yang dirender sekaligus di HomeScreen.
// ════════════════════════════════════════════════════════
const ProductCard = React.memo(function ProductCard({ product }) {
  const { theme }                                        = useTheme();
  const { addToCart, addToWishlist, removeFromWishlist,
          isInCart, isInWishlist, formatCurrency }        = useShop();

  // Derived state — apakah produk ini sudah ada di cart/wishlist?
  // Dihitung langsung dari context, selalu akurat.
  const inCart     = isInCart(product.id);
  const inWishlist = isInWishlist(product.id);

  // Hitung diskon — hanya tampilkan kalau ada originalPrice
  const hasDiscount = product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  // ── Handler pakai useCallback ─────────────────────────
  // useCallback memastikan referensi fungsi stabil.
  // Tanpa ini, React.memo tidak efektif — props "berubah"
  // setiap render karena fungsi baru dibuat terus.
  const handleCartPress = useCallback(() => {
    // Kalau sudah di cart, tap lagi tidak melakukan apa-apa
    // (bukan toggle remove — itu tugas CartScreen)
    if (!inCart) addToCart(product);
  }, [inCart, product, addToCart]);

  const handleWishlistPress = useCallback(() => {
    // Toggle: kalau sudah ada → hapus, kalau belum → tambah
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  }, [inWishlist, product, addToWishlist, removeFromWishlist]);

  return (
    <View style={[
      styles.card,
      {
        backgroundColor: theme.card,
        borderColor:     theme.border,
        // Shadow warna mengikuti tema agar tidak aneh di dark mode
        shadowColor:     theme.text,
      }
    ]}>

      {/* ── Zona foto ──────────────────────────────────── */}
      <View style={styles.imageContainer}>
        <Image
          source={product.image}
          style={styles.image}
          resizeMode="cover"
        />

        {/*
          Badge produk — hanya tampil kalau ada.
          Posisi absolute di pojok kiri atas foto.
          Operator && memastikan tidak render apapun kalau null.
        */}
        {product.badge && (
          <View style={[
            styles.badge,
            { backgroundColor: BADGE_COLORS[product.badge] ?? DEFAULT_BADGE_COLOR }
          ]}>
            <Text style={styles.badgeText}>{product.badge}</Text>
          </View>
        )}

        {/*
          Label diskon — hanya tampil kalau ada potongan harga.
          Posisi di pojok kanan atas, warna merah bata.
        */}
        {hasDiscount && (
          <View style={[styles.discountBadge, { backgroundColor: theme.danger }]}>
            <Text style={styles.discountText}>-{discountPct}%</Text>
          </View>
        )}

        {/*
          Tombol wishlist — overlay di atas foto, pojok kanan bawah.
          Warna ikon berubah sesuai state: abu (belum) → merah (sudah).
          hitSlop memperluas area tap tanpa mengubah ukuran visual —
          penting untuk aksesibilitas, terutama di layar kecil.
        */}
        <TouchableOpacity
          onPress={handleWishlistPress}
          style={styles.wishlistBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.wishlistIcon,
            { color: inWishlist ? '#E05555' : theme.subtext }
          ]}>
            {inWishlist ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Zona informasi ─────────────────────────────── */}
      <View style={styles.info}>

        {/* B: Kategori */}
        <Text style={[styles.category, { color: theme.primary }]}>
          {product.category.toUpperCase()} · {product.unit}
        </Text>

        {/* C: Nama produk — max 2 baris agar kartu tidak melar */}
        <Text
          style={[styles.name, { color: theme.text }]}
          numberOfLines={2}
        >
          {product.name}
        </Text>

        {/* D: Rating */}
        <View style={styles.ratingRow}>
          <Text style={[styles.stars, { color: theme.secondary }]}>
            {renderStars(product.rating)}
          </Text>
          <Text style={[styles.reviewCount, { color: theme.subtext }]}>
            {' '}({product.reviews})
          </Text>
        </View>

        {/* E: Harga */}
        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: theme.primary }]}>
            {formatCurrency(product.price)}
          </Text>
          {/*
            Harga coret — hanya muncul kalau ada diskon.
            textDecorationLine di React Native tidak support
            kombinasi dengan warna di iOS, jadi kita pakai
            View dengan garis manual sebagai workaround.
          */}
          {hasDiscount && (
            <Text style={[styles.originalPrice, { color: theme.subtext }]}>
              {formatCurrency(product.originalPrice)}
            </Text>
          )}
        </View>

        {/* F: Nama penjual */}
        <Text
          style={[styles.seller, { color: theme.subtext }]}
          numberOfLines={1}
        >
          🏪 {product.seller}
        </Text>

        {/* G: Tombol tambah ke keranjang */}
        <TouchableOpacity
          onPress={handleCartPress}
          style={[
            styles.cartBtn,
            {
              // Kalau sudah di cart: warna lebih redup + border
              // Kalau belum: warna primer penuh
              backgroundColor: inCart
                ? theme.background
                : theme.primary,
              borderColor: inCart ? theme.primary : theme.primary,
              borderWidth: inCart ? 1.5 : 0,
            }
          ]}
          activeOpacity={inCart ? 1 : 0.8}
          // Kalau sudah di cart, tombol tidak bisa ditekan lagi
          disabled={inCart}
        >
          <Text style={[
            styles.cartBtnText,
            { color: inCart ? theme.primary : '#FFFFFF' }
          ]}>
            {inCart ? '✓ Di Keranjang' : '+ Keranjang'}
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
});

export default ProductCard;

// ════════════════════════════════════════════════════════
// STYLES
// ════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  card: {
    width:        CARD_WIDTH,
    borderRadius: 14,
    borderWidth:  1,
    overflow:     'hidden',
    // Shadow iOS
    shadowOffset:  { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius:  6,
    // Shadow Android
    elevation: 3,
  },

  // Zona foto
  imageContainer: {
    width:    '100%',
    height:   130,
    position: 'relative',
  },
  image: {
    width:  '100%',
    height: '100%',
  },

  // Badge produk (pojok kiri atas)
  badge: {
    position:          'absolute',
    top:               8,
    left:              8,
    borderRadius:      5,
    paddingHorizontal: 7,
    paddingVertical:   3,
  },
  badgeText: {
    color:      '#FFFFFF',
    fontSize:   9,
    fontWeight: '700',
  },

  // Label diskon (pojok kanan atas)
  discountBadge: {
    position:          'absolute',
    top:               8,
    right:             8,
    borderRadius:      5,
    paddingHorizontal: 6,
    paddingVertical:   3,
  },
  discountText: {
    color:      '#FFFFFF',
    fontSize:   9,
    fontWeight: '800',
  },

  // Tombol wishlist (pojok kanan bawah foto)
  wishlistBtn: {
    position:       'absolute',
    bottom:         8,
    right:          8,
    width:          30,
    height:         30,
    borderRadius:   15,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems:     'center',
    justifyContent: 'center',
  },
  wishlistIcon: {
    fontSize: 16,
    lineHeight: 19,
  },

  // Zona informasi
  info: {
    padding: 10,
  },

  // B: Kategori
  category: {
    fontSize:      9,
    fontWeight:    '700',
    letterSpacing: 0.5,
    marginBottom:  3,
  },

  // C: Nama
  name: {
    fontSize:     13,
    fontWeight:   '700',
    lineHeight:   18,
    marginBottom: 4,
  },

  // D: Rating
  ratingRow: {
    flexDirection: 'row',
    alignItems:    'center',
    marginBottom:  4,
  },
  stars: {
    fontSize: 11,
  },
  reviewCount: {
    fontSize: 10,
  },

  // E: Harga
  priceRow: {
    flexDirection: 'row',
    alignItems:    'center',
    flexWrap:      'wrap',
    gap:           4,
    marginBottom:  3,
  },
  price: {
    fontSize:   13,
    fontWeight: '800',
  },
  originalPrice: {
    fontSize:              10,
    textDecorationLine:    'line-through',
  },

  // F: Penjual
  seller: {
    fontSize:     10,
    marginBottom: 8,
  },

  // G: Tombol cart
  cartBtn: {
    borderRadius:   8,
    paddingVertical: 8,
    alignItems:     'center',
  },
  cartBtnText: {
    fontSize:   11,
    fontWeight: '700',
  },
});