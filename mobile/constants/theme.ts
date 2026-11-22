// Brand colors and theme for Sahyog peer-learning app
export const colors = {
  primary: '#F97316',        // Warm Orange brand color
  primaryDark: '#EA580C',    // Darker orange for buttons and active states
  primaryLight: '#FFF1E7',   // Light orange for badge backgrounds
  primaryTint: '#FED7AA',    // Border tint for orange badges
  background: '#FFFFFF',     // Clean white screen background
  surface: '#F9FAFB',        // Off-white surface for cards
  surfaceMuted: '#F3F4F6',   // Soft grey background for containers
  textPrimary: '#1F2937',    // Dark text for titles and headings
  textSecondary: '#4B5563',  // Grey text for descriptions and subtitles
  textMuted: '#9CA3AF',      // Muted grey for placeholders and icons
  border: '#E5E7EB',         // Thin grey border lines
  success: '#10B981',        // Green for completed sessions and confirmed status
  successLight: '#ECFDF5',   // Soft green badge background
  warning: '#F59E0B',        // Amber for pending requests
  warningLight: '#FEF3C7',   // Soft amber badge background
  error: '#EF4444',          // Red for error states and cancel buttons
  errorLight: '#FEE2E2',     // Soft red badge background
};

// Theme object matching expo theme template
export const Colors = {
  light: {
    text: colors.textPrimary,
    background: colors.background,
    card: colors.surface,
    tint: colors.primary,
    icon: colors.textSecondary,
    tabIconDefault: colors.textMuted,
    tabIconSelected: colors.primary,
  },
  dark: {
    text: '#F3F4F6',
    background: '#111827',
    card: '#1F2937',
    tint: colors.primary,
    icon: '#9CA3AF',
    tabIconDefault: '#6B7280',
    tabIconSelected: colors.primary,
  },
};
