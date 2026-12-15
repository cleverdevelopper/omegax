import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

const INDIGO = '#4338CA';
const INDIGO_DARK = '#312E81';
const INDIGO_LIGHT = '#6366F1';
const SLATE_DARK = '#1F2430';
const SLATE_MID = '#64748B';
const SLATE_BORDER = '#94A3B8';
const SLATE_LIGHT = '#E2E8F0';
const GROUND = '#F1F5F9';
const CYAN = '#38BDF8';
const CYAN_SOFT = '#67E8F9';

export function TrackingIllustration({ width = 300, height = 250 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 320 260" fill="none">
      {/* Subtle city skyline background */}
      <Rect x="220" y="95" width="28" height="115" rx="3" fill="#F8FAFC" stroke="#F1F5F9" strokeWidth="1.5" />
      <Rect x="252" y="120" width="24" height="90" rx="3" fill="#F8FAFC" stroke="#F1F5F9" strokeWidth="1.5" />
      <Rect x="42" y="130" width="26" height="80" rx="3" fill="#F8FAFC" stroke="#F1F5F9" strokeWidth="1.5" />

      {/* Ground shadow */}
      <Ellipse cx="160" cy="222" rx="125" ry="12" fill={GROUND} />

      {/* Dashed route arc & map pins */}
      <Path
        d="M 192 84 Q 225 32 258 76"
        stroke={SLATE_MID}
        strokeWidth="1.8"
        strokeDasharray="4 4"
        fill="none"
      />

      {/* Left Map Pin */}
      <G transform="translate(178, 56)">
        <Path
          d="M14 0C6.268 0 0 6.268 0 14c0 9.8 14 24 14 24s14-14.2 14-24C28 6.268 21.732 0 14 0z"
          fill={CYAN_SOFT}
          stroke={CYAN}
          strokeWidth="1.5"
        />
        <Circle cx="14" cy="14" r="6" fill="#FFFFFF" stroke={CYAN} strokeWidth="1.5" />
      </G>

      {/* Right Map Pin */}
      <G transform="translate(244, 62)">
        <Path
          d="M14 0C6.268 0 0 6.268 0 14c0 9.8 14 24 14 24s14-14.2 14-24C28 6.268 21.732 0 14 0z"
          fill={CYAN_SOFT}
          stroke={CYAN}
          strokeWidth="1.5"
        />
        <Circle cx="14" cy="14" r="6" fill="#FFFFFF" stroke={CYAN} strokeWidth="1.5" />
      </G>

      {/* Woman looking at phone */}
      {/* Hair back */}
      <Path
        d="M84 72 C64 72 56 92 60 112 C62 124 54 134 52 144 C70 144 82 132 88 118 Z"
        fill={SLATE_DARK}
      />
      {/* Torso / Shirt */}
      <Path
        d="M52 212 L52 152 C52 132 68 122 86 122 L102 122 C116 122 128 134 134 146 L160 148 L158 164 L126 164 L118 212 Z"
        fill="#FFFFFF"
        stroke={SLATE_BORDER}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Neck & Head */}
      <Rect x="88" y="106" width="12" height="16" rx="4" fill="#FFFFFF" stroke={SLATE_BORDER} strokeWidth="1.5" />
      <Circle cx="94" cy="92" r="16" fill="#FFFFFF" stroke={SLATE_BORDER} strokeWidth="1.6" />
      {/* Hair front */}
      <Path
        d="M78 90 C78 76 92 70 104 76 C110 80 111 88 108 94 C102 86 92 84 82 92 Z"
        fill={SLATE_DARK}
      />

      {/* Smartphone in hand */}
      <G transform="translate(154, 124) rotate(22)">
        <Rect x="0" y="0" width="22" height="38" rx="4" fill={INDIGO} stroke={SLATE_DARK} strokeWidth="1.5" />
        <Rect x="3" y="4" width="16" height="28" rx="2" fill="#FFFFFF" />
        <Line x1="8" y1="2" x2="14" y2="2" stroke="#E0E7FF" strokeWidth="1.2" strokeLinecap="round" />
      </G>

      {/* Bus */}
      <G transform="translate(88, 162)">
        {/* Bus body */}
        <Rect x="0" y="0" width="148" height="52" rx="10" fill={INDIGO} />
        {/* Roof highlight */}
        <Rect x="10" y="3" width="128" height="3" rx="1.5" fill={INDIGO_LIGHT} />
        {/* Windows */}
        <Rect x="8" y="10" width="22" height="16" rx="3" fill="#E0E7FF" />
        <Rect x="34" y="10" width="26" height="16" rx="3" fill="#E0E7FF" />
        <Rect x="64" y="10" width="26" height="16" rx="3" fill="#E0E7FF" />
        <Rect x="94" y="10" width="26" height="16" rx="3" fill="#E0E7FF" />
        <Path d="M124 10 H140 C143 10 145 12 145 15 V26 H124 V10 Z" fill="#E0E7FF" />
        {/* Brand label */}
        <SvgText
          x="74"
          y="40"
          fill="#FFFFFF"
          fontFamily="Montserrat_700Bold"
          fontSize="11"
          fontWeight="bold"
          textAnchor="middle"
        >
          Viaje Fácil
        </SvgText>
        {/* Headlight */}
        <Rect x="142" y="36" width="5" height="6" rx="2" fill={CYAN_SOFT} />
        {/* Wheels */}
        <Circle cx="32" cy="52" r="10" fill={SLATE_DARK} />
        <Circle cx="32" cy="52" r="4.5" fill={SLATE_LIGHT} />
        <Circle cx="116" cy="52" r="10" fill={SLATE_DARK} />
        <Circle cx="116" cy="52" r="4.5" fill={SLATE_LIGHT} />
      </G>
    </Svg>
  );
}

export function WalletIllustration({ width = 300, height = 250 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 320 260" fill="none">
      {/* Ground shadow */}
      <Ellipse cx="160" cy="226" rx="115" ry="11" fill={GROUND} />

      {/* Sparkles */}
      <Path d="M84 56 L86 62 L92 64 L86 66 L84 72 L82 66 L76 64 L82 62 Z" fill={INDIGO} />
      <Path d="M242 36 L244 41 L249 43 L244 45 L242 50 L240 45 L235 43 L240 41 Z" fill={INDIGO} />
      <Circle cx="248" cy="72" r="2.5" fill={CYAN} />

      {/* Large background smartphone */}
      <Rect x="114" y="34" width="108" height="190" rx="16" fill="#FFFFFF" stroke={SLATE_BORDER} strokeWidth="2" />
      <Rect x="121" y="46" width="94" height="166" rx="10" fill="#FFFFFF" stroke={SLATE_LIGHT} strokeWidth="1.5" />
      {/* Phone speaker & camera */}
      <Rect x="154" y="39" width="28" height="3.5" rx="1.75" fill={SLATE_LIGHT} />
      <Circle cx="146" cy="40.75" r="2" fill={SLATE_LIGHT} />

      {/* Subtle coin watermark inside phone */}
      <Circle cx="168" cy="116" r="24" fill="#F8FAFC" stroke={SLATE_LIGHT} strokeWidth="1.5" />

      {/* Floating coins */}
      <G transform="translate(198, 68)">
        <Circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke={SLATE_DARK} strokeWidth="1.6" />
        <Circle cx="18" cy="18" r="13" fill="none" stroke={SLATE_LIGHT} strokeWidth="1.2" />
        <SvgText x="18" y="22.5" fill={SLATE_DARK} fontFamily="Montserrat_700Bold" fontSize="12" fontWeight="bold" textAnchor="middle">
          R$
        </SvgText>
      </G>

      <G transform="translate(138, 108)">
        <Circle cx="11" cy="11" r="10.5" fill="#FFFFFF" stroke={SLATE_DARK} strokeWidth="1.4" />
        <SvgText x="11" y="14.5" fill={SLATE_DARK} fontFamily="Montserrat_700Bold" fontSize="8.5" fontWeight="bold" textAnchor="middle">
          R$
        </SvgText>
      </G>

      {/* Indigo Wallet */}
      <G transform="translate(128, 134)">
        {/* Wallet back flap */}
        <Path
          d="M8 10 C8 4 13 0 19 0 H88 C94 0 98 4 98 10 V18 H8 V10 Z"
          fill={INDIGO_DARK}
        />
        {/* Wallet main body */}
        <Rect x="0" y="12" width="112" height="72" rx="10" fill={INDIGO} />
        {/* Wallet clasp */}
        <Rect x="84" y="38" width="32" height="20" rx="6" fill={INDIGO_LIGHT} stroke="#FFFFFF" strokeWidth="1.5" />
        <Circle cx="94" cy="48" r="3" fill="#FFFFFF" />
        {/* Coin on wallet */}
        <Circle cx="36" cy="50" r="20" fill="#FFFFFF" stroke={SLATE_DARK} strokeWidth="1.8" />
        <Circle cx="36" cy="50" r="15.5" fill="none" stroke={SLATE_LIGHT} strokeWidth="1.2" />
        <SvgText x="36" y="55" fill={SLATE_DARK} fontFamily="Montserrat_700Bold" fontSize="13" fontWeight="bold" textAnchor="middle">
          R$
        </SvgText>
      </G>

      {/* Person standing on the left */}
      <G transform="translate(56, 94)">
        {/* Head */}
        <Circle cx="24" cy="12" r="10" fill="#FFFFFF" stroke={SLATE_BORDER} strokeWidth="1.6" />
        {/* Hair & Beard */}
        <Path d="M14 11 C14 3 22 0 31 4 C34 6 35 10 34 12 C28 8 20 8 14 11 Z" fill={SLATE_DARK} />
        <Path d="M18 17 C20 22 28 22 30 17" stroke={SLATE_DARK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* Torso / Jacket */}
        <Path
          d="M10 26 C10 22 15 20 24 20 C33 20 38 22 38 26 L42 62 L8 62 Z"
          fill="#FFFFFF"
          stroke={SLATE_BORDER}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Small phone in hands */}
        <Rect x="22" y="42" width="10" height="14" rx="2" fill={INDIGO} />
        {/* Pants */}
        <Path d="M10 62 L14 124 L23 124 L25 82 L31 124 L40 124 L38 62 Z" fill={INDIGO} />
        {/* Shoes */}
        <Path d="M13 124 H24 V129 H10 C10 126 11 124 13 124 Z" fill={SLATE_DARK} />
        <Path d="M31 124 H42 C44 124 45 126 45 129 H31 V124 Z" fill={SLATE_DARK} />
      </G>
    </Svg>
  );
}

export function SchedulingIllustration({ width = 300, height = 250 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 320 260" fill="none">
      {/* Ground shadow */}
      <Ellipse cx="160" cy="226" rx="120" ry="11" fill={GROUND} />

      {/* Large Tablet / Phone Calendar Frame */}
      <Rect x="44" y="48" width="186" height="156" rx="14" fill="#FFFFFF" stroke={SLATE_BORDER} strokeWidth="2" />
      <Rect x="52" y="56" width="170" height="140" rx="8" fill="#FFFFFF" stroke={SLATE_LIGHT} strokeWidth="1.5" />

      {/* Header bar inside calendar */}
      <Circle cx="65" cy="68" r="3" fill={SLATE_DARK} />
      <Circle cx="75" cy="68" r="3" fill={SLATE_BORDER} />
      <Circle cx="85" cy="68" r="3" fill={CYAN} />
      <Rect x="158" y="65" width="48" height="6" rx="3" fill={SLATE_LIGHT} />
      <Line x1="52" y1="80" x2="222" y2="80" stroke={SLATE_LIGHT} strokeWidth="1.2" />

      {/* Calendar Grid */}
      <Line x1="94" y1="80" x2="94" y2="196" stroke={SLATE_LIGHT} strokeWidth="1" />
      <Line x1="136" y1="80" x2="136" y2="196" stroke={SLATE_LIGHT} strokeWidth="1" />
      <Line x1="178" y1="80" x2="178" y2="196" stroke={SLATE_LIGHT} strokeWidth="1" />

      <Line x1="52" y1="108" x2="222" y2="108" stroke={SLATE_LIGHT} strokeWidth="1" />
      <Line x1="52" y1="138" x2="222" y2="138" stroke={SLATE_LIGHT} strokeWidth="1" />
      <Line x1="52" y1="168" x2="222" y2="168" stroke={SLATE_LIGHT} strokeWidth="1" />

      {/* Schedule Block 1 - Cyan */}
      <G transform="translate(64, 88)">
        <Rect x="0" y="0" width="54" height="22" rx="4" fill={CYAN_SOFT} />
        <Line x1="8" y1="8" x2="36" y2="8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <Line x1="8" y1="14" x2="44" y2="14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </G>

      {/* Schedule Block 2 - Cyan */}
      <G transform="translate(106, 134)">
        <Rect x="0" y="0" width="56" height="22" rx="4" fill={CYAN_SOFT} />
        <Line x1="8" y1="8" x2="38" y2="8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <Line x1="8" y1="14" x2="46" y2="14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </G>

      {/* Schedule Block 3 - Indigo (interacted) */}
      <G transform="translate(148, 114)">
        <Rect x="0" y="0" width="58" height="22" rx="4" fill={INDIGO} />
        <Line x1="8" y1="8" x2="40" y2="8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <Line x1="8" y1="14" x2="48" y2="14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </G>

      {/* Schedule Block 4 - Indigo */}
      <G transform="translate(76, 172)">
        <Rect x="0" y="0" width="56" height="20" rx="4" fill={INDIGO} />
        <Line x1="8" y1="7" x2="38" y2="7" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <Line x1="8" y1="13" x2="44" y2="13" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </G>

      {/* Woman on the right interacting with schedule */}
      <G transform="translate(200, 94)">
        {/* Flowing dark hair */}
        <Path
          d="M36 8 C48 6 58 18 62 32 C66 44 74 48 80 46 C74 58 60 58 50 48 C44 42 40 30 36 8 Z"
          fill={SLATE_DARK}
        />
        {/* Head */}
        <Circle cx="34" cy="14" r="10" fill="#FFFFFF" stroke={SLATE_BORDER} strokeWidth="1.6" />
        {/* Hair front */}
        <Path d="M24 12 C25 4 34 2 41 6 C44 9 44 13 42 16 C37 10 30 10 24 12 Z" fill={SLATE_DARK} />
        {/* White top + arms */}
        <Path
          d="M22 26 C22 22 28 20 36 20 C44 20 50 24 52 34 L56 62 L24 62 L20 44 L4 34 L8 26 L22 32 Z"
          fill="#FFFFFF"
          stroke={SLATE_BORDER}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Pants */}
        <Path d="M24 62 L18 124 L27 124 L36 82 L44 124 L53 124 L52 62 Z" fill={INDIGO} />
        {/* Shoes */}
        <Path d="M16 124 H27 V129 H13 C13 126 14 124 16 124 Z" fill={SLATE_DARK} />
        <Path d="M43 124 H54 C56 124 57 126 57 129 H43 V124 Z" fill={SLATE_DARK} />
      </G>
    </Svg>
  );
}
