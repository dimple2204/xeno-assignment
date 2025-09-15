const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || "your-secure-secret-key-change-this-in-production";

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body;
  
  if (email === "test@example.com" && password === "password") {
    const token = jwt.sign(
      { id: "mock-user", tenantId: "tenant-123", email: email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.status(200).json({ token, tenantId: "tenant-123" });
  } else {
    res.status(400).json({ error: "Invalid credentials. Use test@example.com / password" });
  }
}
