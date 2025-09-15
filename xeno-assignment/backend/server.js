require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const prisma = require("./db.js"); // Prisma client

const app = express();

// ==========================
// Middleware
// ==========================
app.use(cors({ origin: "*", methods: "GET,POST,PUT,DELETE,OPTIONS" }));
app.use(bodyParser.json());

const JWT_SECRET = process.env.JWT_SECRET || "your-secure-secret-key";

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Expect: Bearer <token>
  if (!token) return res.status(401).send("Access denied. No token provided.");

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).send("Invalid token.");
    req.user = user;
    next();
  });
};

// ==========================
// AUTH ENDPOINTS
// ==========================


app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, tenantId, tenantName } = req.body;

    if (!email || !password || !tenantId) {
      return res.status(400).json({ error: "email, password, and tenantId are required" });
    }

    // make sure tenant exists (or create one)
    const tenant = await prisma.tenant.upsert({
      where: { id: tenantId },
      update: {},
      create: {
        id: tenantId,
        name: tenantName || `Tenant-${tenantId}`,
      },
    });

    // check if user already exists (email is globally unique in your schema)
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashed, tenantId: tenant.id },
    });

    res.status(201).json({ message: "User registered", userId: user.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error registering user" });
  }
});


app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).send("Email and password required");

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).send("Invalid email or password");

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).send("Invalid email or password");

    const token = jwt.sign(
      { id: user.id, tenantId: user.tenantId, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token, tenantId: user.tenantId });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error logging in");
  }
});

// ==========================
// TENANT & SHOP ENDPOINTS
// ==========================
app.post("/api/tenants", authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;
    const tenant = await prisma.tenant.create({ data: { name } });
    res.json({ tenantId: tenant.id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating tenant");
  }
});

app.post("/api/tenants/:tid/shops", authenticateToken, async (req, res) => {
  try {
    const { tid } = req.params;
    const { shop_domain } = req.body;
    const shop = await prisma.shop.create({
      data: { tenantId: tid, shopDomain: shop_domain },
    });
    res.json({ shopId: shop.id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating shop");
  }
});

// ==========================
// INGESTION ENDPOINTS
// ==========================
app.post("/api/shops/:sid/customers", authenticateToken, async (req, res) => {
  try {
    const { sid } = req.params;
    const { shop_customer_id, email, first_name, last_name } = req.body;

    const shop = await prisma.shop.findUnique({ where: { id: sid } });
    if (!shop) return res.status(404).send("Shop not found");
    if (req.user.tenantId !== shop.tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    const customer = await prisma.customer.upsert({
      where: { shopId_shopCustomerId: { shopId: sid, shopCustomerId: shop_customer_id } },
      update: { email, firstName: first_name, lastName: last_name },
      create: {
        tenantId: shop.tenantId,
        shopId: sid,
        shopCustomerId: shop_customer_id,
        email,
        firstName: first_name,
        lastName: last_name,
      },
    });

    res.json({ customerId: customer.id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating customer");
  }
});

app.post("/api/shops/:sid/products", authenticateToken, async (req, res) => {
  try {
    const { sid } = req.params;
    const { shop_product_id, title, price_cents } = req.body;

    const shop = await prisma.shop.findUnique({ where: { id: sid } });
    if (!shop) return res.status(404).send("Shop not found");
    if (req.user.tenantId !== shop.tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    const product = await prisma.product.upsert({
      where: { shopId_shopProductId: { shopId: sid, shopProductId: shop_product_id } },
      update: { title, priceCents: BigInt(price_cents) },
      create: {
        tenantId: shop.tenantId,
        shopId: sid,
        shopProductId: shop_product_id,
        title,
        priceCents: BigInt(price_cents),
      },
    });

    res.json({ productId: product.id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating product");
  }
});

app.post("/api/shops/:sid/orders", authenticateToken, async (req, res) => {
  try {
    const { sid } = req.params;
    const { shop_order_id, shop_customer_id, total_amount_cents, currency } = req.body;

    const customer = await prisma.customer.findUnique({
      where: { shopId_shopCustomerId: { shopId: sid, shopCustomerId: shop_customer_id } },
    });
    if (!customer) return res.status(400).send("Customer not found");

    const shop = await prisma.shop.findUnique({ where: { id: sid } });
    if (req.user.tenantId !== shop.tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    await prisma.order.upsert({
      where: { shopId_shopOrderId: { shopId: sid, shopOrderId: shop_order_id } },
      update: {
        customerId: customer.id,
        totalAmountCents: BigInt(total_amount_cents),
        currency,
        createdAt: new Date(),
      },
      create: {
        tenantId: shop.tenantId,
        shopId: sid,
        shopOrderId: shop_order_id,
        customerId: customer.id,
        totalAmountCents: BigInt(total_amount_cents),
        currency,
        createdAt: new Date(),
      },
    });

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating order");
  }
});

app.post("/api/shops/:sid/events", authenticateToken, async (req, res) => {
  try {
    const { sid } = req.params;
    const { type, payload } = req.body;

    const shop = await prisma.shop.findUnique({ where: { id: sid } });
    if (!shop) return res.status(404).send("Shop not found");
    if (req.user.tenantId !== shop.tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    const event = await prisma.event.create({
      data: { tenantId: shop.tenantId, shopId: sid, type, payload },
    });

    res.json({ eventId: event.id });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating event");
  }
});

// ==========================
// INSIGHTS ENDPOINTS
// ==========================
app.get("/api/insights/:tenantId/summary", authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.params;
    if (req.user.tenantId !== tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    const customers = await prisma.customer.count({ where: { tenantId } });
    const orders = await prisma.order.count({ where: { tenantId } });
    const revenueAgg = await prisma.order.aggregate({
      _sum: { totalAmountCents: true },
      where: { tenantId },
    });

    res.json({
      customers,
      orders,
      revenue: Number(revenueAgg._sum.totalAmountCents || 0n) / 100,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching summary");
  }
});

// Orders by date endpoint
app.get("/api/insights/:tenantId/orders-by-date", authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { start, end } = req.query;
    
    if (req.user.tenantId !== tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    let whereClause = { tenantId };
    if (start && end) {
      whereClause.createdAt = {
        gte: new Date(start),
        lte: new Date(end)
      };
    }

    const ordersByDate = await prisma.order.groupBy({
      by: ['createdAt'],
      where: whereClause,
      _count: { id: true },
      _sum: { totalAmountCents: true },
      orderBy: { createdAt: 'asc' }
    });

    const formattedData = ordersByDate.map(item => ({
      date: item.createdAt.toISOString().split('T')[0],
      orders: item._count.id,
      revenue: Number(item._sum.totalAmountCents || 0n) / 100
    }));

    res.json(formattedData);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching orders by date");
  }
});

// Top customers endpoint
app.get("/api/insights/:tenantId/top-customers", authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.params;
    
    if (req.user.tenantId !== tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    const topCustomers = await prisma.customer.findMany({
      where: { tenantId },
      include: {
        orders: {
          select: { totalAmountCents: true }
        }
      }
    });

    const customersWithSpend = topCustomers
      .map(customer => ({
        email: customer.email,
        first_name: customer.firstName,
        last_name: customer.lastName,
        spend: Number(customer.orders.reduce((sum, order) => sum + order.totalAmountCents, 0n)) / 100
      }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    res.json(customersWithSpend);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching top customers");
  }
});

// Events endpoint
app.get("/api/insights/:tenantId/events", authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { start, end } = req.query;
    
    if (req.user.tenantId !== tenantId)
      return res.status(403).send("Unauthorized tenant access.");

    let whereClause = { tenantId };
    if (start && end) {
      whereClause.createdAt = {
        gte: new Date(start),
        lte: new Date(end)
      };
    }

    const eventsByDate = await prisma.event.groupBy({
      by: ['createdAt'],
      where: whereClause,
      _count: { id: true },
      orderBy: { createdAt: 'asc' }
    });

    const formattedData = eventsByDate.map(item => ({
      date: item.createdAt.toISOString().split('T')[0],
      count: item._count.id
    }));

    res.json(formattedData);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching events");
  }
});

// ==========================
// MOCK AUTH ENDPOINTS (for testing without database)
// ==========================
app.post("/api/mock-auth/login", (req, res) => {
  const { email, password } = req.body;
  if (email === "test@example.com" && password === "password") {
    const token = jwt.sign(
      { id: "mock-user", tenantId: "tenant-123", email: email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.json({ token, tenantId: "tenant-123" });
  } else {
    res.status(400).send("Invalid credentials. Use test@example.com / password");
  }
});

app.post("/api/mock-auth/register", (req, res) => {
  const { email, password, tenantId, tenantName } = req.body;
  
  // Validate required fields
  if (!email || !password || !tenantId || !tenantName) {
    return res.status(400).json({ 
      error: "All fields are required: email, password, tenantId, tenantName" 
    });
  }
  
  // Mock registration - always succeeds if validation passes
  res.json({ 
    message: "User registered successfully", 
    userId: "mock-user-id",
    tenantId: tenantId
  });
});

// ==========================
// SAMPLE DATA ENDPOINTS (for testing without database)
// ==========================
app.get("/api/sample-data/:tenantId/summary", (req, res) => {
  res.json({
    customers: 1250,
    orders: 3420,
    revenue: 45678.90
  });
});

app.get("/api/sample-data/:tenantId/orders-by-date", (req, res) => {
  const sampleData = [
    { date: "2024-01-01", orders: 45, revenue: 1250.50 },
    { date: "2024-01-02", orders: 52, revenue: 1420.75 },
    { date: "2024-01-03", orders: 38, revenue: 980.25 },
    { date: "2024-01-04", orders: 67, revenue: 1850.00 },
    { date: "2024-01-05", orders: 41, revenue: 1120.30 },
    { date: "2024-01-06", orders: 55, revenue: 1520.80 },
    { date: "2024-01-07", orders: 48, revenue: 1320.45 }
  ];
  res.json(sampleData);
});

app.get("/api/sample-data/:tenantId/top-customers", (req, res) => {
  const sampleData = [
    { email: "john.doe@example.com", first_name: "John", last_name: "Doe", spend: 2450.75 },
    { email: "jane.smith@example.com", first_name: "Jane", last_name: "Smith", spend: 1890.50 },
    { email: "bob.wilson@example.com", first_name: "Bob", last_name: "Wilson", spend: 1567.25 },
    { email: "alice.brown@example.com", first_name: "Alice", last_name: "Brown", spend: 1234.80 },
    { email: "charlie.davis@example.com", first_name: "Charlie", last_name: "Davis", spend: 987.65 }
  ];
  res.json(sampleData);
});

app.get("/api/sample-data/:tenantId/events", (req, res) => {
  const sampleData = [
    { date: "2024-01-01", count: 120 },
    { date: "2024-01-02", count: 145 },
    { date: "2024-01-03", count: 98 },
    { date: "2024-01-04", count: 167 },
    { date: "2024-01-05", count: 134 },
    { date: "2024-01-06", count: 189 },
    { date: "2024-01-07", count: 156 }
  ];
  res.json(sampleData);
});

// ==========================
// ROOT
// ==========================
app.get("/", (req, res) => {
  res.send("Xeno Insights Backend - API is running. Use /api/* endpoints.");
});

// ==========================
// SERVER
// ==========================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Backend running on port ${PORT}`));
