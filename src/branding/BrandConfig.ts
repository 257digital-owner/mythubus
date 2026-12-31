export const BrandConfig = {
  gameName: "MYTHUBUS",
  subtitle: "A COSMIC DARK FANTASY RPG",
  developer: "257digital",
  createdBy: "CREATED BY 257DIGITAL",
  copyright: "© 2026 257digital. All rights reserved.",
  title: "MYTHUBUS | Created by 257digital",
  tagline: "Every mystery has an answer. Every answer has a price.",
  paths: {
    brandBackground: `${import.meta.env.BASE_URL}branding/brand-background.svg`,
    mythubusLogo: `${import.meta.env.BASE_URL}branding/mythubus-logo.svg`,
    developerLogo: `${import.meta.env.BASE_URL}branding/257digital-logo.svg`,
    developerSignature: `${import.meta.env.BASE_URL}branding/developer-signature.svg`
  }
} as const;
