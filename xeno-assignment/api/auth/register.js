export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password, tenantId, tenantName } = req.body;
  
  // Validate required fields
  if (!email || !password || !tenantId || !tenantName) {
    return res.status(400).json({ 
      error: "All fields are required: email, password, tenantId, tenantName" 
    });
  }
  
  // Mock registration - always succeeds if validation passes
  res.status(200).json({ 
    message: "User registered successfully", 
    userId: "mock-user-id",
    tenantId: tenantId
  });
}
