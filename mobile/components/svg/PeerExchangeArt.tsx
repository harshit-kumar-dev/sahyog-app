import React from 'react';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

// Reusable SVG Artwork: Visual metaphor for peer-to-peer knowledge sharing between college students
export default function PeerExchangeArt({ width = 120, height = 40 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 120 40" fill="none">
      <Defs>
        <LinearGradient id="artGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#EA580C" />
          <Stop offset="100%" stopColor="#F97316" />
        </LinearGradient>
        <LinearGradient id="artGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#3B82F6" />
          <Stop offset="100%" stopColor="#60A5FA" />
        </LinearGradient>
      </Defs>

      {/* Connection Curve between peers */}
      <Path
        d="M 20 20 C 45 4, 75 36, 100 20"
        stroke="#FDBA74"
        strokeWidth="2.5"
        strokeDasharray="4 4"
      />

      {/* Node 1: Student Learner */}
      <Circle cx="20" cy="20" r="14" fill="url(#artGrad1)" />
      <Circle cx="20" cy="20" r="8" fill="#FFF7ED" />

      {/* Exchange Sparkle in Center */}
      <Circle cx="60" cy="20" r="4" fill="#F59E0B" />

      {/* Node 2: Student Mentor */}
      <Circle cx="100" cy="20" r="14" fill="url(#artGrad2)" />
      <Circle cx="100" cy="20" r="8" fill="#EFF6FF" />
    </Svg>
  );
}
