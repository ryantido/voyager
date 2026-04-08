import express from "express";
import session from "express-session";
import methodOverride from "method-override";
import { PORT, SESSION_SECRET } from "./constants/index.js";
import expressLayouts from "express-ejs-layouts";
import { prisma } from "./lib/prisma.js";
import {
  setUser,
  requireAuth,
  hashPassword,
  verifyPassword,
} from "./middleware/auth.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
// Session middleware
app.use(express.static(path.join(__dirname, "../public")));
app.use(
  session({
    secret: SESSION_SECRET || "your-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  }),
);
// View engine setup
app.set("view engine", "ejs");
app.use(expressLayouts);
app.set("layout", "layout");
app.set("layout extractScripts", true);
// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Method override for PUT/DELETE via POST with _method field
app.use(methodOverride("_method"));
// Set user middleware for views
app.use(setUser);
app.get("/", (_request, response) =>
  response.render("index", { title: "Voyager - Find Your Perfect Stay" }),
);
app.get("/search", async (request, response) => {
  try {
    const { location, maxPrice, rating } = request.query;
    // Build where clause based on filters
    const where = {};
    if (location && typeof location === "string" && location.trim()) {
      where.OR = [
        { name: { contains: location, mode: "insensitive" } },
        { location: { contains: location, mode: "insensitive" } },
        { city: { contains: location, mode: "insensitive" } },
        { country: { contains: location, mode: "insensitive" } },
      ];
    }
    if (maxPrice && typeof maxPrice === "string") {
      where.price = { lte: parseInt(maxPrice) };
    }
    const hotels = await prisma.hotel.findMany({
      where,
      include: {
        reviews: {
          select: {
            rating: true,
          },
        },
      },
      orderBy: {
        rating: "desc",
      },
    });
    // Calculate average ratings and filter by rating if specified
    let hotelsWithAvgRating = hotels.map((hotel) => ({
      ...hotel,
      rating:
        hotel.reviews.length > 0
          ? hotel.reviews.reduce((sum, review) => sum + review.rating, 0) /
            hotel.reviews.length
          : hotel.rating,
      reviewCount: hotel.reviews.length,
    }));
    // Filter by rating if specified
    if (rating) {
      const minRatings = Array.isArray(rating)
        ? rating.map((r) => parseInt(r))
        : [parseInt(rating)];
      const minRating = Math.max(...minRatings);
      hotelsWithAvgRating = hotelsWithAvgRating.filter(
        (hotel) => hotel.rating >= minRating,
      );
    }
    response.render("search", {
      title: "Search Results - Voyager",
      hotels: hotelsWithAvgRating,
      query: request.query,
    });
  } catch (error) {
    console.error("Error fetching hotels:", error);
    response.render("search", {
      title: "Search Results - Voyager",
      hotels: [],
      query: request.query,
    });
  }
});
app.get("/hotel/:id", async (request, response) => {
  try {
    const { id } = request.params;
    const hotel = await prisma.hotel.findUnique({
      where: { id: id },
      include: {
        reviews: {
          include: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });
    if (!hotel) {
      return response.status(404).send("Hotel not found");
    }
    response.render("hotel-details", {
      title: `${hotel.name} - Voyager`,
      hotel,
    });
  } catch (error) {
    console.error("Error fetching hotel:", error);
    response.status(500).send("Server error");
  }
});
app.get("/checkout", async (request, response) => {
  try {
    const hotelId = request.query.hotel;
    let hotel = null;
    if (hotelId) {
      hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: {
          id: true,
          name: true,
          location: true,
          image: true,
          price: true,
          rating: true,
          reviewCount: true,
        },
      });
    }
    response.render("checkout", {
      title: "Checkout - Voyager",
      hotel,
    });
  } catch (error) {
    console.error("Error loading checkout:", error);
    response.render("checkout", {
      title: "Checkout - Voyager",
      hotel: null,
    });
  }
});
// Authentication Routes
app.get("/login", (_request, response) =>
  response.render("login", { title: "Sign In - Voyager" }),
);
app.post("/login", async (request, response) => {
  try {
    const { email, password } = request.body;
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user || !user.password) {
      return response.status(401).json({ error: "Invalid credentials" });
    }
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return response.status(401).json({ error: "Invalid credentials" });
    }
    request.session.userId = user.id;
    response.redirect("/");
  } catch (error) {
    console.error("Login error:", error);
    response.status(500).json({ error: "Login failed" });
  }
});
app.get("/signup", (_request, response) =>
  response.render("signup", { title: "Sign Up - Voyager" }),
);
app.post("/signup", async (request, response) => {
  try {
    const { name, email, password } = request.body;
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return response.render("signup", {
        title: "Sign Up - Voyager",
        error: "Email already registered",
      });
    }
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      },
    });
    request.session.userId = user.id;
    response.redirect("/");
  } catch (error) {
    console.error("Signup error:", error);
    response.render("signup", {
      title: "Sign Up - Voyager",
      error: "Signup failed",
    });
  }
});
app.post("/logout", (request, response) => {
  request.session.destroy(() => {
    response.redirect("/");
  });
});
app.get("/forgot-password", (_request, response) =>
  response.render("forgot-password", { title: "Forgot Password - Voyager" }),
);
app.get("/verification", (_request, response) =>
  response.render("verification", { title: "Verify Email - Voyager" }),
);
// User Account
app.get("/profile", async (request, response) => {
  try {
    const userId = request.user?.id;
    if (!userId) {
      return response.redirect("/login");
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        bookings: {
          include: {
            hotel: {
              select: {
                id: true,
                name: true,
                location: true,
                image: true,
                price: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        reviews: {
          include: {
            hotel: {
              select: {
                id: true,
                name: true,
                location: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
    if (!user) {
      return response.status(404).send("User not found");
    }
    response.render("profile", { title: "My Profile - Voyager", user });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    response.status(500).send("Server error");
  }
});
app.post("/profile", requireAuth, async (request, response) => {
  try {
    const userId = request.user?.id;
    const { name, email } = request.body;
    if (!userId) {
      return response.redirect("/login");
    }
    await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        email,
        updatedAt: new Date(),
      },
    });
    response.redirect("/profile");
  } catch (error) {
    console.error("Error updating profile:", error);
    response.redirect("/profile");
  }
});
app.get("/bookings", requireAuth, async (request, response) => {
  const userId = request.session.userId;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      bookings: {
        include: {
          hotel: {
            select: {
              id: true,
              name: true,
              location: true,
              image: true,
              price: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  response.render("bookings", { title: "My Bookings - Voyager", user });
});
app.get("/favorites", requireAuth, async (request, response) => {
  try {
    const userId = request.session.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            location: true,
            city: true,
            country: true,
            price: true,
            rating: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    response.render("favorites", {
      title: "My Favorites - Voyager",
      user,
      favorites,
    });
  } catch (error) {
    console.error("Error fetching favorites:", error);
    response.render("favorites", {
      title: "My Favorites - Voyager",
      user: null,
      favorites: [],
    });
  }
});
app.get("/settings", requireAuth, async (request, response) => {
  const userId = request.session.userId;
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  response.render("settings", { title: "Settings - Voyager", user });
});
// API Routes
import {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
} from "./routes/hotels.js";
import {
  createBooking,
  getUserBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
} from "./routes/bookings.js";
import {
  getUserProfile,
  updateUserProfile,
  getUserReviews,
  createReview,
} from "./routes/users.js";
// Hotels API
app.get("/api/hotels", getHotels);
app.get("/api/hotels/:id", getHotelById);
app.post("/api/hotels", createHotel);
app.put("/api/hotels/:id", updateHotel);
app.delete("/api/hotels/:id", deleteHotel);
// Bookings API - Protected
app.post("/api/bookings", requireAuth, createBooking);
app.get("/api/bookings", requireAuth, getUserBookings);
app.get("/api/bookings/:id", requireAuth, getBookingById);
app.put("/api/bookings/:id", requireAuth, updateBooking);
app.put("/api/bookings/:id/cancel", requireAuth, cancelBooking);
// Users API - Protected
app.get("/api/users/profile", requireAuth, getUserProfile);
app.put("/api/users/profile", requireAuth, updateUserProfile);
app.get("/api/users/reviews", requireAuth, getUserReviews);
app.post("/api/users/reviews", requireAuth, createReview);
// Password change endpoint
app.post("/api/users/password", requireAuth, async (request, response) => {
  try {
    const userId = request.user?.id;
    const { currentPassword, newPassword } = request.body;
    if (!userId) {
      return response.status(401).json({ error: "Authentication required" });
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user || !user.password) {
      return response.status(404).json({ error: "User not found" });
    }
    const isValid = await verifyPassword(currentPassword, user.password);
    if (!isValid) {
      return response
        .status(401)
        .json({ error: "Current password is incorrect" });
    }
    const hashedPassword = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
    response.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    response.status(500).json({ error: "Failed to change password" });
  }
});
// Delete account endpoint
app.delete("/api/users/delete", requireAuth, async (request, response) => {
  try {
    const userId = request.user?.id;
    if (!userId) {
      return response.status(401).json({ error: "Authentication required" });
    }
    // Delete user's bookings first (foreign key constraint)
    await prisma.booking.deleteMany({
      where: { userId },
    });
    // Delete user's reviews
    await prisma.review.deleteMany({
      where: { userId },
    });
    // Delete user's favorites
    await prisma.favorite.deleteMany({
      where: { userId },
    });
    // Delete the user
    await prisma.user.delete({
      where: { id: userId },
    });
    // Destroy session
    request.session.destroy(() => {
      response.json({ success: true, message: "Account deleted successfully" });
    });
  } catch (error) {
    console.error("Error deleting account:", error);
    response.status(500).json({ error: "Failed to delete account" });
  }
});
// Favorites API - Protected
app.get("/api/favorites", requireAuth, async (request, response) => {
  try {
    const userId = request.user?.id;
    if (!userId) {
      return response.status(401).json({ error: "Authentication required" });
    }
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            location: true,
            city: true,
            country: true,
            price: true,
            rating: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    response.json(favorites);
  } catch (error) {
    console.error("Error fetching favorites:", error);
    response.status(500).json({ error: "Failed to fetch favorites" });
  }
});
app.post("/api/favorites", requireAuth, async (request, response) => {
  try {
    const userId = request.user?.id;
    const { hotelId } = request.body;
    if (!userId) {
      return response.status(401).json({ error: "Authentication required" });
    }
    if (!hotelId) {
      return response.status(400).json({ error: "Hotel ID is required" });
    }
    // Check if favorite already exists
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });
    if (existing) {
      return response.status(400).json({ error: "Hotel already in favorites" });
    }
    const favorite = await prisma.favorite.create({
      data: {
        userId,
        hotelId,
      },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            location: true,
            price: true,
            rating: true,
            image: true,
          },
        },
      },
    });
    response.status(201).json(favorite);
  } catch (error) {
    console.error("Error adding favorite:", error);
    response.status(500).json({ error: "Failed to add favorite" });
  }
});
app.delete(
  "/api/favorites/:hotelId",
  requireAuth,
  async (request, response) => {
    try {
      const userId = request.user?.id;
      const { hotelId } = request.params;
      if (!userId) {
        return response.status(401).json({ error: "Authentication required" });
      }
      await prisma.favorite.deleteMany({
        where: {
          userId,
          hotelId,
        },
      });
      response.json({ success: true, message: "Removed from favorites" });
    } catch (error) {
      console.error("Error removing favorite:", error);
      response.status(500).json({ error: "Failed to remove favorite" });
    }
  },
);
app.get("/register", (_request, response) =>
  response.render("signup", { title: "Sign Up - Voyager" }),
);
app.listen(PORT, () =>
  console.log(`App is running on http://localhost:${PORT}`),
);
