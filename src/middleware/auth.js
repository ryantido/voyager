import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
// Middleware to check if user is authenticated
export const requireAuth = async (req, res, next) => {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.session.userId },
      select: { id: true, email: true, name: true, image: true },
    });
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ error: "User not found" });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({ error: "Authentication failed" });
  }
};
// Middleware to set user in request and locals (for views)
export const setUser = async (req, res, next) => {
  try {
    if (req.session?.userId) {
      const user = await prisma.user.findUnique({
        where: { id: req.session.userId },
        select: { id: true, email: true, name: true, image: true },
      });
      if (user) {
        req.user = user;
        res.locals.user = user;
      } else {
        res.locals.user = null;
      }
    } else {
      res.locals.user = null;
    }
    res.locals.currentYear = new Date().getFullYear();
    const authPages = [
      "/login",
      "/register",
      "/signup",
      "/verification",
      "/forgot-password",
    ];
    res.locals.hideHeader =
      authPages.includes(req.path) || req.path.startsWith("/auth");
    next();
  } catch (error) {
    console.error("Set user middleware error:", error);
    res.locals.user = null;
    next();
  }
};
// Hash password
export const hashPassword = async (password) => {
  return bcrypt.hash(password, 10);
};
// Verify password
export const verifyPassword = async (password, hashed) => {
  return bcrypt.compare(password, hashed);
};
