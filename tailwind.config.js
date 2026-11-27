/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./src/features/**/*.{js,jsx,ts,tsx}",
    "./src/hooks/**/*.{js,jsx,ts,tsx}",
    "./src/theme/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#123D32",
          light: "#1C5545",
          dark: "#092A22",
        },
        secondary: {
          DEFAULT: "#19A66A",
          light: "#45C58C",
          dark: "#11794C",
        },
        tertiary: {
          DEFAULT: "#522B24",
          light: "#704137",
          dark: "#351A16",
        },
        background: {
          DEFAULT: "#F7F8F6",
          surface: "#FFFFFF",
          subtle: "#E7E9E7",
          accent: "#DCE9E0",
        },
        app: {
          background: "#F7F8F6",
          surface: "#FFFFFF",
        },
        text: {
          primary: "#17221E",
          secondary: "#78827D",
          inverse: "#FFFFFF",
        },
        border: "#DDE2DE",
        status: {
          success: "#198754",
          error: "#DC3545",
          warning: "#E5A000",
        },
      },
      fontFamily: {
        "inter-regular": ["Inter_400Regular"],
        "inter-medium": ["Inter_500Medium"],
        "inter-semibold": ["Inter_600SemiBold"],

        "jakarta-medium": ["PlusJakartaSans_500Medium"],
        "jakarta-semibold": ["PlusJakartaSans_600SemiBold"],
        "jakarta-bold": ["PlusJakartaSans_700Bold"],
      },
    },
  },
  plugins: [],
};
