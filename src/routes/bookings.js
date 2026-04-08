import { prisma } from "../lib/prisma.js";
export const createBooking = async (req, res) => {
  try {
    const { hotelId, checkIn, checkOut, guests, specialRequests } = req.body;
    const userId = req.user?.id; // Will be populated by auth middleware
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }
    // Get hotel details for pricing
    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
    });
    if (!hotel) {
      return res.status(404).json({ error: "Hotel not found" });
    }
    // Calculate total price
    const nights = Math.ceil(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const totalPrice = nights * hotel.price * guests;
    const booking = await prisma.booking.create({
      data: {
        userId,
        hotelId,
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        guests: parseInt(guests),
        totalPrice,
        specialRequests,
      },
    });
    res.status(201).json(booking);
  } catch (error) {
    console.error("Error creating booking:", error);
    res.status(500).json({ error: "Failed to create booking" });
  }
};
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            location: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    res.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
};
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const booking = await prisma.booking.findFirst({
      where: {
        id: id,
        userId,
      },
      include: {
        hotel: true,
      },
    });
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    res.status(500).json({ error: "Failed to fetch booking" });
  }
};
export const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { status } = req.body;
    const booking = await prisma.booking.updateMany({
      where: {
        id: id,
        userId,
      },
      data: { status },
    });
    if (booking.count === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json({ message: "Booking updated successfully" });
  } catch (error) {
    console.error("Error updating booking:", error);
    res.status(500).json({ error: "Failed to update booking" });
  }
};
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const result = await prisma.booking.updateMany({
      where: {
        id: id,
        userId,
      },
      data: { status: "CANCELLED" },
    });
    if (result.count === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    console.error("Error cancelling booking:", error);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
};
