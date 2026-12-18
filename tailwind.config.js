const { emerald } = require("tailwindcss/colors");

// Keep the default hex palette as the fallback. RGB channels support Tailwind opacity modifiers.
function staffColor(token, hex) {
  const channels = hex.slice(1).match(/../g).map(value => parseInt(value, 16)).join(' ');
  return `rgb(var(--staff-${token}, ${channels}) / <alpha-value>)`;
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Non-status accents on the floor and in the staff navigation.
        trim: Object.fromEntries(
          [50, 100, 200, 300, 400, 500, 800, 900].map(shade =>
            [shade, staffColor(`trim-${shade}`, emerald[shade])]
          )
        ),
        brand: {
          primary: staffColor("primary", "#133622"),
          accent: staffColor("accent", "#B2F12E"),
          surface: staffColor("surface", "#F2FCE2"),
          hover: staffColor("hover", "#1B4A2F"),
          subtle: staffColor("canvas", "#F7F8F7"),
        },
        clinic: {
          forest: staffColor("primary", "#133622"),
          forestHover: staffColor("hover", "#1B4A2F"),
          forestCard: staffColor("card", "#1D4A31"),
          lime: staffColor("accent", "#B2F12E"),
          limeHover: staffColor("accent-hover", "#C5F952"),
          wash: staffColor("wash", "#EFFCD4"),
          ink: staffColor("ink", "#0F291A"),
          muted: staffColor("muted", "#526058"),
          canvas: staffColor("canvas", "#F7F8F7"),
          emerald: staffColor("secondary", "#16794B"),
        },
        forest: {
          // Imperial Forest
          primary: "#005A3E",    // Deep Ethiopian Forest Green
          accent: "#008F7E",     // Luminous Teal
          surface: "#E8F5F1",    // Soft Forest tint
          bg: "#F4F3ED",         // Warm Alabaster
        },
        sage: {
          // Modern Sage & Sand
          primary: "#5A7D6C",
          accent: "#94B4A4",
          sand: "#EADEC9",
          gold: "#C1A470",
        },
        obsidian: {
          // Obsidian Mint
          slate: "#2B303A",
          mint: "#4FFFB0",
          platinum: "#EAECEF",
        },
        slate: {
          950: staffColor("950", "#0F291A"),
          900: staffColor("ink", "#0F291A"),
          800: staffColor("800", "#193927"),
          700: staffColor("700", "#344A3D"),
          600: staffColor("600", "#47584F"),
          500: staffColor("500", "#526058"),
          400: "#94A3B8",
          300: "#CBD5E1",
          200: "#E2E8F0",
          100: staffColor("100", "#EFF3F0"),
          50: staffColor("canvas", "#F7F8F7"),
        },
        status: {
          confirmed: "#059669",
          confirmedBg: "#ECFDF5",
          inProgress: staffColor("primary", "#133622"),
          inProgressBg: staffColor("wash", "#F0F9F4"),
          pending: "#D97706",
          pendingBg: "#FFFBEB",
          cancelled: "#DC2626",
          cancelledBg: "#FEF2F2",
          completed: "#0D9488",
          completedBg: "#F0FDFA",
        }
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        amharic: ["'Noto Sans Ethiopic'", "Nyala", "'Abyssinica SIL'", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      keyframes: {
        springPop: {
          '0%': { transform: 'scale(0.97)', opacity: '0' },
          '60%': { transform: 'scale(1.01)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        'spring-pop': 'springPop 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 6px 16px -4px rgba(0, 0, 0, 0.04)",
        dropdown: "0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)",
        float: "0 20px 35px -10px rgba(19, 54, 34, 0.16)",
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      }
    },
  },
  plugins: [],
}
