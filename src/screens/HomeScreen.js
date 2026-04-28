import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme }        from '../context/ThemeContext';
import { useShop }         from '../context/ShopContext';
import { products, highlights, categories } from '../data/products';
import { ScreenHeader }    from '../navigation/AppNavigator';
import ProductCard         from '../components/ProductCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDE_WIDTH = SCREEN_WIDTH;

// Feature HERO SLIDER (custom swiper tanpa library tambahan) dengan menggunakan FlatList horizontal dengan pagingEnabled

const SLIDE_COLORS = [
  '#1B6B3A',  // hijau
  '#C8881A',  // emas
  '#B83232',  // merah bata
  '#2C5F8A',  // biru tua
  '#6B4226',  // cokelat kayu
];

function HeroSlider() {
  const { theme }               = useTheme();
  const { addToCart }           = useShop();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef             = useRef(null);
  const timerRef                = useRef(null);

  // Format harga
  const formatPrice = (price) =>
    'Rp ' + price.toLocaleString('id-ID');

  // Auto-play setiap 3 detik
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % highlights.length;
        flatListRef.current?.scrollToIndex({
          index: next,
          animated: true,
        });
        return next;
      });
    }, 3000);

    // Cleanup saat komponen unmount — penting agar tidak memory leak
    return () => clearInterval(timerRef.current);
  }, []);

  const handleMomentumScrollEnd = (e) => {
    const index = Math.round(
      e.nativeEvent.contentOffset.x / SLIDE_WIDTH
    );
    setActiveIndex(index);
  };

  const renderSlide = ({ item, index }) => (
    <View style={[styles.slide, { width: SLIDE_WIDTH }]}>
      <Image source={item.image}
        style={styles.slideImage}
        resizeMode="cover"
      />
      {/* Overlay gradien — warna per slide */}
      <View style={[
        styles.slideOverlay,
        { backgroundColor: SLIDE_COLORS[index % SLIDE_COLORS.length] + 'cc' }
      ]}>
        <View style={styles.slideContent}>
          {item.badge && (
            <View style={styles.slideBadge}>
              <Text style={styles.slideBadgeText}>{item.badge}</Text>
            </View>
          )}
          <Text style={styles.slideName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.slideSeller}>{item.seller}</Text>
          <View style={styles.slideBottom}>
            <Text style={styles.slidePrice}>{formatPrice(item.price)}</Text>
            <TouchableOpacity
              onPress={() => addToCart(item)}
              style={styles.slideCartBtn}
              activeOpacity={0.8}
            >
              <Text style={styles.slideCartBtnText}>+ Keranjang</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.sliderContainer}>
      <FlatList
        ref={flatListRef}
        data={highlights}
        renderItem={renderSlide}
        keyExtractor={item => 'slide-' + item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        getItemLayout={(_, index) => ({
          length: SLIDE_WIDTH,
          offset: SLIDE_WIDTH * index,
          index,
        })}
        snapToInterval={SLIDE_WIDTH}
        decelerationRate="fast"
      />

      {/* Dot indicator */}
      <View style={styles.dotsRow}>
        {highlights.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              flatListRef.current?.scrollToIndex({ index: i, animated: true });
              setActiveIndex(i);
            }}
          >
            <View style={[
              styles.dot,
              {
                backgroundColor: i === activeIndex
                  ? theme.primary
                  : theme.border,
                width: i === activeIndex ? 20 : 8,
              }
            ]} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// CATEGORY FILTER — horizontal pill buttons
function CategoryFilter({ selected, onSelect, theme }) {
  return (
    <FlatList
      data={categories}
      keyExtractor={item => 'cat-' + item}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryList}
      renderItem={({ item }) => {
        const isActive = item === selected;
        return (
          <TouchableOpacity
            onPress={() => onSelect(item)}
            style={[
              styles.categoryPill,
              {
                backgroundColor: isActive ? theme.primary : theme.card,
                borderColor:     isActive ? theme.primary : theme.border,
              }
            ]}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.categoryText,
              { color: isActive ? '#FFFFFF' : theme.subtext },
              isActive && styles.categoryTextActive,
            ]}>
              {item}
            </Text>
          </TouchableOpacity>
        );
      }}
    />
  );
}

// HOME Sceen
export default function HomeScreen({ navigation }) {
  const { theme }                   = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  // Filter produk berdasarkan kategori yang kita pilih, menggunakan kaena useMemo tidak dihitung ulang kecuali selectedCategory berubah
  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'Semua') return products;
    return products.filter(p => p.category === selectedCategory);
  }, [selectedCategory]);

  // Header list slider, filter kategori, judul section
  // Dijadikan komponen terpisah agar tidak dibuat ulang setiap kali FlatList scroll
  const ListHeader = () => (
    <View>
      {/* Slider */}
      <View style={styles.sliderSection}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          🌟 Produk Unggulan
        </Text>
        <HeroSlider />
      </View>

      {/* Category filter */}
      <View style={styles.filterSection}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          🛍️ Semua Produk
        </Text>
        <CategoryFilter
          selected={selectedCategory}
          onSelect={setSelectedCategory}
          theme={theme}
        />
        {/* Jumlah produk yang tampil */}
        <Text style={[styles.productCount, { color: theme.subtext }]}>
          {filteredProducts.length} produk ditemukan
        </Text>
      </View>
    </View>
  );

  // Render dua kolom produk
  const renderProduct = ({ item, index }) => (
    <View style={[
      styles.productWrapper,
      index % 2 === 0 ? styles.leftColumn : styles.rightColumn,
    ]}>
      <ProductCard product={item} />
    </View>
  );

  const EmptyProducts = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🌾</Text>
      <Text style={[styles.emptyText, { color: theme.subtext }]}>
        Belum ada produk di kategori ini
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader navigation={navigation} title="KopDes-Keren" />

      <FlatList
        data={filteredProducts}
        keyExtractor={item => 'prod-' + item.id}
        numColumns={2}
        renderItem={renderProduct}
        ListHeaderComponent={<ListHeader />}
        ListEmptyComponent={<EmptyProducts />}
        contentContainerStyle={styles.productList}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        // Optimasi performa FlatList
        removeClippedSubviews={true}
        maxToRenderPerBatch={6}
        windowSize={10}
      />
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  // Slider
  sliderSection: {
    paddingTop:        16,
    paddingBottom:     8,
    marginHorizontal: -16,
},

  sectionTitle: {
    fontSize:     17,
    fontWeight:   '800',
    marginBottom: 12,
    letterSpacing: 0.2,
    paddingHorizontal: 16,
  },

  sliderContainer: {
    marginBottom: 4,
  },
  slide: {
    width:        SLIDE_WIDTH,
    height:       200,
    //borderRadius: 16,
    overflow:     'hidden',
    alignSelf:    'center',
  },
  slideImage: {
    width:    '100%',
    height:   '100%',
    position: 'absolute',
  },
  slideOverlay: {
    flex:           1,
    justifyContent: 'flex-end',
    padding:        16,
  },
  slideContent: {},
  slideBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius:    6,
    paddingHorizontal: 8,
    paddingVertical:   3,
    alignSelf:       'flex-start',
    marginBottom:    6,
  },
  slideBadgeText: {
    color:      '#FFFFFF',
    fontSize:   11,
    fontWeight: '700',
  },
  slideName: {
    color:      '#FFFFFF',
    fontSize:   18,
    fontWeight: '800',
    marginBottom: 2,
  },
  slideSeller: {
    color:        'rgba(255,255,255,0.8)',
    fontSize:     11,
    marginBottom: 8,
  },
  slideBottom: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  slidePrice: {
    color:      '#FFFFFF',
    fontSize:   16,
    fontWeight: '800',
  },
  slideCartBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius:    20,
    paddingVertical:   6,
    paddingHorizontal: 14,
    borderWidth:     1,
    borderColor:     'rgba(255,255,255,0.5)',
  },
  slideCartBtnText: {
    color:      '#FFFFFF',
    fontSize:   12,
    fontWeight: '700',
  },
  dotsRow: {
    flexDirection:  'row',
    justifyContent: 'center',
    alignItems:     'center',
    marginTop:      12,
    gap:            6,
  },
  dot: {
    height:       8,
    borderRadius: 4,
    marginHorizontal: 2,
  },

  // Category filter
  filterSection: {
    paddingTop:    8,
    paddingBottom: 4,
  },
  categoryList: {
    paddingHorizontal: 16,
    gap:               8,
    paddingBottom:     8,
  },
  categoryPill: {
    paddingVertical:   7,
    paddingHorizontal: 16,
    borderRadius:      20,
    borderWidth:       1.5,
  },
  categoryText: {
    fontSize:  13,
    fontWeight: '600',
  },
  categoryTextActive: {
    fontWeight: '700',
  },
  productCount: {
    fontSize:          12,
    paddingHorizontal: 16,
    marginBottom:      8,
  },

  // Product grid
  productList: {
    paddingHorizontal: 16,
    paddingBottom:     32,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  productWrapper: {
    width: '48.5%',
    marginBottom: 12,
  },
  leftColumn:  {},
  rightColumn: {},

  // Empty state
  emptyState: {
    paddingTop:  60,
    alignItems:  'center',
  },
  emptyIcon: {
    fontSize:     48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
  },
});