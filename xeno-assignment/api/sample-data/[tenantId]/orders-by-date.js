export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sampleData = [
    { date: "2024-01-01", orders: 45, revenue: 1250.50 },
    { date: "2024-01-02", orders: 52, revenue: 1420.75 },
    { date: "2024-01-03", orders: 38, revenue: 980.25 },
    { date: "2024-01-04", orders: 67, revenue: 1850.00 },
    { date: "2024-01-05", orders: 41, revenue: 1120.30 },
    { date: "2024-01-06", orders: 55, revenue: 1520.80 },
    { date: "2024-01-07", orders: 48, revenue: 1320.45 }
  ];
  
  res.status(200).json(sampleData);
}
