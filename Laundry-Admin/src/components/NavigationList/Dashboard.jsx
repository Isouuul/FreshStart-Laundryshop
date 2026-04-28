import React, { useEffect, useState } from 'react';
import { db } from '../../firebase/config';
import { collection, onSnapshot } from 'firebase/firestore';
import { 
  ShoppingBag, Users, Activity, 
  Clock, LayoutDashboard, TrendingUp, Truck
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';
import './Dashboard.css';

const Dashboard = () => {
  const [dashboardStats, setDashboardStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalShops: 0,
    totalRiders: 0,
    processingOrders: 0,
    completedOrders: 0,
  });

  const [serviceBreakdown, setServiceBreakdown] = useState({ pickup: 0, delivery: 0 });
  const [customerTypeBreakdown, setCustomerTypeBreakdown] = useState({ regular: 0, student: 0 });
  const [monthlyData, setMonthlyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [periodType, setPeriodType] = useState('month');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const shopsUnsub = onSnapshot(collection(db, 'shopOwners'), (snapshot) => {
      setDashboardStats(prev => ({ ...prev, totalShops: snapshot.docs.length }));
    });

    const customersUnsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      setDashboardStats(prev => ({ ...prev, totalCustomers: snapshot.docs.length }));
    });

    const ridersUnsub = onSnapshot(collection(db, 'Riders'), (snapshot) => {
      setDashboardStats(prev => ({ ...prev, totalRiders: snapshot.docs.length }));
    });

    const ordersUnsub = onSnapshot(collection(db, 'Completed Orders'), (snapshot) => {
      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      let stats = { rev: 0, proc: 0, comp: 0, pick: 0, del: 0, reg: 0, stud: 0 };
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthlyRevenue = new Array(12).fill(0);

      const weekDays = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        weekDays.push({
          day: date.toLocaleDateString('en-US', { weekday: 'short' }),
          date: date.toLocaleDateString('en-US'),
          revenue: 0
        });
      }

      orders.forEach(order => {
        stats.rev += order.total || 0;
        if (order.status === 'processing') stats.proc++;
        if (order.status === 'completed') stats.comp++;
        if (order.serviceType === 'Pickup') stats.pick++;
        if (order.serviceType === 'Delivery') stats.del++;
        if (order.customerType === 'Regular') stats.reg++;
        if (order.customerType === 'Student') stats.stud++;

        if (order.createdAt) {
          const date = new Date(order.createdAt);
          monthlyRevenue[date.getMonth()] += order.total || 0;
          const orderDate = date.toLocaleDateString('en-US');
          const weekDay = weekDays.find(wd => wd.date === orderDate);
          if (weekDay) weekDay.revenue += order.total || 0;
        }
      });

      setMonthlyData(months.map((m, i) => ({ month: m, revenue: monthlyRevenue[i] })));
      setWeeklyData(weekDays.map(wd => ({ month: wd.day, revenue: wd.revenue })));
      setDashboardStats(prev => ({
        ...prev,
        totalOrders: orders.length,
        totalRevenue: stats.rev,
        processingOrders: stats.proc,
        completedOrders: stats.comp,
      }));
      setServiceBreakdown({ pickup: stats.pick, delivery: stats.del });
      setCustomerTypeBreakdown({ regular: stats.reg, student: stats.stud });
      setLoading(false);
    });

    return () => { shopsUnsub(); customersUnsub(); ridersUnsub(); ordersUnsub(); };
  }, []);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="tooltip-label">{payload[0].payload.month}</p>
          <p className="tooltip-val">₱{payload[0].value.toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  const StatPill = ({ icon: Icon, label, value, color }) => (
    <div className="premium-pill">
      <div className={`pill-icon ${color}`}><Icon size={18} /></div>
      <div className="pill-content">
        <span className="pill-label">{label}</span>
        <span className="pill-value">{value.toLocaleString()}</span>
      </div>
    </div>
  );

  if (loading) return <div className="loading-state"><div className="shimmer-loader"></div></div>;

  return (
    <div className="dashboard-outer-container">
      <main className="dashboard-main-full">
        <header className="premium-header-full">
          <div className="header-text">
            <h1>Overview</h1>
            <p className="subtitle">Real-time performance metrics</p>
          </div>
          <div className="header-controls">
            <div className="time-pill">
              <Clock size={14} />
              <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        </header>

        <div className="dashboard-grid-full">
          {/* Left Section: Chart & Stats */}
          <section className="chart-area-container">
            <div className="main-visual-card">
              <div className="visual-header">
                <div className="revenue-summary">
                  <span className="micro-label">Total Revenue</span>
                  <h2>₱{dashboardStats.totalRevenue.toLocaleString()}</h2>
                </div>
                <div className="segment-picker">
                  <button className={periodType === 'week' ? 'active' : ''} onClick={() => setPeriodType('week')}>Week</button>
                  <button className={periodType === 'month' ? 'active' : ''} onClick={() => setPeriodType('month')}>Month</button>
                </div>
              </div>

              <div className="chart-render-box">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={periodType === 'week' ? weeklyData : monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.2} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 11, fill: '#64748b' }} 
                      dy={10}
                    />
                    <YAxis hide />
                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.04)'}} content={<CustomTooltip />} />
                    <Bar 
                      dataKey="revenue" 
                      fill="url(#barGradient)" 
                      radius={[6, 6, 0, 0]} 
                      barSize={periodType === 'week' ? 45 : 20} 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="stats-row-grid">
              <StatPill icon={ShoppingBag} label="Total Orders" value={dashboardStats.totalOrders} color="blue" />
              <StatPill icon={Users} label="Customers" value={dashboardStats.totalCustomers} color="violet" />
              <StatPill icon={Activity} label="Shop Partners" value={dashboardStats.totalShops} color="amber" />
              <StatPill icon={Truck} label="Delivery Riders" value={dashboardStats.totalRiders} color="blue" />
            </div>
          </section>

          {/* Right Section: Breakdown Cards */}
          <section className="side-metrics-container">
            <div className="metric-box">
              <div className="metric-header">
                <TrendingUp size={16} />
                <span>Service Flow</span>
              </div>
              <div className="progress-stack">
                <div className="progress-item">
                  <div className="progress-label"><span>Pickup</span><span>{serviceBreakdown.pickup}</span></div>
                  <div className="progress-track"><div className="fill pickup" style={{width: `${(serviceBreakdown.pickup / (dashboardStats.totalOrders || 1)) * 100}%`}}></div></div>
                </div>
                <div className="progress-item">
                  <div className="progress-label"><span>Delivery</span><span>{serviceBreakdown.delivery}</span></div>
                  <div className="progress-track"><div className="fill delivery" style={{width: `${(serviceBreakdown.delivery / (dashboardStats.totalOrders || 1)) * 100}%`}}></div></div>
                </div>
              </div>
            </div>

            <div className="metric-box">
              <div className="metric-header">
                <Users size={16} />
                <span>Customer Demographics</span>
              </div>
              <div className="demo-list">
                <div className="demo-tag">
                  <span className="dot student"></span>
                  <span className="tag-name">Student</span>
                  <span className="tag-val">{customerTypeBreakdown.student}</span>
                </div>
                <div className="demo-tag">
                  <span className="dot regular"></span>
                  <span className="tag-name">Regular</span>
                  <span className="tag-val">{customerTypeBreakdown.regular}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;