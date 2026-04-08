import { PrismaClient } from "./src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { DATABASE_URL } from "./src/constants/index.js";
import bcrypt from "bcrypt";
const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: DATABASE_URL,
  }),
});
const hotels = [
  {
    name: "The Azure Sanctuary",
    description:
      "Perched on the cliffs of Amalfi, this exclusive retreat offers panoramic Mediterranean views, infinity pools carved into the rock face, and a private beach accessible only by a glass elevator. Each suite features hand-painted ceramic tiles and linen bedding woven by local artisans.",
    location: "Amalfi Coast",
    address: "Via dei Limoni, 42",
    city: "Positano",
    country: "Italy",
    price: 540,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1590490360857-d873c0a5b49a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ],
    amenities: [
      "Infinity Pool",
      "Spa & Wellness",
      "Fine Dining",
      "Private Beach",
      "Concierge",
    ],
  },
  {
    name: "Lumina Ridge",
    description:
      "A minimalist sanctuary built into the volcanic cliffs of Santorini. White-washed walls contrast with deep blue Aegean views. The hotel features cave-style suites, a champagne lounge carved into the caldera, and sunset yoga sessions on the terrace.",
    location: "Oia",
    address: "Caldera Path, 18",
    city: "Santorini",
    country: "Greece",
    price: 420,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1613395877344-13d4c79e4284?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ],
    amenities: [
      "Infinity Pool",
      "Spa & Wellness",
      "Rooftop Bar",
      "Sunset Views",
      "Yoga Deck",
    ],
  },
  {
    name: "The Heritage Grand",
    description:
      "A ryokan-inspired luxury hotel in the heart of Kyoto's Gion district. Traditional tatami rooms meet modern opulence, with private onsen baths, a Michelin-starred kaiseki restaurant, and gardens designed by a 15th-generation landscape master.",
    location: "Gion District",
    address: "Higashi Oji Dori, 76",
    city: "Kyoto",
    country: "Japan",
    price: 680,
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1542051841857-5f90071e7989?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1528360983277-13d9cdc69dc3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ],
    amenities: [
      "Onsen Baths",
      "Fine Dining",
      "Tea Ceremony",
      "Zen Garden",
      "Concierge",
    ],
  },
  {
    name: "Casa del Sol",
    description:
      "A restored 16th-century hacienda in the Yucatán jungle, featuring cenote-inspired pools, Mayan spa rituals, and suites with original colonial frescoes. The restaurant serves pre-Hispanic cuisine reinterpreted by a world-renowned chef.",
    location: "Tulum Beach",
    address: "Carretera Tulum-Boca Paila, Km 7",
    city: "Tulum",
    country: "Mexico",
    price: 380,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ],
    amenities: [
      "Cenote Pool",
      "Spa & Wellness",
      "Beach Access",
      "Restaurant",
      "Yoga",
    ],
  },
  {
    name: "Alpine Glasshouse",
    description:
      "Suspended above the Swiss Alps at 2,000 meters, this architectural marvel features floor-to-ceiling windows, heated outdoor pools, and a Michelin-starred restaurant. Ski-in/ski-out access to pristine slopes.",
    location: "Zermatt",
    address: "Wiestistrasse, 89",
    city: "Zermatt",
    country: "Switzerland",
    price: 850,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1520939817895-060bdaf4de1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518733057094-95b53143d2a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ],
    amenities: [
      "Ski Access",
      "Spa & Wellness",
      "Fine Dining",
      "Heated Pool",
      "Concierge",
    ],
  },
  {
    name: "Desert Mirage Resort",
    description:
      "An eco-luxury oasis in the Dubai desert with Bedouin-inspired tents featuring air conditioning, private plunge pools, and stargazing decks. Camel treks and falconry experiences at sunset.",
    location: "Dubai Desert Conservation Reserve",
    address: "Al Ain Road, Exit 50",
    city: "Dubai",
    country: "UAE",
    price: 720,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1518684079-3c830dcef090?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ],
    amenities: [
      "Private Pool",
      "Spa & Wellness",
      "Desert Safari",
      "Fine Dining",
      "Stargazing",
    ],
  },
];
async function seed() {
  console.log("Starting database seed...");
  try {
    // Clear existing data
    await prisma.booking.deleteMany();
    await prisma.review.deleteMany();
    await prisma.hotel.deleteMany();
    await prisma.user.deleteMany();
    console.log("Cleared existing data");
    // Create test user with known password
    const hashedPassword = await bcrypt.hash("password123", 10);
    const testUser = await prisma.user.create({
      data: {
        name: "Test User",
        email: "test@voyager.com",
        password: hashedPassword,
        image:
          "https://api.dicebear.com/7.x/avataaars/svg?seed=test@voyager.com",
        emailVerified: true,
      },
    });
    console.log(`Created test user: ${testUser.email} (password: password123)`);
    // Create hotels
    for (const hotel of hotels) {
      await prisma.hotel.create({
        data: hotel,
      });
      console.log(`Created hotel: ${hotel.name}`);
    }
    console.log("\nDatabase seed completed successfully!");
    console.log("\nTest Credentials:");
    console.log("Email: test@voyager.com");
    console.log("Password: password123");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}
seed();
