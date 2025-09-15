export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sampleData = [
    { email: "john.doe@example.com", first_name: "John", last_name: "Doe", spend: 2450.75 },
    { email: "jane.smith@example.com", first_name: "Jane", last_name: "Smith", spend: 1890.50 },
    { email: "bob.wilson@example.com", first_name: "Bob", last_name: "Wilson", spend: 1567.25 },
    { email: "alice.brown@example.com", first_name: "Alice", last_name: "Brown", spend: 1234.80 },
    { email: "charlie.davis@example.com", first_name: "Charlie", last_name: "Davis", spend: 987.65 }
  ];
  
  res.status(200).json(sampleData);
}
