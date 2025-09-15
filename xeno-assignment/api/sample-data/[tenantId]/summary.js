export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { tenantId } = req.query;
  
  res.status(200).json({
    customers: 1250,
    orders: 3420,
    revenue: 45678.90
  });
}
