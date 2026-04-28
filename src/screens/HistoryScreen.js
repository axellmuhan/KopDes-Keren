import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList,
  TouchableOpacity, TextInput, StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useShop }  from '../context/ShopContext';
import { ScreenHeader } from '../navigation/AppNavigator';

// melihat histori transaksi
const TransactionCard = React.memo(function TransactionCard({
  tx, theme, onPress, formatCurrency,
}) {
  const date = new Date(tx.date);
  const tgl  = date.toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
  const jam  = date.toLocaleTimeString('id-ID', {
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        {/* TX ID Badge */}
        <View style={[styles.txBadge, { backgroundColor: theme.primary + '18' }]}>
          <Text style={[styles.txLabel, { color: theme.subtext }]}>ID Transaksi</Text>
          <Text style={[styles.txId, { color: theme.primary }]}>{tx.id}</Text>
        </View>
        {/* Tanggal */}
        <View style={styles.dateBlock}>
          <Text style={[styles.dateText, { color: theme.text }]}>{tgl}</Text>
          <Text style={[styles.timeText, { color: theme.subtext }]}>{jam}</Text>
        </View>
      </View>

      <View style={[styles.cardDivider, { backgroundColor: theme.border }]} />

      <View style={styles.cardBody}>
        <Text style={[styles.itemPreview, { color: theme.subtext }]} numberOfLines={2}>
          {tx.items.map(i => `${i.name} ×${i.quantity}`).join(' · ')}
        </Text>
        <View style={styles.cardRight}>
          <Text style={[styles.itemCount, { color: theme.subtext }]}>
            {tx.itemCount} produk
          </Text>
          <Text style={[styles.txTotal, { color: theme.primary }]}>
            {formatCurrency(tx.total)}
          </Text>
          <Text style={[styles.detailLink, { color: theme.primary }]}>
            Detail →
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

// History Screen
export default function HistoryScreen({ navigation }) {
  const { theme }                = useTheme();
  const { history, formatCurrency } = useShop();
  const [query, setQuery]        = useState('');
  const [sortBy, setSortBy]      = useState('terbaru');

  const SORT_OPTIONS = [
    { key: 'terbaru',  label: '⏰ Terbaru' },
    { key: 'terlama',  label: '🕰 Terlama' },
    { key: 'id_az',    label: '🔤 ID A→Z' },
    { key: 'id_za',    label: '🔤 ID Z→A' },
    { key: 'tertinggi',label: '💰 Tertinggi' },
    { key: 'terendah', label: '💰 Terendah' },
  ];

  // Filter + sort mengguanakan useMemo agar tidak dihitung ulang lalu setiap render, hanya saat query/sortBy/history berubah
  const filtered = useMemo(() => {
    let result = [...history];

    if (query.trim()) {
      result = result.filter(tx =>
        tx.id.toLowerCase().includes(query.toLowerCase())
      );
    }

    // Sort
    switch (sortBy) {
      case 'terbaru':   result.sort((a,b) => new Date(b.date) - new Date(a.date)); break;
      case 'terlama':   result.sort((a,b) => new Date(a.date) - new Date(b.date)); break;
      case 'id_az':     result.sort((a,b) => a.id.localeCompare(b.id)); break;
      case 'id_za':     result.sort((a,b) => b.id.localeCompare(a.id)); break;
      case 'tertinggi': result.sort((a,b) => b.total - a.total); break;
      case 'terendah':  result.sort((a,b) => a.total - b.total); break;
    }
    return result;
  }, [history, query, sortBy]);

  const ListHeader = () => (
    <View style={styles.listHeader}>
      {/* Search bar filter TX ID */}
      <View style={[styles.searchBar, {
        backgroundColor: theme.card, borderColor: theme.border,
      }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Cari ID transaksi..."
          placeholderTextColor={theme.subtext}
          style={[styles.searchInput, { color: theme.text }]}
          autoCapitalize="characters"
          maxLength={6}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Text style={{ color: theme.subtext, fontSize: 16 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Sort options */}
      <Text style={[styles.sortLabel, { color: theme.subtext }]}>
        Urutkan:
      </Text>
      <View style={styles.sortRow}>
        {SORT_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.key}
            onPress={() => setSortBy(opt.key)}
            style={[
              styles.sortBtn,
              {
                backgroundColor: sortBy === opt.key ? theme.primary : theme.card,
                borderColor:     sortBy === opt.key ? theme.primary : theme.border,
              }
            ]}
          >
            <Text style={[
              styles.sortBtnText,
              { color: sortBy === opt.key ? '#FFFFFF' : theme.text }
            ]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.resultCount, { color: theme.subtext }]}>
        {filtered.length} dari {history.length} transaksi
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader navigation={navigation} title="Riwayat Transaksi" />

      <FlatList
        data={filtered}
        keyExtractor={tx => 'tx-' + tx.id}
        renderItem={({ item }) => (
          <TransactionCard
            tx={item}
            theme={theme}
            formatCurrency={formatCurrency}
            onPress={() => navigation.navigate('HistoryDetail', { transaction: item })}
          />
        )}
        ListHeaderComponent={<ListHeader />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {query ? `Tidak ada hasil untuk "${query}"` : 'Belum Ada Transaksi'}
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.subtext }]}>
              {query ? 'Coba kata kunci lain' : 'Selesaikan checkout pertamamu'}
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 40 },
  listHeader: { paddingTop: 12, marginBottom: 8 },

  // Search bar
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 10,
    marginBottom: 14,
  },
  searchIcon:  { fontSize: 15, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600', letterSpacing: 1 },

  // Sort
  sortLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 8 },
  sortRow:   { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  sortBtn: {
    borderRadius: 8, paddingVertical: 6,
    paddingHorizontal: 12, borderWidth: 1.5,
  },
  sortBtnText: { fontSize: 11, fontWeight: '600' },
  resultCount: { fontSize: 11, marginBottom: 8 },

  // Transaction card
  card: {
    borderRadius: 16, marginBottom: 12,
    borderWidth: 1, overflow: 'hidden',
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16, paddingBottom: 12,
  },
  txBadge: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  txLabel: { fontSize: 9, fontWeight: '600', letterSpacing: 0.5, marginBottom: 2 },
  txId:    { fontSize: 20, fontWeight: '900', letterSpacing: 3 },
  dateBlock: { alignItems: 'flex-end' },
  dateText:  { fontSize: 12, fontWeight: '700' },
  timeText:  { fontSize: 11, marginTop: 2 },
  cardDivider: { height: 1, marginHorizontal: 16 },
  cardBody: {
    flexDirection: 'row', padding: 16, paddingTop: 12,
  },
  itemPreview: { flex: 1, fontSize: 12, lineHeight: 17, marginRight: 12 },
  cardRight:   { alignItems: 'flex-end' },
  itemCount:   { fontSize: 10, marginBottom: 3 },
  txTotal:     { fontSize: 15, fontWeight: '900', marginBottom: 4 },
  detailLink:  { fontSize: 11, fontWeight: '700' },

  // Empty
  emptyState: { paddingTop: 60, alignItems: 'center', paddingHorizontal: 40 },
  emptyIcon:    { fontSize: 56, marginBottom: 14 },
  emptyTitle:   { fontSize: 18, fontWeight: '800', marginBottom: 6, textAlign: 'center' },
  emptySubtext: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
});