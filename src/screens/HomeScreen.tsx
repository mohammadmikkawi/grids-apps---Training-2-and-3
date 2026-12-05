import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { AuthUser } from '../models/auth';
import { Product } from '../models/product';
import { productService } from '../services/productService';
import { PrimaryButton } from '../components/PrimaryButton';

type Props = { user: AuthUser; onLogout: () => Promise<void> };

export function HomeScreen({ user, onLogout }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const loadProducts = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const data = await productService.getProducts();
      setProducts(data);
    } catch {
      setError('لم نتمكن من تحميل المنتجات. تحقق من اتصال الإنترنت ثم أعد المحاولة.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void loadProducts(); }, [loadProducts]);

  const visibleProducts = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return products;
    return products.filter(item => item.title.toLowerCase().includes(value) || item.category.toLowerCase().includes(value));
  }, [products, query]);

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={styles.productCard}>
      <Image source={{ uri: item.thumbnail }} style={styles.productImage} resizeMode="contain" />
      <View style={styles.productInfo}>
        <Text numberOfLines={2} style={styles.productTitle}>{item.title}</Text>
        <Text numberOfLines={1} style={styles.category}>{item.category}</Text>
        <View style={styles.bottomLine}>
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          <Text style={styles.rating}>★ {item.rating.toFixed(1)}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>PRODUCTHUB / DASHBOARD</Text>
          <Text style={styles.greeting}>أهلاً، {user.firstName}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>{user.firstName.charAt(0).toUpperCase()}</Text></View>
      </View>

      <View style={styles.sectionHeading}>
        <View><Text style={styles.sectionTitle}>المنتجات</Text><Text style={styles.sectionCaption}>بيانات مباشرة من REST API</Text></View>
        <Text style={styles.count}>{products.length} عنصر</Text>
      </View>

      <TextInput value={query} onChangeText={setQuery} placeholder="ابحث باسم المنتج أو التصنيف..." placeholderTextColor="#9AA3B5" style={styles.search} />

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#2457C5" /><Text style={styles.muted}>جارٍ تحميل البيانات...</Text></View>
      ) : error ? (
        <View style={styles.center}><Text style={styles.error}>{error}</Text><PrimaryButton title="إعادة المحاولة" onPress={() => void loadProducts()} /></View>
      ) : (
        <FlatList
          data={visibleProducts}
          keyExtractor={item => String(item.id)}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadProducts(true)} tintColor="#2457C5" />}
          ListEmptyComponent={<Text style={styles.empty}>لا توجد منتجات مطابقة لبحثك.</Text>}
        />
      )}

      <View style={styles.logoutArea}><PrimaryButton title="تسجيل الخروج" variant="secondary" onPress={() => void onLogout()} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6FA', paddingTop: 55, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30 },
  eyebrow: { fontSize: 9, letterSpacing: 1.3, color: '#8A94A8', fontWeight: '800', marginBottom: 7 },
  greeting: { fontSize: 23, fontWeight: '800', color: '#17233D', textAlign: 'left' },
  email: { color: '#7B8599', fontSize: 12, marginTop: 4 },
  avatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#DDE7FF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#2457C5', fontSize: 21, fontWeight: '800' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { fontSize: 19, color: '#17233D', fontWeight: '800', textAlign: 'left' },
  sectionCaption: { color: '#8A94A8', fontSize: 11, marginTop: 4 },
  count: { color: '#2457C5', backgroundColor: '#E8EEFF', overflow: 'hidden', paddingVertical: 7, paddingHorizontal: 10, borderRadius: 9, fontSize: 11, fontWeight: '700' },
  search: { height: 47, borderRadius: 12, backgroundColor: '#FFFFFF', paddingHorizontal: 15, borderWidth: 1, borderColor: '#E7EAF1', marginBottom: 14, textAlign: 'right', color: '#17233D' },
  listContent: { paddingBottom: 14 },
  productCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 15, padding: 12, marginBottom: 11, minHeight: 112, alignItems: 'center' },
  productImage: { width: 86, height: 86, backgroundColor: '#F8F9FC', borderRadius: 11 },
  productInfo: { flex: 1, marginLeft: 13, justifyContent: 'center' },
  productTitle: { color: '#202B43', fontSize: 13, fontWeight: '700', lineHeight: 19 },
  category: { color: '#929BAD', fontSize: 10, marginTop: 5, textTransform: 'capitalize' },
  bottomLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9 },
  price: { color: '#2457C5', fontWeight: '800', fontSize: 14 },
  rating: { color: '#B07B16', fontSize: 11, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, gap: 12 },
  muted: { color: '#7B8599', fontSize: 12 },
  error: { color: '#B43D45', textAlign: 'center', marginBottom: 6 },
  empty: { textAlign: 'center', color: '#8A94A8', padding: 30 },
  logoutArea: { paddingTop: 8, paddingBottom: 20 },
});
