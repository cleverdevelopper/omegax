import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

export function PopularRoutesMap() {
  return (
    <View style={styles.container}>
      <Svg width="100%" height="100%" viewBox="0 0 340 165" preserveAspectRatio="xMidYMid slice">
        {/* Map Base */}
        <Rect x="0" y="0" width="340" height="165" fill="#F1F5F9" />

        {/* Green Park / Block Areas */}
        <Path d="M 18 14 L 112 4 L 104 68 L 12 78 Z" fill="#E2EFE6" />
        <Path d="M 225 10 L 325 20 L 315 88 L 218 74 Z" fill="#E2EFE6" />
        <Path d="M 18 112 L 106 102 L 96 158 L 12 158 Z" fill="#E9EFF5" />
        <Path d="M 205 108 L 328 118 L 320 158 L 198 158 Z" fill="#E9EFF5" />

        {/* Secondary Streets */}
        <Line x1="0" y1="42" x2="340" y2="28" stroke="#FFFFFF" strokeWidth="5" />
        <Line x1="0" y1="126" x2="340" y2="108" stroke="#FFFFFF" strokeWidth="5" />
        <Line x1="64" y1="0" x2="48" y2="165" stroke="#FFFFFF" strokeWidth="5" />
        <Line x1="258" y1="0" x2="274" y2="165" stroke="#FFFFFF" strokeWidth="5" />
        <Line x1="190" y1="0" x2="215" y2="165" stroke="#FFFFFF" strokeWidth="4" />

        {/* Main Avenues */}
        <Line x1="0" y1="88" x2="340" y2="64" stroke="#FFFFFF" strokeWidth="10" />
        <Line x1="154" y1="0" x2="122" y2="165" stroke="#FFFFFF" strokeWidth="10" />

        {/* Subtle Avenue Centerlines */}
        <Line x1="0" y1="88" x2="340" y2="64" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="6 4" />
        <Line x1="154" y1="0" x2="122" y2="165" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="6 4" />

        {/* Route Highlight */}
        <Path
          d="M 54 114 Q 108 98 140 76 T 258 48"
          stroke="#4338CA"
          strokeWidth="3"
          strokeDasharray="6 4"
          fill="none"
          opacity={0.75}
        />

        {/* Street Labels */}
        <SvgText x="52" y="34" fill="#94A3B8" fontSize="8" fontFamily="Montserrat_500Medium">
          Av. Julius Nyerere
        </SvgText>
        <SvgText x="215" y="138" fill="#94A3B8" fontSize="8" fontFamily="Montserrat_500Medium">
          Terminal Central
        </SvgText>

        {/* Origin / Destination Small Dots */}
        <Circle cx="54" cy="114" r="5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
        <Circle cx="258" cy="48" r="5" fill="#4338CA" stroke="#FFFFFF" strokeWidth="2" />

        {/* Central Location Pin */}
        <G transform="translate(120, 44)">
          <Circle cx="20" cy="42" r="14" fill="#4338CA" opacity={0.14} />
          <Path
            d="M20 4C11.716 4 5 10.716 5 19c0 10.5 15 24 15 24s15-13.5 15-24c0-8.284-6.716-15-15-15z"
            fill="#4338CA"
          />
          <Circle cx="20" cy="19" r="6" fill="#FFFFFF" />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 165,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F1F5F9',
  },
});
