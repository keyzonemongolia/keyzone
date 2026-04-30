import { drizzle } from "drizzle-orm/mysql2";
import { products } from "./drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const sampleProducts = [
  {
    name: "Netflix Premium",
    slug: "netflix-premium",
    shortDescription: "Unlimited streaming of movies and TV shows",
    description: "Netflix Premium subscription gives you access to unlimited movies and TV shows in 4K quality with multiple simultaneous streams.",
    imageUrl: "https://via.placeholder.com/300x300?text=Netflix",
    priceMnt: 1500000,
    featured: 1,
  },
  {
    name: "Spotify Premium",
    slug: "spotify-premium",
    shortDescription: "Ad-free music streaming",
    description: "Spotify Premium removes ads, allows offline listening, and provides better audio quality.",
    imageUrl: "https://via.placeholder.com/300x300?text=Spotify",
    priceMnt: 1200000,
    featured: 1,
  },
  {
    name: "ChatGPT Plus",
    slug: "chatgpt-plus",
    shortDescription: "Advanced AI assistant with priority access",
    description: "ChatGPT Plus gives you priority access to new features and faster response times.",
    imageUrl: "https://via.placeholder.com/300x300?text=ChatGPT",
    priceMnt: 2000000,
    featured: 1,
  },
  {
    name: "Claude Pro",
    slug: "claude-pro",
    shortDescription: "Advanced AI with extended capabilities",
    description: "Claude Pro subscription provides higher usage limits and priority support.",
    imageUrl: "https://via.placeholder.com/300x300?text=Claude",
    priceMnt: 2000000,
    featured: 0,
  },
  {
    name: "Figma Professional",
    slug: "figma-pro",
    shortDescription: "Professional design tool subscription",
    description: "Figma Professional includes unlimited projects, shared libraries, and team collaboration features.",
    imageUrl: "https://via.placeholder.com/300x300?text=Figma",
    priceMnt: 1800000,
    featured: 0,
  },
  {
    name: "Adobe Creative Cloud",
    slug: "adobe-cc",
    shortDescription: "Complete creative suite",
    description: "Access to Photoshop, Illustrator, InDesign, and all other Adobe applications.",
    imageUrl: "https://via.placeholder.com/300x300?text=Adobe",
    priceMnt: 3500000,
    featured: 0,
  },
];

async function seed() {
  try {
    console.log("Seeding products...");
    for (const product of sampleProducts) {
      await db.insert(products).values(product);
      console.log(`✓ Created: ${product.name}`);
    }
    console.log("✓ Seeding complete!");
  } catch (error) {
    console.error("Error seeding:", error);
  }
}

seed();
