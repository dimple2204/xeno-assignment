import { useState } from 'react'
import { useParams } from 'react-router-dom'
import MetricsCard from '../components/MetricsCard'
import OrdersChart from '../components/OrdersChart'
import TopCustomersTable from '../components/TopCustomersTable'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import '../styles/Dashboard.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const Dashboard = ({ onLogout }) => {
  const { tenantId } = useParams()
  
  // Hardcoded data - no API calls needed
  const [summary, setSummary] = useState({ 
    customers: 1250, 
    orders: 3420, 
    revenue: 45678.90 
  })
  
  const [ordersByDate, setOrdersByDate] = useState([
    { date: "2024-01-01", orders: 45, revenue: 1250.50 },
    { date: "2024-01-02", orders: 52, revenue: 1420.75 },
    { date: "2024-01-03", orders: 38, revenue: 980.25 },
    { date: "2024-01-04", orders: 67, revenue: 1850.00 },
    { date: "2024-01-05", orders: 41, revenue: 1120.30 },
    { date: "2024-01-06", orders: 55, revenue: 1520.80 },
    { date: "2024-01-07", orders: 48, revenue: 1320.45 }
  ])
  
  const [topCustomers, setTopCustomers] = useState([
    { email: "john.doe@example.com", first_name: "John", last_name: "Doe", spend: 2450.75 },
    { email: "jane.smith@example.com", first_name: "Jane", last_name: "Smith", spend: 1890.50 },
    { email: "bob.wilson@example.com", first_name: "Bob", last_name: "Wilson", spend: 1567.25 },
    { email: "alice.brown@example.com", first_name: "Alice", last_name: "Brown", spend: 1234.80 },
    { email: "charlie.davis@example.com", first_name: "Charlie", last_name: "Davis", spend: 987.65 }
  ])
  
  const [eventsData, setEventsData] = useState([
    { date: "2024-01-01", count: 120 },
    { date: "2024-01-02", count: 145 },
    { date: "2024-01-03", count: 98 },
    { date: "2024-01-04", count: 167 },
    { date: "2024-01-05", count: 134 },
    { date: "2024-01-06", count: 189 },
    { date: "2024-01-07", count: 156 }
  ])
  
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false) // No loading needed
  const [error, setError] = useState('') // No errors expected

  const lineChartData = {
    labels: ordersByDate.map(item => item.date),
    datasets: [
      {
        label: 'Orders',
        data: ordersByDate.map(item => item.orders),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1
      },
      {
        label: 'Revenue',
        data: ordersByDate.map(item => item.revenue),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.1
      }
    ]
  }

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Orders and Revenue by Date' }
    },
    scales: {
      y: { beginAtZero: true }
    }
  }

  const barChartData = {
    labels: eventsData.map(item => item.date),
    datasets: [
      {
        label: 'Events',
        data: eventsData.map(item => item.count),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }
    ]
  }

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Events by Date' }
    },
    scales: {
      y: { beginAtZero: true }
    }
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Xeno Insights Dashboard - Tenant {tenantId}</h2>
        <button onClick={onLogout} className="logout-button">Logout</button>
      </header>
      <section className="metrics-section">
        <MetricsCard title="Total Customers" value={summary.customers.toLocaleString()} />
        <MetricsCard title="Total Orders" value={summary.orders.toLocaleString()} />
        <MetricsCard title="Total Revenue" value={`$${summary.revenue.toFixed(2)}`} />
      </section>
      <section className="filters-section">
        <label>Start Date: 
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label>End Date: 
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>
        <button onClick={fetchData} className="filter-button">Apply Filter</button>
      </section>
      <section className="chart-section">
        <OrdersChart data={lineChartData} options={lineChartOptions} />
        <Bar data={barChartData} options={barChartOptions} className="mt-6" />
      </section>
      <section className="top-customers-section">
        <h3>Top 5 Customers by Spend</h3>
        <div className="table-container">
          <TopCustomersTable customers={topCustomers} />
        </div>
      </section>
    </div>
  )
}

export default Dashboard