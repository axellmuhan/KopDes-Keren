import React, { useCallback, useRef } from 'react';
import {
  View, Text, FlatList, Image,
  TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useTheme } from '../context/ThemeContext';
import { useShop }  from '../context/ShopContext';
import { ScreenHeader } from '../navigation/AppNavigator';

// fungsi jika swipe kiri untuk hapus
function RightSwipeAction({ onPress, theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.swipeAction, { backgroundColor: theme.danger }]}
      activeOpacity={0.85}
    >
      <Text style={styles.swipeIcon}>🗑️</Text>
      <Text style={styles.swipeLabel}>Hapus</Text>
    </TouchableOpacity>
  );
}

// function jika swipe kanan untuk tambah ke keranjang
function LeftSwipeAction({ onPress, theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.swipeAction, { backgroundColor: theme.primary }]}
      activeOpacity={0.85}
    >
      <Text style={styles.swipeIcon}>🛒</Text>
      <Text style={styles.swipeLabel}>Keranjang</Text>
    </TouchableOpacity>
  );
}

// Wishlist Item dengan Swipeable, dengan setiap item memiliki ref masing-masing agar bisa mengembalikan swipe otomatis misal kita geser atau ga sengaja ke gesre
const WishlistItem = React.memo(function WishlistItem({
  item, theme, onDelete, onMoveToCart, formatCurrency,
}) {
  const swipeRef = useRef(null);

  const handleDelete = useCallback(() => {
    swipeRef.current?.close();
    onDelete(item.id);
  }, [item.id, onDelete]);

  const handleMoveToCart = useCallback(() => {
    swipeRef.current?.close();
    onMoveToCart(item);
  }, [item, onMoveToCart]);

  const hasDiscount = item.originalPrice > item.price;

  return (
    <Swipeable
      ref={swipeRef}
      // Swipe kanan
      renderLeftActions={() => (
        <LeftSwipeAction onPress={handleMoveToCart} theme={theme} />
      )}
      // Swipe kiri
      renderRightActions={() => (
        <RightSwipeAction onPress={handleDelete} theme={theme} />
      )}
      overshootLeft={false}
      overshootRight={false}
      friction={2}
    >
      <View style={[
        styles.itemCard,
        { backgroundColor: theme.card, borderColor: theme.border }
      ]}>
        <Image
          source={item.image}
          style={styles.itemImage}
          resizeMode="cover"
        />
        <View style={styles.itemContent}>
          <Text style={[styles.itemCategory, { color: theme.primary }]}>
            {item.category.toUpperCase()}
          </Text>
          <Text
            style={[styles.itemName, { color: theme.text }]}
            numberOfLines={2}
          >
            {item.name}
          </Text>
          <Text style={[styles.itemSeller, { color: theme.subtext }]}>
            🏪 {item.seller}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: theme.primary }]}>
              {formatCurrency(item.price)}
            </Text>
            {hasDiscount && (
              <Text style={[styles.originalPrice, { color: theme.subtext }]}>
                {formatCurrency(item.originalPrice)}
              </Text>
            )}
          </View>

          {/* Tombol inline sebagai alternatif swipe */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={handleMoveToCart}
              style={[styles.cartBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.cartBtnText}>+ Keranjang</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleDelete}
              style={[styles.deleteBtn, { borderColor: theme.danger }]}
            >
              <Text style={[styles.deleteBtnText, { color: theme.danger }]}>
                Hapus
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Swipeable>
  );
});

// Wishlist Screen
export default function WishlistScreen({ navigation }) {
  const { theme } = useTheme();
  const { wishlist, removeFromWishlist, moveToCart, formatCurrency } = useShop();

  const renderItem = useCallback(({ item }) => (
    <WishlistItem
      item={item}
      theme={theme}
      onDelete={removeFromWishlist}
      onMoveToCart={moveToCart}
      formatCurrency={formatCurrency}
    />
  ), [theme, removeFromWishlist, moveToCart, formatCurrency]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        navigation={navigation}
        title={`Wishlist (${wishlist.length})`}
      />

      {wishlist.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>❤️</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            Wishlist Masih Kosong
          </Text>
          <Text style={[styles.emptySubtext, { color: theme.subtext }]}>
            Tap ♡ pada produk untuk menyimpan ke wishlist
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Home')}
            style={[styles.shopBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.shopBtnText}>Jelajahi Produk</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Petunjuk swipe — penting untuk user awam */}
          <View style={[styles.hintBar, { backgroundColor: theme.cardAlt }]}>
            <Text style={[styles.hintText, { color: theme.subtext }]}>
              👉 Geser kanan untuk keranjang  ·  Geser kiri untuk menghapus 👈
            </Text>
          </View>
          <FlatList
            data={wishlist}
            keyExtractor={item => 'wish-' + item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  hintBar: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  hintText: { fontSize: 11 },
  listContent: { padding: 16, paddingBottom: 40 },

  // Swipe actions
  swipeAction: {
    width: 80,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    marginBottom: 12,
    marginHorizontal: 4,
  },
  swipeIcon:  { fontSize: 22, marginBottom: 4 },
  swipeLabel: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },

  // Item card
  itemCard: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  itemImage: { width: 105, height: 120, backgroundColor: '#E8E4DC' },
  itemContent: { flex: 1, padding: 12 },
  itemCategory: {
    fontSize: 9, fontWeight: '700',
    letterSpacing: 0.5, marginBottom: 3,
  },
  itemName: { fontSize: 13, fontWeight: '700', lineHeight: 18, marginBottom: 3 },
  itemSeller: { fontSize: 10, marginBottom: 6 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  price: { fontSize: 14, fontWeight: '800' },
  originalPrice: { fontSize: 11, textDecorationLine: 'line-through' },
  actionRow: { flexDirection: 'row', gap: 8 },
  cartBtn: { borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 },
  cartBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  deleteBtn: {
    borderRadius: 8, paddingVertical: 6,
    paddingHorizontal: 12, borderWidth: 1.5,
  },
  deleteBtnText: { fontSize: 11, fontWeight: '700' },

  // Empty state
  emptyState: {
    flex: 1, alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  emptySubtext: {
    fontSize: 14, textAlign: 'center',
    lineHeight: 21, marginBottom: 28,
  },
  shopBtn: { borderRadius: 12, paddingVertical: 13, paddingHorizontal: 32 },
  shopBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});