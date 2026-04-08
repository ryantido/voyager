import { prisma } from "../lib/prisma.js";
export const getHotels = async (req, res) => {
  try {
    const { city, checkIn, checkOut, guests, minPrice, maxPrice, rating } =
      req.query;
    const where = {};
    if (city) {
      where.city = {
        contains: city,
        mode: "insensitive",
      };
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (rating) {
      where.rating = {
        gte: parseFloat(rating),
      };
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
    const hotelsWithAvgRating = hotels.map((hotel) => ({
      ...hotel,
      rating:
        hotel.reviews.length > 0
          ? hotel.reviews.reduce((sum, review) => sum + review.rating, 0) /
            hotel.reviews.length
          : hotel.rating,
      reviewCount: hotel.reviews.length,
    }));
    res.json(hotelsWithAvgRating);
  } catch (error) {
    console.error("Error fetching hotels:", error);
    res.status(500).json({ error: "Failed to fetch hotels" });
  }
};
export const getHotelById = async (req, res) => {
  try {
    const { id } = req.params;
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
      return res.status(404).json({ error: "Hotel not found" });
    }
    res.json(hotel);
  } catch (error) {
    console.error("Error fetching hotel:", error);
    res.status(500).json({ error: "Failed to fetch hotel" });
  }
};
export const createHotel = async (req, res) => {
  try {
    const {
      name,
      description,
      location,
      address,
      city,
      country,
      price,
      image,
      images,
      amenities,
    } = req.body;
    const hotel = await prisma.hotel.create({
      data: {
        name,
        description,
        location,
        address,
        city,
        country,
        price: parseFloat(price),
        rating: 0,
        image,
        images,
        amenities,
      },
    });
    res.status(201).json(hotel);
  } catch (error) {
    console.error("Error creating hotel:", error);
    res.status(500).json({ error: "Failed to create hotel" });
  }
};
export const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const hotel = await prisma.hotel.update({
      where: { id: id },
      data: updateData,
    });
    res.json(hotel);
  } catch (error) {
    console.error("Error updating hotel:", error);
    res.status(500).json({ error: "Failed to update hotel" });
  }
};
export const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.hotel.delete({
      where: { id: id },
    });
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting hotel:", error);
    res.status(500).json({ error: "Failed to delete hotel" });
  }
};
