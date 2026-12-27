export const siteConfig = {
  name: "CareSync",
  tagline: "Your Health. Our Priority.",
  description:
    "CareSync connects patients with qualified medical specialists for discovery, booking, and secure online payments.",
  url: process.env.CLIENT_URL,
};

export type SiteConfig = typeof siteConfig;