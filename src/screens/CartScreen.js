import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext';
import { useShop }  from '../context/ShopContext';
import { ScreenHeader } from '../navigation/AppNavigator';

// ════════════════════════════════════════════════════════
// CART ITEM COMPONENT
//
// Dipisah dari CartScreen karena dua alasan:
// 1. Bisa dibungkus React.memo — hanya re-render kalau
//    item spesifik itu yang berubah, bukan seluruh list
// 2. CartScreen jadi lebih bersih dan mudah dibaca
// ════════════════════════════════════════════════════════
const CartItem = React.memo(function CartItem({
  item,
  theme,
  onIncrease,
  onDecrease,
  onRemove,
  formatCurrency,
}) {
  // Subtotal item ini = harga × kuantitas
  // Dihitung di sini (bukan di context) karena hanya
  // relevan untuk tampilan item ini saja
  const subtotal = item.price * item.quantity;

  // Kalau quantity = 1, tombol kurang jadi ikon hapus
  // sebagai visual warning sebelum item terhapus
  const isLastOne = item.quantity === 1;

  return (
    <View style={[
      styles.itemCard,
      { backgroundColor: theme.card, borderColor: theme.border }
    ]}>
      {/* Foto produk */}
      <Image
        source={item.image}
        style={styles.itemImage}
        resizeMode="cover"
      />

      <View style={styles.itemContent}>
        {/* Baris atas: info produk + tombol hapus */}
        <View style={styles.itemHeader}>
          <View style={styles.itemMeta}>
            <Text style={[styles.itemCategory, { color: theme.primary }]}>
              {item.category}
            </Text>
            <Text
              style={[styles.itemName, { color: theme.text }]}
              numberOfLines={2}
            >
              {item.name}
            </Text>
            <Text style={[styles.itemUnit, { color: theme.subtext }]}>
              {item.unit} · {item.seller}
            </Text>
          </View>

          {/*
            Tombol X di pojok kanan atas untuk hapus langsung.
            Berbeda dari tombol − yang mengurangi satu per satu.
            Ini untuk user yang ingin langsung hapus semua qty item.
          */}
          <TouchableOpacity
            onPress={() => onRemove(item.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.removeBtn}
          >
            <Text style={[styles.removeBtnText, { color: theme.subtext }]}>
              ✕
            </Text>
          </TouchableOpacity>
        </View>

        {/* Baris bawah: subtotal + kontrol kuantitas */}
        <View style={styles.itemFooter}>
          {/* Subtotal item ini */}
          <Text style={[styles.subtotal, { color: theme.primary }]}>
            {formatCurrency(subtotal)}
          </Text>

          {/* Kontrol kuantitas */}
          <View style={[
            styles.qtyControl,
            { borderColor: theme.border }
          ]}>
            {/*
              Tombol kurang:
              - Kalau qty > 1 → tampil "−" dengan warna primer
              - Kalau qty = 1 → tampil "🗑" dengan warna bahaya
              Ini memberi sinyal visual kepada user bahwa
              tindakan selanjutnya akan menghapus item.
            */}
            <TouchableOpacity
              onPress={() => onDecrease(item.id)}
              style={[
                styles.qtyBtn,
                {
                  backgroundColor: isLastOne
                    ? theme.danger + '18'
                    : theme.background,
                }
              ]}
            >
              <Text style={[
                styles.qtyBtnText,
                { color: isLastOne ? theme.danger : theme.primary }
              ]}>
                {isLastOne ? '🗑' : '−'}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.qtyText, { color: theme.text }]}>
              {item.quantity}
            </Text>

            {/* Tombol tambah */}
            <TouchableOpacity
              onPress={() => onIncrease(item.id)}
              style={[styles.qtyBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.qtyBtnText, { color: '#FFFFFF' }]}>
                +
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Harga satuan — ditampilkan kecil sebagai referensi */}
        <Text style={[styles.unitPrice, { color: theme.subtext }]}>
          {formatCurrency(item.price)} / {item.unit}
        </Text>
      </View>
    </View>
  );
});

// ════════════════════════════════════════════════════════
// ORDER SUMMARY COMPONENT
//
// Menampilkan ringkasan harga dan tombol checkout.
// Dipisah agar CartScreen tidak terlalu panjang.
// ════════════════════════════════════════════════════════
function OrderSummary({ cart, cartTotal, cartTotalFormatted,
                        theme, onCheckout, formatCurrency }) {
  return (
    <View style={[
      styles.summary,
      { backgroundColor: theme.card, borderColor: theme.border }
    ]}>
      <Text style={[styles.summaryTitle, { color: theme.text }]}>
        Ringkasan Pesanan
      </Text>

      {/* Baris per item — tampilkan nama + qty + subtotal */}
      {cart.map(item => (
        <View key={item.id} style={styles.summaryRow}>
          <Text
            style={[styles.summaryItemName, { color: theme.subtext }]}
            numberOfLines={1}
          >
            {item.name} ×{item.quantity}
          </Text>
          <Text style={[styles.summaryItemPrice, { color: theme.text }]}>
            {formatCurrency(item.price * item.quantity)}
          </Text>
        </View>
      ))}

      {/* Garis pemisah */}
      <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />

      {/* Baris ongkir */}
      <View style={styles.summaryRow}>
        <Text style={[styles.summaryLabel, { color: theme.subtext }]}>
          Ongkos Kirim
        </Text>
        <Text style={[styles.summaryFree, { color: theme.success }]}>
          GRATIS
        </Text>
      </View>

      {/* Total */}
      <View style={[styles.totalRow, { borderTopColor: theme.border }]}>
        <Text style={[styles.totalLabel, { color: theme.text }]}>
          Total Pembayaran
        </Text>
        <Text style={[styles.totalValue, { color: theme.primary }]}>
          {cartTotalFormatted}
        </Text>
      </View>

      {/* Tombol checkout */}
      <TouchableOpacity
        onPress={onCheckout}
        style={[styles.checkoutBtn, { backgroundColor: theme.primary }]}
        activeOpacity={0.85}
      >
        <Text style={styles.checkoutBtnText}>
          🌿  Bayar Sekarang
        </Text>
      </TouchableOpacity>

      {/* Catatan keamanan transaksi */}
      <Text style={[styles.secureNote, { color: theme.subtext }]}>
        🔒 Transaksi aman dan diawasi langsung oleh OJK
      </Text>
    </View>
  );
}

// ════════════════════════════════════════════════════════
// EMPTY STATE COMPONENT
// ════════════════════════════════════════════════════════
function EmptyCart({ theme, onShop }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🛒</Text>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>
        Keranjangnya Masih Kosong Nih!
      </Text>
      <Text style={[styles.emptySubtext, { color: theme.subtext }]}>
        Temukan produk lokal berkualitas dari seluruh Indonesia
      </Text>
      <TouchableOpacity
        onPress={onShop}
        style={[styles.shopBtn, { backgroundColor: theme.primary }]}
        activeOpacity={0.85}
      >
        <Text style={styles.shopBtnText}>Yuk Belanja</Text>
      </TouchableOpacity>
    </View>
  );
}

// ════════════════════════════════════════════════════════
// CART SCREEN — Komponen utama
// ════════════════════════════════════════════════════════
export default function CartScreen({ navigation }) {
  const { theme }   = useTheme();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartTotal,
    cartTotalFormatted,
    cartCount,
    checkout,
    formatCurrency,
  } = useShop();

  // ── Handler checkout ─────────────────────────────────
  // useCallback agar referensi stabil dan tidak trigger
  // re-render OrderSummary yang tidak perlu
  const handleCheckout = useCallback(() => {
    Alert.alert(
      'Konfirmasi Pembayaran',
      // Template literal untuk tampilkan total di pesan
      `Total yang akan dibayar:\n${cartTotalFormatted}\n\nLanjutkan?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Bayar Sekarang',
          style: 'default',
          onPress: () => {
            // checkout() dari ShopContext:
            // 1. Buat objek transaksi
            // 2. Simpan ke history
            // 3. Kosongkan cart
            // 4. Return txId
            const txId = checkout();

            // Tampilkan konfirmasi sukses setelah checkout
            Alert.alert(
              '✅ Pesanan Berhasil!',
              `ID Transaksi: ${txId}\n\nTerima kasih telah mencintai produk lokal Indonesia! 🇮🇩`,
              [
                {
                  text: 'Lihat Riwayat',
                  // Navigasi ke History setelah dismiss alert
                  onPress: () => navigation.navigate('History'),
                },
                {
                  text: 'Belanja Lagi',
                  onPress: () => navigation.navigate('Home'),
                },
              ]
            );
          },
        },
      ]
    );
  }, [cartTotalFormatted, checkout, navigation]);

  const handleIncrease = useCallback((id) => updateQuantity(id, 1), [updateQuantity]);
  const handleDecrease = useCallback((id) => updateQuantity(id, -1), [updateQuantity]);
  const handleRemove   = useCallback((id) => {
    Alert.alert(
      'Hapus Produk',
      'Yakin ingin menghapus produk ini dari keranjang?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive',
          onPress: () => removeFromCart(id) },
      ]
    );
  }, [removeFromCart]);

  // ── Render tiap item cart ─────────────────────────────
  const renderItem = useCallback(({ item }) => (
    <CartItem
      item={item}
      theme={theme}
      onIncrease={handleIncrease}
      onDecrease={handleDecrease}
      onRemove={handleRemove}
      formatCurrency={formatCurrency}
    />
  ), [theme, handleIncrease, handleDecrease, handleRemove, formatCurrency]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        navigation={navigation}
        title={`Keranjang (${cartCount})`}
      />

      {/* Kalau cart kosong → tampilkan empty state */}
      {cart.length === 0 ? (
        <EmptyCart
          theme={theme}
          onShop={() => navigation.navigate('Home')}
        />
      ) : (
        /*
          FlatList dengan ListFooterComponent untuk summary.
          Ini pola yang sama dengan HomeScreen — semua dalam
          satu FlatList, tidak ada nested scroll.
        */
        <FlatList
          data={cart}
          keyExtractor={item => 'cart-' + item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <OrderSummary
              cart={cart}
              cartTotal={cartTotal}
              cartTotalFormatted={cartTotalFormatted}
              theme={theme}
              onCheckout={handleCheckout}
              formatCurrency={formatCurrency}
            />
          }
          // Optimasi performa
          removeClippedSubviews={true}
          maxToRenderPerBatch={8}
        />
      )}
    </View>
  );
}

// ════════════════════════════════════════════════════════
// STYLES
// ════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContent: {
    padding:       16,
    paddingBottom: 40,
  },

  // Cart item
  itemCard: {
    flexDirection: 'row',
    borderRadius:  14,
    borderWidth:   1,
    marginBottom:  12,
    overflow:      'hidden',
    elevation:     2,
    shadowOffset:  { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius:  4,
  },
  itemImage: {
    width:           100,
    height:          'auto',
    minHeight:       110,
    backgroundColor: '#E8E4DC',
  },
  itemContent: {
    flex:    1,
    padding: 12,
  },
  itemHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    marginBottom:   8,
  },
  itemMeta: {
    flex:        1,
    marginRight: 8,
  },
  itemCategory: {
    fontSize:      9,
    fontWeight:    '700',
    letterSpacing: 0.5,
    marginBottom:  2,
  },
  itemName: {
    fontSize:   13,
    fontWeight: '700',
    lineHeight: 18,
  },
  itemUnit: {
    fontSize:  10,
    marginTop: 2,
  },
  removeBtn: {
    padding: 2,
  },
  removeBtnText: {
    fontSize: 14,
  },
  itemFooter: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  subtotal: {
    fontSize:   15,
    fontWeight: '800',
  },

  // Qty control
  qtyControl: {
    flexDirection: 'row',
    alignItems:    'center',
    borderRadius:  8,
    borderWidth:   1,
    overflow:      'hidden',
  },
  qtyBtn: {
    width:          32,
    height:         32,
    alignItems:     'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize:   15,
    fontWeight: '800',
  },
  qtyText: {
    width:      36,
    textAlign:  'center',
    fontSize:   14,
    fontWeight: '700',
  },
  unitPrice: {
    fontSize:  10,
    marginTop: 4,
  },

  // Order summary
  summary: {
    borderRadius:  16,
    padding:       18,
    marginTop:     8,
    borderWidth:   1,
    elevation:     3,
    shadowOffset:  { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius:  6,
  },
  summaryTitle: {
    fontSize:     16,
    fontWeight:   '800',
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   8,
  },
  summaryItemName: {
    flex:      1,
    fontSize:  12,
    marginRight: 8,
  },
  summaryItemPrice: {
    fontSize:   12,
    fontWeight: '600',
  },
  summaryDivider: {
    height:        1,
    marginVertical: 10,
  },
  summaryLabel: {
    fontSize: 13,
  },
  summaryFree: {
    fontSize:   13,
    fontWeight: '700',
  },
  totalRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    borderTopWidth: 1,
    paddingTop:     12,
    marginTop:      4,
    marginBottom:   16,
  },
  totalLabel: {
    fontSize:   15,
    fontWeight: '700',
  },
  totalValue: {
    fontSize:   20,
    fontWeight: '900',
  },
  checkoutBtn: {
    borderRadius:    12,
    paddingVertical: 15,
    alignItems:      'center',
    marginBottom:    10,
  },
  checkoutBtnText: {
    color:         '#FFFFFF',
    fontSize:      16,
    fontWeight:    '800',
    letterSpacing: 0.3,
  },
  secureNote: {
    fontSize:  11,
    textAlign: 'center',
  },

  // Empty state
  emptyState: {
    flex:            1,
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize:     64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize:     20,
    fontWeight:   '800',
    marginBottom: 8,
    textAlign:    'center',
  },
  emptySubtext: {
    fontSize:     14,
    textAlign:    'center',
    lineHeight:   21,
    marginBottom: 28,
  },
  shopBtn: {
    borderRadius:      12,
    paddingVertical:   13,
    paddingHorizontal: 32,
  },
  shopBtnText: {
    color:      '#FFFFFF',
    fontSize:   15,
    fontWeight: '700',
  },
});