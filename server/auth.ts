import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { type Express, type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import type { User } from "@shared/schema";

declare global {
  namespace Express {
    interface User {
      id: string;
      username: string;
      name: string;
      role: string;
      isActive: boolean;
      points: number;
      onboardingComplete: boolean;
      shopName: string | null;
      shopAddress: string | null;
    }
  }
}

function userToSession(user: User): Express.User {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    points: user.points,
    onboardingComplete: user.onboardingComplete,
    shopName: user.shopName,
    shopAddress: user.shopAddress,
  };
}

export function setupAuth(app: Express) {
  const PgStore = connectPgSimple(session);

  app.use(
    session({
      store: new PgStore({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "tire-shop-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false,
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !user.isActive) {
          return done(null, false, { message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
        }
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
          return done(null, false, { message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
        }
        return done(null, userToSession(user));
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: Express.User, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user || !user.isActive) {
        return done(null, false);
      }
      done(null, userToSession(user));
    } catch (err) {
      done(err);
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: Express.User | false, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "فشل تسجيل الدخول" });
      req.logIn(user, (err) => {
        if (err) return next(err);
        return res.json(user);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "غير مسجل الدخول" });
    res.json(req.user);
  });

  app.post("/api/auth/register", async (req, res, next) => {
    try {
      const { name, email, phone, password } = req.body;
      if (!name || !password) return res.status(400).json({ message: "الاسم وكلمة المرور مطلوبة" });
      const username = email || phone || name.replace(/\s+/g, "").toLowerCase();
      const existing = await storage.getUserByUsername(username);
      if (existing) return res.status(400).json({ message: "هذا الحساب موجود بالفعل" });
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        username, passwordHash, name, role: "admin", isActive: true,
        email: email || null, phone: phone || null,
        onboardingComplete: false, shopName: null, shopAddress: null,
      });
      const sessionUser = userToSession(user);
      req.logIn(sessionUser, (err) => {
        if (err) return next(err);
        res.json(sessionUser);
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "حدث خطأ" });
    }
  });

  app.patch("/api/auth/onboarding", (req, res, next) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "يجب تسجيل الدخول" });
    const user = req.user as Express.User;
    const { shopName, shopAddress } = req.body;
    storage.updateUser(user.id, {
      onboardingComplete: true,
      shopName: shopName || null,
      shopAddress: shopAddress || null,
    }).then(updated => {
      const sessionUser = userToSession(updated);
      req.logIn(sessionUser, (err) => {
        if (err) return next(err);
        res.json(sessionUser);
      });
    }).catch(err => res.status(500).json({ message: err.message }));
  });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) return res.status(401).json({ message: "يجب تسجيل الدخول" });
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) return res.status(401).json({ message: "يجب تسجيل الدخول" });
  if ((req.user as Express.User).role !== "admin") return res.status(403).json({ message: "صلاحيات غير كافية" });
  next();
}
