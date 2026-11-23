import React from 'react';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

// Reusable SVG Academic Knowledge Emblem: Dignified mortarboard and knowledge rays
export default function KnowledgeSparkle({
  size = 24,
  color1 = '#EA580C',
  color2 = '#F59E0B',
}: {
  size?: number;
  color1?: string;
  color2?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Defs>
        <LinearGradient id="acadEmblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={color1} />
          <Stop offset="100%" stopColor={color2} />
        </LinearGradient>
      </Defs>

      {/* Graduation Cap Diamond / Mortarboard */}
      <Path
        d="M12 3L1 9L12 15L21 10.09V17H23V9L12 3Z"
        fill="url(#acadEmblemGrad)"
      />

      {/* Cap Underneath Arch */}
      <Path
        d="M5 13.18V17C5 19.21 8.13 21 12 21C15.87 21 19 19.21 19 17V13.18L12 17L5 13.18Z"
        fill="url(#acadEmblemGrad)"
        opacity={0.88}
      />
    </Svg>
  );
}
