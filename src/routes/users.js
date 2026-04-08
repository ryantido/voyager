import { prisma } from "../lib/prisma.js";
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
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
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
};
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { name, email, bio } = req.body;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        email,
        updatedAt: new Date(),
      },
    });
    res.json(user);
  } catch (error) {
    console.error("Error updating user profile:", error);
    res.status(500).json({ error: "Failed to update user profile" });
  }
};
export const getUserReviews = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const reviews = await prisma.review.findMany({
      where: { userId },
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
    });
    res.json(reviews);
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    res.status(500).json({ error: "Failed to fetch user reviews" });
  }
};
export const createReview = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { hotelId, rating, comment } = req.body;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const review = await prisma.review.create({
      data: {
        userId,
        hotelId,
        rating: parseFloat(rating),
        comment,
      },
    });
    // Update hotel rating
    const hotelReviews = await prisma.review.findMany({
      where: { hotelId },
    });
    const avgRating =
      hotelReviews.reduce((sum, review) => sum + review.rating, 0) /
      hotelReviews.length;
    await prisma.hotel.update({
      where: { id: hotelId },
      data: {
        rating: avgRating,
        reviewCount: hotelReviews.length,
      },
    });
    res.status(201).json(review);
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ error: "Failed to create review" });
  }
};
