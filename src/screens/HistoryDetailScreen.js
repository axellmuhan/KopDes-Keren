import React from 'react';
import {
  View, Text, ScrollView,
  Image, StyleSheet,
} from 'react-native';
import { useTheme }      from '../context/ThemeContext';
import { useShop }       from '../context/ShopContext';
import { ScreenHeader }  from '../navigation/AppNavigator';

export default function HistoryDetailScreen({ navigation, route }) {
  const { theme }          = useTheme();
  const { formatCurrency } = useShop();

  // Data transaksi dikirim dari HistoryScreen via route.params
  const { transaction } = route.params;

  const date = new Date(transaction.date);
  const tglLengkap = date.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric',
    month: 'long', year: 'numeric',
  });
  const jam = date.toLocaleTimeString('id-ID', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        navigation={navigation}
        title="Detail Transaksi"
        showBack={true}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header transaksi ── */}
        <View style={[styles.txHeader, { backgroundColor: theme.primary }]}>
          <Text style={styles.txHeaderLabel}>ID Transaksi</Text>
          <Text style={styles.txHeaderId}>{transaction.id}</Text>
          <View style={styles.txHeaderMeta}>
            <View style={styles.txMetaItem}>
              <Text style={styles.txMetaIcon}>📅</Text>
              <View>
                <Text style={styles.txMetaLabel}>Tanggal</Text>
                <Text style={styles.txMetaValue}>{tglLengkap}</Text>
              </View>
            </View>
            <View style={styles.txMetaItem}>
              <Text style={styles.txMetaIcon}>⏰</Text>
              <View>
                <Text style={styles.txMetaLabel}>Waktu</Text>
                <Text style={styles.txMetaValue}>{jam}</Text>
              </View>
            </View>
          </View>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>✅  Pesanan Selesai</Text>
          </View>
        </View>

        {/* ── Daftar produk yang dibeli ── */}
        <View style={[styles.section, {
          backgroundColor: theme.card, borderColor: theme.border,
        }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            🛍️  Produk yang Dibeli ({transaction.itemCount} item)
          </Text>
          {transaction.items.map((item, index) => (
            <View
              key={item.id}
              style={[
                styles.productRow,
                { borderBottomColor: theme.border },
                index === transaction.items.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <Image
                source={item.image}
                style={styles.productImage}
                resizeMode="cover"
              />
              <View style={styles.productInfo}>
                <Text style={[styles.productName, { color: theme.text }]}
                  numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={[styles.productSeller, { color: theme.subtext }]}>
                  {item.seller}
                </Text>
                <Text style={[styles.productQty, { color: theme.subtext }]}>
                  {formatCurrency(item.price)} × {item.quantity}
                </Text>
              </View>
              <Text style={[styles.productSubtotal, { color: theme.primary }]}>
                {formatCurrency(item.price * item.quantity)}
              </Text>
            </View>
          ))}
        </View>

        {/* ── Rincian harga ── */}
        <View style={[styles.section, {
          backgroundColor: theme.card, borderColor: theme.border,
        }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            💰  Rincian Harga
          </Text>

          {transaction.items.map(item => (
            <View key={item.id} style={styles.breakdownRow}>
              <Text style={[styles.breakdownName, { color: theme.subtext }]}
                numberOfLines={1}>
                {item.name} ×{item.quantity}
              </Text>
              <Text style={[styles.breakdownAmt, { color: theme.text }]}>
                {formatCurrency(item.price * item.quantity)}
              </Text>
            </View>
          ))}

          <View style={[styles.breakdownDivider, { backgroundColor: theme.border }]} />

          <View style={styles.breakdownRow}>
            <Text style={[styles.breakdownName, { color: theme.subtext }]}>
              Ongkos Kirim
            </Text>
            <Text style={[styles.breakdownAmt, { color: theme.success }]}>
              GRATIS
            </Text>
          </View>

          {/* Grand total */}
          <View style={[styles.grandTotal, {
            backgroundColor: theme.primary + '12',
            borderColor: theme.primary + '30',
          }]}>
            <Text style={[styles.grandTotalLabel, { color: theme.text }]}>
              Total Pembayaran
            </Text>
            <Text style={[styles.grandTotalValue, { color: theme.primary }]}>
              {formatCurrency(transaction.total)}
            </Text>
          </View>
        </View>

        {/* ── Pesan terima kasih ── */}
        <View style={[styles.thankYou, {
          backgroundColor: theme.card, borderColor: theme.border,
        }]}>
          <Text style={styles.thankYouIcon}>🌿</Text>
          <Text style={[styles.thankYouTitle, { color: theme.text }]}>
            Terima Kasih!
          </Text>
          <Text style={[styles.thankYouSubtext, { color: theme.subtext }]}>
            Pembelianmu berkontribusi langsung pada pemberdayaan masyarakat desa Indonesia.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },

  // TX header
  txHeader: {
    borderRadius: 18, padding: 20,
    marginBottom: 16, alignItems: 'center',
  },
  txHeaderLabel: {
    color: 'rgba(255,255,255,0.7)', fontSize: 11,
    fontWeight: '700', letterSpacing: 1, marginBottom: 4,
  },
  txHeaderId: {
    color: '#FFFFFF', fontSize: 32,
    fontWeight: '900', letterSpacing: 6, marginBottom: 16,
  },
  txHeaderMeta: {
    flexDirection: 'row', justifyContent: 'space-around',
    width: '100%', marginBottom: 16, gap: 16,
  },
  txMetaItem:  { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  txMetaIcon:  { fontSize: 18 },
  txMetaLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 9, fontWeight: '600' },
  txMetaValue: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  statusBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6,
  },
  statusText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

  // Section
  section: {
    borderRadius: 18, padding: 16,
    marginBottom: 14, borderWidth: 1,
    elevation: 2, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', marginBottom: 14 },

  // Product row
  productRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1,
  },
  productImage: {
    width: 52, height: 52, borderRadius: 8,
    backgroundColor: '#E8E4DC', marginRight: 12,
  },
  productInfo:    { flex: 1 },
  productName:    { fontSize: 12, fontWeight: '700', marginBottom: 2 },
  productSeller:  { fontSize: 10, marginBottom: 2 },
  productQty:     { fontSize: 11 },
  productSubtotal:{ fontSize: 13, fontWeight: '800', marginLeft: 8 },

  // Price breakdown
  breakdownRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 8,
  },
  breakdownName: { flex: 1, fontSize: 12, marginRight: 8 },
  breakdownAmt:  { fontSize: 12, fontWeight: '600' },
  breakdownDivider: { height: 1, marginVertical: 10 },
  grandTotal: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', borderRadius: 12,
    padding: 14, marginTop: 6, borderWidth: 1,
  },
  grandTotalLabel: { fontSize: 14, fontWeight: '700' },
  grandTotalValue: { fontSize: 22, fontWeight: '900' },

  // Thank you
  thankYou: {
    borderRadius: 18, padding: 24,
    alignItems: 'center', borderWidth: 1,
  },
  thankYouIcon:    { fontSize: 36, marginBottom: 10 },
  thankYouTitle:   { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  thankYouSubtext: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
});