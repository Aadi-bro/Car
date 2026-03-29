import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Pool } from "pg";

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATABASE_URL = process.env.DATABASE_URL;
const JWT_SECRET = process.env.JWT_SECRET;
const PREDEFINED_ADMIN_EMAIL = "admin@classiccar.com";
const PREDEFINED_ADMIN_PASSWORD = "Admin@123";
const PG_SSL = process.env.PG_SSL === "true";
const PG_SSL_REJECT_UNAUTHORIZED =
  process.env.PG_SSL_REJECT_UNAUTHORIZED !== "false";

if (!DATABASE_URL) {
  throw new Error("Missing DATABASE_URL in environment.");
}

if (!JWT_SECRET) {
  throw new Error("Missing JWT_SECRET in environment.");
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: PG_SSL
    ? {
        rejectUnauthorized: PG_SSL_REJECT_UNAUTHORIZED,
      }
    : undefined,
});

const app = express();

app.use(
  cors({
    origin: [
      process.env.APP_URL || "http://localhost:5173",
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:4173",
      "http://127.0.0.1:4173",
    ],
    credentials: true,
  }),
);
app.use(express.json());

interface JwtClaims {
  sub: string;
  role: "user" | "admin";
  email?: string;
}

interface AuthedRequest extends Request {
  auth?: JwtClaims;
}

const seedCars = [
  {
    id: "car-1",
    name: "Manta Ray Beach Buggy",
    brand: "Volkswagen",
    year: 1970,
    image: "/assets/Brands/b-Volkswagen.png",
    description:
      "A classic beach buggy with custom bodywork and a restored air-cooled engine.",
    price: "525000",
    location: "Market Drayton, UK",
    engine: "1300cc Air-cooled Flat-4",
    mileage: "4378 miles",
    transmission: "4-Speed Manual",
    bids: 16,
    time_left: "5h 10m",
    is_spotlight: false,
    country_code: "GB",
    body_style: "Roadster",
    condition: "Excellent",
  },
  {
    id: "car-2",
    name: "Delta GT ie 1600",
    brand: "Lancia",
    year: 1989,
    image: "/assets/Brands/b-Lancia.webp",
    description:
      "An iconic Italian hatchback with original trim and period-correct mechanicals.",
    price: "234000",
    location: "Turin, Italy",
    engine: "1585cc Twin-Cam",
    mileage: "213124 km",
    transmission: "5-Speed Manual",
    bids: 4,
    time_left: "1d 3h",
    is_spotlight: false,
    country_code: "IT",
    body_style: "Hatchback",
    condition: "Restored",
  },
  {
    id: "car-3",
    name: "Mustang V8 Coupe",
    brand: "Ford",
    year: 1965,
    image: "/assets/Brands/b-ford.avif",
    description:
      "A desirable V8 Mustang in strong mechanical condition and collector-grade presentation.",
    price: "3780000",
    location: "London, UK",
    engine: "4.7L 289ci V8",
    mileage: "47020 miles",
    transmission: "3-Speed Automatic",
    bids: 0,
    time_left: "7d 12h",
    is_spotlight: true,
    country_code: "GB",
    body_style: "Coupe",
    condition: "Pristine",
  },
  {
    id: "car-4",
    name: "911 Carrera RS",
    brand: "Porsche",
    year: 1973,
    image: "/assets/Brands/b-porche.avif",
    description:
      "A legendary 911 variant known for lightweight engineering and motorsport heritage.",
    price: "22050000",
    location: "Stuttgart, Germany",
    engine: "2.7L Flat-6",
    mileage: "52000 km",
    transmission: "5-Speed Manual",
    bids: 12,
    time_left: "2d 5h",
    is_spotlight: true,
    country_code: "DE",
    body_style: "Coupe",
    condition: "Pristine",
  },
];

const dealerInfo = {
  name: "Vintage Gallery",
  city: "Mumbai",
  country: "India",
  phone: "+1 (555) VINTAGE",
  email: "vintage@gallery.com",
};

const seedDealers = [
  {
    name: "Aarav Mehta",
    phone: "+91 98190 11223",
    city: "Mumbai",
    state: "Maharashtra",
  },
  {
    name: "Priya Sharma",
    phone: "+91 98730 44556",
    city: "Delhi",
    state: "Delhi",
  },
  {
    name: "Rohan Verma",
    phone: "+91 97945 77889",
    city: "Lucknow",
    state: "Uttar Pradesh",
  },
  {
    name: "Neha Kulkarni",
    phone: "+91 93218 33445",
    city: "Thane",
    state: "Maharashtra",
  },
  {
    name: "Karan Iyer",
    phone: "+91 98450 55667",
    city: "Bengaluru",
    state: "Karnataka",
  },
  {
    name: "Sanya Gupta",
    phone: "+91 99100 66778",
    city: "Noida",
    state: "Uttar Pradesh",
  },
];

function toIso(value: string | Date): string {
  return new Date(value).toISOString();
}

function mapCarRow(row: any) {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    year: row.year,
    image: row.image,
    description: row.description,
    price: row.price,
    location: row.location,
    engine: row.engine,
    mileage: row.mileage,
    transmission: row.transmission,
    bids: row.bids,
    timeLeft: row.time_left,
    isSpotlight: row.is_spotlight,
    countryCode: row.country_code,
    bodyStyle: row.body_style,
    condition: row.condition,
  };
}

function mapDealerRow(row: any) {
  return {
    id: String(row.id),
    name: row.name,
    phone: row.phone,
    city: row.city,
    state: row.state,
  };
}

function signUserToken(userId: string, email: string): string {
  return jwt.sign({ role: "user", email } as JwtClaims, JWT_SECRET as string, {
    subject: userId,
    expiresIn: "7d",
  });
}

function signAdminToken(email: string): string {
  return jwt.sign({ role: "admin", email } as JwtClaims, JWT_SECRET as string, {
    subject: "admin",
    expiresIn: "12h",
  });
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.header("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET as string) as jwt.JwtPayload;
    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    req.auth = {
      sub: decoded.sub || "",
      role: "admin",
      email: typeof decoded.email === "string" ? decoded.email : undefined,
    };

    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cars (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      year INTEGER NOT NULL,
      image TEXT NOT NULL,
      description TEXT NOT NULL,
      price TEXT,
      location TEXT,
      engine TEXT,
      mileage TEXT,
      transmission TEXT,
      bids INTEGER NOT NULL DEFAULT 0,
      time_left TEXT,
      is_spotlight BOOLEAN NOT NULL DEFAULT FALSE,
      country_code TEXT,
      body_style TEXT,
      condition TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id BIGSERIAL PRIMARY KEY,
      car_id TEXT,
      car_name TEXT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      city TEXT,
      message TEXT,
      type TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS dealers (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE inquiries
    ADD COLUMN IF NOT EXISTS assigned_dealer_id BIGINT REFERENCES dealers(id);
  `);

  await pool.query(`
    ALTER TABLE inquiries
    ADD COLUMN IF NOT EXISTS dealer_details_sent BOOLEAN NOT NULL DEFAULT FALSE;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contacts (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const carsCount = await pool.query("SELECT COUNT(*)::int AS count FROM cars;");
  if ((carsCount.rows[0]?.count || 0) === 0) {
    for (const car of seedCars) {
      await pool.query(
        `
          INSERT INTO cars (
            id, name, brand, year, image, description, price, location, engine,
            mileage, transmission, bids, time_left, is_spotlight, country_code,
            body_style, condition
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9,
            $10, $11, $12, $13, $14, $15,
            $16, $17
          )
          ON CONFLICT (id) DO NOTHING;
        `,
        [
          car.id,
          car.name,
          car.brand,
          car.year,
          car.image,
          car.description,
          car.price,
          car.location,
          car.engine,
          car.mileage,
          car.transmission,
          car.bids,
          car.time_left,
          car.is_spotlight,
          car.country_code,
          car.body_style,
          car.condition,
        ],
      );
    }
  }

  const dealersCount = await pool.query("SELECT COUNT(*)::int AS count FROM dealers;");
  if ((dealersCount.rows[0]?.count || 0) === 0) {
    for (const dealer of seedDealers) {
      await pool.query(
        `
          INSERT INTO dealers (name, phone, city, state)
          VALUES ($1, $2, $3, $4);
        `,
        [dealer.name, dealer.phone, dealer.city, dealer.state],
      );
    }
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/cars", async (_req, res) => {
  const result = await pool.query(
    "SELECT * FROM cars ORDER BY is_spotlight DESC, year DESC, created_at DESC;",
  );
  res.json(result.rows.map(mapCarRow));
});

app.get("/api/cars/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM cars WHERE id = $1 LIMIT 1;", [
    req.params.id,
  ]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Car not found" });
  }

  return res.json(mapCarRow(result.rows[0]));
});

app.get("/api/dealer", (_req, res) => {
  res.json(dealerInfo);
});

app.get("/api/dealers", async (_req, res) => {
  const dealers = await pool.query(
    "SELECT id, name, phone, city, state FROM dealers WHERE is_active = TRUE ORDER BY city ASC, name ASC;",
  );

  res.json(dealers.rows.map(mapDealerRow));
});

app.post("/api/auth/register", async (req, res) => {
  const fullName = String(req.body?.fullName || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!fullName || !email || password.length < 6) {
    return res.status(400).json({ error: "Invalid registration payload" });
  }

  const existing = await pool.query("SELECT id FROM users WHERE email = $1 LIMIT 1;", [
    email,
  ]);
  if (existing.rows.length > 0) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const inserted = await pool.query(
    `
      INSERT INTO users (full_name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id::text, full_name, email, created_at;
    `,
    [fullName, email, passwordHash],
  );

  const user = inserted.rows[0];
  const token = signUserToken(user.id, user.email);

  return res.status(201).json({
    token,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      createdAt: toIso(user.created_at),
    },
  });
});

app.post("/api/auth/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const result = await pool.query(
    "SELECT id::text, full_name, email, password_hash, created_at FROM users WHERE email = $1 LIMIT 1;",
    [email],
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const user = result.rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = signUserToken(user.id, user.email);

  return res.json({
    token,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      createdAt: toIso(user.created_at),
    },
  });
});

app.post("/api/inquiries", async (req, res) => {
  const payload = req.body || {};
  const fullName = String(payload.fullName || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();

  if (!fullName || !email) {
    return res.status(400).json({ error: "fullName and email are required" });
  }

  const inserted = await pool.query(
    `
      INSERT INTO inquiries (
        car_id, car_name, full_name, email, phone, city, message, type
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id::text, status, created_at;
    `,
    [
      payload.carId || null,
      payload.carName || null,
      fullName,
      email,
      payload.phone || null,
      payload.city || null,
      payload.message || null,
      payload.type || "General",
    ],
  );

  return res.status(201).json({
    id: inserted.rows[0].id,
    status: inserted.rows[0].status,
    createdAt: toIso(inserted.rows[0].created_at),
  });
});

app.post("/api/contacts", async (req, res) => {
  const payload = req.body || {};
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();

  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }

  const inserted = await pool.query(
    `
      INSERT INTO contacts (name, email, subject, message)
      VALUES ($1, $2, $3, $4)
      RETURNING id::text, status, created_at;
    `,
    [name, email, payload.subject || null, payload.message || null],
  );

  return res.status(201).json({
    id: inserted.rows[0].id,
    status: inserted.rows[0].status,
    createdAt: toIso(inserted.rows[0].created_at),
  });
});

app.post("/api/admin/login", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (
    email !== PREDEFINED_ADMIN_EMAIL.toLowerCase() ||
    password !== PREDEFINED_ADMIN_PASSWORD
  ) {
    return res.status(401).json({ error: "Invalid admin credentials" });
  }

  const token = signAdminToken(email);
  return res.json({ token });
});

app.get("/api/admin/requests", requireAdmin, async (_req, res) => {
  const inquiries = await pool.query(
    `
      SELECT
        id::text,
        car_id,
        car_name,
        full_name,
        email,
        phone,
        city,
        message,
        type,
        status,
        dealer_details_sent,
        d.id::text AS assigned_dealer_id,
        d.name AS assigned_dealer_name,
        d.phone AS assigned_dealer_phone,
        d.city AS assigned_dealer_city,
        d.state AS assigned_dealer_state,
        created_at
      FROM inquiries
      LEFT JOIN dealers d ON d.id = inquiries.assigned_dealer_id
      ORDER BY created_at DESC;
    `,
  );

  const contacts = await pool.query(
    `
      SELECT
        id::text,
        name,
        email,
        subject,
        message,
        status,
        created_at
      FROM contacts
      ORDER BY created_at DESC;
    `,
  );

  const dealers = await pool.query(
    "SELECT id, name, phone, city, state FROM dealers WHERE is_active = TRUE ORDER BY city ASC, name ASC;",
  );

  return res.json({
    inquiries: inquiries.rows.map((row) => ({
      id: row.id,
      carId: row.car_id,
      carName: row.car_name,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      city: row.city,
      message: row.message,
      type: row.type,
      status: row.status,
      dealerDetailsSent: row.dealer_details_sent,
      assignedDealer: row.assigned_dealer_id
        ? {
            id: row.assigned_dealer_id,
            name: row.assigned_dealer_name,
            phone: row.assigned_dealer_phone,
            city: row.assigned_dealer_city,
            state: row.assigned_dealer_state,
          }
        : null,
      createdAt: toIso(row.created_at),
    })),
    contacts: contacts.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      subject: row.subject,
      message: row.message,
      status: row.status,
      createdAt: toIso(row.created_at),
    })),
    dealers: dealers.rows.map(mapDealerRow),
  });
});

app.patch("/api/admin/inquiries/:id/approve", requireAdmin, async (req, res) => {
  const inquiry = await pool.query(
    "SELECT id, city, type FROM inquiries WHERE id = $1 LIMIT 1;",
    [req.params.id],
  );

  if (inquiry.rows.length === 0) {
    return res.status(404).json({ error: "Inquiry not found" });
  }

  const inquiryRow = inquiry.rows[0];
  const typeValue = String(inquiryRow.type || "").toLowerCase();
  const isDealerRequest =
    typeValue.includes("dealer") || typeValue.includes("visit");

  let assignedDealer: any = null;
  if (isDealerRequest) {
    const dealerCandidate = await pool.query(
      `
        SELECT id, name, phone, city, state
        FROM dealers
        WHERE is_active = TRUE
        ORDER BY
          CASE
            WHEN $1 <> '' AND (
              LOWER($1) LIKE '%' || LOWER(city) || '%' OR
              LOWER($1) LIKE '%' || LOWER(state) || '%'
            ) THEN 0
            ELSE 1
          END,
          id ASC
        LIMIT 1;
      `,
      [String(inquiryRow.city || "")],
    );

    assignedDealer = dealerCandidate.rows[0] || null;
  }

  const updated = await pool.query(
    `
      UPDATE inquiries
      SET
        status = 'approved',
        assigned_dealer_id = $2,
        dealer_details_sent = $3
      WHERE id = $1
      RETURNING id::text, status, dealer_details_sent;
    `,
    [req.params.id, assignedDealer?.id || null, Boolean(assignedDealer)],
  );

  return res.json({
    ...updated.rows[0],
    assignedDealer: assignedDealer ? mapDealerRow(assignedDealer) : null,
    message: assignedDealer
      ? "Dealer request approved and dealer details sent."
      : "Inquiry approved.",
  });
});

app.patch("/api/admin/contacts/:id/approve", requireAdmin, async (req, res) => {
  const updated = await pool.query(
    "UPDATE contacts SET status = 'approved' WHERE id = $1 RETURNING id::text, status;",
    [req.params.id],
  );

  if (updated.rows.length === 0) {
    return res.status(404).json({ error: "Contact request not found" });
  }

  return res.json(updated.rows[0]);
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

async function startServer() {
  await initializeDatabase();

  app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
