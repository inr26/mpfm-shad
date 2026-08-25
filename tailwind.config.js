/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sabbir: [ 'LiSabbirAshalota', 'sans-serif'],
        bangla: [ 'CustomBangla' ,'sans-serif']
      },

      colors: {
        parentHover: "var(--motherText)",
        childHover: "var(--childText)",

        warningText: "var(--warningText)",

        cartBtn: "var(--cartBtn)",
        cartHoverBtn: "var(--cartHoverBtn)",

        okBtn: "var(--okBtn)",
        okHoverBtn: "var(--okHoverBtn)",

        cancelBtn: "var(--cancelBtn)",
        cancelHoverBtn: "var(--cancelHoverBtn)",

        openPopBtn: "var(--openPopBtn)",
        OpenPopHoverBtn: "var(--openPopHoverBtn)",
        
        icnAddBtn: "var(--icnAddBtn)",
        icnAddHoverBtn: "var(--icnAddHoverBtn)",

        icnRemoveBtn: "var(--icnRemoveBtn)",
        icnRemoveHoverBtn: "var(--icnRemoveHoverBtn)",

        icnSyncBtn: "var(--icnSyncBtn)",
        icnSyncHoverBtn: "var(--icnSyncHoverBtn)",

        icnEditBtn: "var(--icnEditBtn)",
        icnEditHoverBtn: "var(--icnEditHoverBtn)",

        icnUpdateBtn: "var(--icnUpdateBtn)",
        icnUpdateHoverBtn: "var(--icnUpdateHoverBtn)",

        borderHover: "var(--borderHover)",

        searchBtn: "var(--searchBtn)",
        searchHoverBtn: "var(--searchHoverBtn)", 


        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
}