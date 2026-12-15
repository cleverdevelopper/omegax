import { Image, ImageSource } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';

interface Company {
  id: string;
  name: string;
  priceRange: string;
  price: string;
  priceDetail: string;
  rating: number;
  busImage: ImageSource | number;
  busImageFocusArea: { left: number; top: number };
}

const COMPANIES: Company[] = [
  {
    id: 'citylink',
    name: 'CityLink',
    priceRange: 'A partir de',
    price: ' 1.200 MZN',
    priceDetail: ' por passageiro',
    rating: 4.8,
    busImage: require('@/assets/images/companies/citylink.jpg'),
    busImageFocusArea: { left: 0.4, top: 0.5 },
  },
  {
    id: 'capitalway',
    name: 'CapitalWay',
    priceRange: 'A partir de',
    price: ' 1.400 MZN',
    priceDetail: ' por passageiro',
    rating: 4.7,
    busImage: require('@/assets/images/companies/capitalway.jpg'),
    busImageFocusArea: { left: 0.4, top: 0.5 },
  },
  {
    id: 'nagi',
    name: "Nagi Investimentos",
    priceRange: 'A partir de',
    price: ' 1.300 MZN',
    priceDetail: ' por passageiro',
    rating: 4.5,
    busImage: require('@/assets/images/companies/nagi.jpg'),
    busImageFocusArea: { left: 0.5, top: 0.65 },
  },
];

function StarIcon({ color = '#F59E0B' }: { color?: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24">
      <Polygon
        points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
        fill={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BookmarkIcon({ saved }: { saved: boolean }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 21L12 16L5 21V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H17C17.5304 3 18.0391 3.21071 18.4142 3.58579C18.7893 3.96086 19 4.46957 19 5V21Z"
        stroke={saved ? '#4338CA' : '#94A3B8'}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={saved ? '#4338CA' : 'none'}
      />
    </Svg>
  );
}

interface CompanyCardProps {
  company: Company;
  onPress: () => void;
}

function CompanyCard({ company, onPress }: CompanyCardProps) {
  const [saved, setSaved] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalhes de ${company.name}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      {/* Top Row: rating + bookmark */}
      <View style={styles.cardTopRow}>
        <View style={styles.ratingBadge}>
          <StarIcon />
          <Text style={styles.ratingText}>{company.rating.toFixed(1)}</Text>
        </View>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            setSaved((s) => !s);
          }}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
          hitSlop={8}
          style={({ pressed }) => [styles.bookmarkButton, pressed && { opacity: 0.7 }]}>
          <BookmarkIcon saved={saved} />
        </Pressable>
      </View>

      {/* Bus Image — large, centered, fills middle */}
      <View style={styles.busImageContainer}>
        <Image
          source={company.busImage}
          style={styles.busImage}
          contentFit="cover"
          contentPosition={company.busImageFocusArea}
        />
        {/* Smooth gradient fade into card bottom */}
        <View style={styles.imageBottomFade} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={`busFade-${company.id}`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#F1F5F9" stopOpacity="0" />
                <Stop offset="35%" stopColor="#F1F5F9" stopOpacity="0.18" />
                <Stop offset="65%" stopColor="#F1F5F9" stopOpacity="0.62" />
                <Stop offset="88%" stopColor="#F1F5F9" stopOpacity="0.92" />
                <Stop offset="100%" stopColor="#F1F5F9" stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100" height="100" fill={`url(#busFade-${company.id})`} />
          </Svg>
        </View>
      </View>

      {/* Bottom Row: name/price + button */}
      <View style={styles.cardBottom}>
        <View style={styles.cardInfo}>
          <Text style={styles.companyName}>{company.name}</Text>
            <Text style={styles.companyPrice}>
              <Text style={styles.priceRange}>{company.priceRange}</Text>
              {company.price}
              <Text style={styles.priceDetail}>{company.priceDetail}</Text>
            </Text>
          
        </View>

          <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`Ver detalhes de ${company.name}`}
            style={({ pressed }) => [
              styles.detailsButton,
              pressed && styles.detailsButtonPressed,
            ]}>
            <Text style={styles.detailsButtonText}>Detalhes</Text>
          </Pressable>
        </View>
    </Pressable>
  );
}

export function CompaniesSection() {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Nossas Companhias</Text>
        <Pressable hitSlop={8}>
          <Text style={styles.seeMoreText}>Ver todas</Text>
        </Pressable>
      </View>

      <View style={styles.cardsList}>
        {COMPANIES.map((company) => (
          <CompanyCard key={company.id} company={company} onPress={() => { }} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#1E293B',
  },
  seeMoreText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#4338CA',
  },
  cardsList: {
    gap: 14,
  },
  card: {
    backgroundColor: '#F1F5F9',
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.95,
    transform: [{ scale: 0.995 }],
  },
  cardTopRow: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.90)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  ratingText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: '#1E293B',
  },
  bookmarkButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.90)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  busImageContainer: {
    width: '100%',
    height: 190,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
  busImage: {
    width: '100%',
    height: '100%',
  },
  imageBottomFade: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 84,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 16,
    backgroundColor: '#F1F5F9',
  },
  cardInfo: {
    gap: 2,
  },
  priceRange: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#1E293B',
  },
  companyName: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#1E293B',
  },
  companyPrice: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#1E293B',
  },
  priceDetail: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  detailsButton: {
    backgroundColor: '#1E293B',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 24,
  },
  detailsButtonPressed: {
    opacity: 0.85,
  },
  detailsButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
