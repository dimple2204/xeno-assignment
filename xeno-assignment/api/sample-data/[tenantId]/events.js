export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sampleData = [
    { date: "2024-01-01", count: 120 },
    { date: "2024-01-02", count: 145 },
    { date: "2024-01-03", count: 98 },
    { date: "2024-01-04", count: 167 },
    { date: "2024-01-05", count: 134 },
    { date: "2024-01-06", count: 189 },
    { date: "2024-01-07", count: 156 }
  ];
  
  res.status(200).json(sampleData);
}
