import { drizzle } from "drizzle-orm/mysql2";
import { products } from "./drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

const sampleProducts = [
  // AI Tools
  {
    name: "ChatGPT Plus - 1 сар",
    slug: "chatgpt-plus-1month",
    shortDescription: "OpenAI-ын хамгийн сүүлийн AI туслах",
    description: "ChatGPT Plus нь өөрийн аккаунт дээр идэвхжүүлэгдэнэ. Хурдан, найдвартай үйлчилгээ. 100% баталгаатай.",
    imageUrl: "https://via.placeholder.com/400x300?text=ChatGPT+Plus",
    priceMnt: 29900,
    category: "AI Tools",
    status: "active" as const,
    featured: 1,
    sortOrder: 1,
  },
  {
    name: "Claude Pro - 1 сар",
    slug: "claude-pro-1month",
    shortDescription: "Anthropic-ын дэвшилтэт AI",
    description: "Claude Pro эрх. Өөрийн аккаунт дээр идэвхжүүлнэ. Хурдан идэвхжүүлэлт.",
    imageUrl: "https://via.placeholder.com/400x300?text=Claude+Pro",
    priceMnt: 25000,
    category: "AI Tools",
    status: "active" as const,
    featured: 1,
    sortOrder: 2,
  },
  {
    name: "Google Gemini Pro",
    slug: "gemini-pro",
    shortDescription: "Google-ын хүчирхэг AI",
    description: "Gemini Pro эрх. Найдвартай үйлчилгээ.",
    imageUrl: "https://via.placeholder.com/400x300?text=Gemini+Pro",
    priceMnt: 19900,
    category: "AI Tools",
    status: "active" as const,
    featured: 0,
    sortOrder: 3,
  },
  {
    name: "Grok AI",
    slug: "grok-ai",
    shortDescription: "xAI-ын сонирхолтой AI",
    description: "Grok AI эрх. Идэвхжүүлэлт хурдан.",
    imageUrl: "https://via.placeholder.com/400x300?text=Grok+AI",
    priceMnt: 15000,
    category: "AI Tools",
    status: "coming_soon" as const,
    featured: 0,
    sortOrder: 4,
  },

  // Design Tools
  {
    name: "Canva Pro - 1 сар",
    slug: "canva-pro-1month",
    shortDescription: "Дизайн хийхэд хэрэгтэй бүх зүйл",
    description: "Canva Pro. Сүүлийн загвар, шрифт, элемент. Өөрийн аккаунт дээр идэвхжүүлнэ.",
    imageUrl: "https://via.placeholder.com/400x300?text=Canva+Pro",
    priceMnt: 22000,
    category: "Design Tools",
    status: "active" as const,
    featured: 1,
    sortOrder: 5,
  },
  {
    name: "Figma Professional",
    slug: "figma-professional",
    shortDescription: "Дизайнер, UI/UX-ийн төлөө",
    description: "Figma Professional. Хамтын ажил, прототип. Хурдан идэвхжүүлэлт.",
    imageUrl: "https://via.placeholder.com/400x300?text=Figma+Pro",
    priceMnt: 28000,
    category: "Design Tools",
    status: "active" as const,
    featured: 0,
    sortOrder: 6,
  },
  {
    name: "CapCut Pro",
    slug: "capcut-pro",
    shortDescription: "Видео засварлалтын хүчирхэг хэрэгсэл",
    description: "CapCut Pro. Видео засварлалт хялбар болно.",
    imageUrl: "https://via.placeholder.com/400x300?text=CapCut+Pro",
    priceMnt: 18000,
    category: "Design Tools",
    status: "active" as const,
    featured: 0,
    sortOrder: 7,
  },
  {
    name: "Adobe Creative Cloud",
    slug: "adobe-creative-cloud",
    shortDescription: "Photoshop, Illustrator, InDesign",
    description: "Adobe Creative Cloud. Бүх дизайн хэрэгсэл. Өөрийн аккаунт дээр идэвхжүүлнэ.",
    imageUrl: "https://via.placeholder.com/400x300?text=Adobe+CC",
    priceMnt: 45000,
    category: "Design Tools",
    status: "active" as const,
    featured: 0,
    sortOrder: 8,
  },
  {
    name: "Freepik Premium",
    slug: "freepik-premium",
    shortDescription: "Сайн зургийн нөөц",
    description: "Freepik Premium. Сайтаас сайн зургууд татаж авах.",
    imageUrl: "https://via.placeholder.com/400x300?text=Freepik",
    priceMnt: 16000,
    category: "Design Tools",
    status: "active" as const,
    featured: 0,
    sortOrder: 9,
  },
  {
    name: "Envato Elements",
    slug: "envato-elements",
    shortDescription: "Видео, дизайн, фото, музик",
    description: "Envato Elements. Бүх төрлийн творчлолын нөөц.",
    imageUrl: "https://via.placeholder.com/400x300?text=Envato",
    priceMnt: 35000,
    category: "Design Tools",
    status: "inactive" as const,
    featured: 0,
    sortOrder: 10,
  },

  // Streaming
  {
    name: "Netflix Premium - 1 сар",
    slug: "netflix-premium-1month",
    shortDescription: "Кино, сериал, документал",
    description: "Netflix Premium. 4K чанартай үзэх. Өөрийн аккаунт дээр идэвхжүүлнэ.",
    imageUrl: "https://via.placeholder.com/400x300?text=Netflix",
    priceMnt: 32000,
    category: "Streaming",
    status: "active" as const,
    featured: 1,
    sortOrder: 11,
  },
  {
    name: "Spotify Premium - 1 сар",
    slug: "spotify-premium-1month",
    shortDescription: "Сүүлийн дуу, подкаст",
    description: "Spotify Premium. Сонсоход сайн. Өөрийн аккаунт дээр идэвхжүүлнэ.",
    imageUrl: "https://via.placeholder.com/400x300?text=Spotify",
    priceMnt: 24000,
    category: "Streaming",
    status: "active" as const,
    featured: 0,
    sortOrder: 12,
  },
  {
    name: "Apple Music - 1 сар",
    slug: "apple-music-1month",
    shortDescription: "Apple-ын музик сервис",
    description: "Apple Music. Өөрийн аккаунт дээр идэвхжүүлнэ.",
    imageUrl: "https://via.placeholder.com/400x300?text=Apple+Music",
    priceMnt: 22000,
    category: "Streaming",
    status: "active" as const,
    featured: 0,
    sortOrder: 13,
  },

  // Office
  {
    name: "Microsoft Office 365",
    slug: "microsoft-office-365",
    shortDescription: "Word, Excel, PowerPoint",
    description: "Microsoft Office 365. Ажилд хэрэгтэй бүх хэрэгсэл.",
    imageUrl: "https://via.placeholder.com/400x300?text=Office+365",
    priceMnt: 38000,
    category: "Office",
    status: "active" as const,
    featured: 0,
    sortOrder: 14,
  },

  // Learning
  {
    name: "Duolingo Plus",
    slug: "duolingo-plus",
    shortDescription: "Хэл сурахад туслах",
    description: "Duolingo Plus. Хэл сурах хялбал болно. Өөрийн аккаунт дээр идэвхжүүлнэ.",
    imageUrl: "https://via.placeholder.com/400x300?text=Duolingo",
    priceMnt: 14000,
    category: "Learning",
    status: "active" as const,
    featured: 0,
    sortOrder: 15,
  },
];

async function seed() {
  try {
    console.log("🌱 KeyZone бүтээгдэхүүнүүд оруулж байна...");
    for (const product of sampleProducts) {
      await db.insert(products).values(product);
      console.log(`✓ ${product.name}`);
    }
    console.log("✓ Бүтээгдэхүүнүүд амжилттай оруулагдлаа!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Алдаа:", error);
    process.exit(1);
  }
}

seed();
