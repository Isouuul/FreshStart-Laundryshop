import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Login from './screens/Login';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './components/NavigationList/Dashboard';
import Orders from './components/NavigationList/Orders';
import Riders from './components/NavigationList/Riders';
import Customers from './components/NavigationList/Customers';
import Lown from './components/NavigationList/Lown';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute element={<><Navbar /><Dashboard /></>} />} />
        <Route path="/orders" element={<ProtectedRoute element={<><Navbar /><Orders /></>} />} />
        <Route path="/riders" element={<ProtectedRoute element={<><Navbar /><Riders /></>} />} />
        <Route path="/customers" element={<ProtectedRoute element={<><Navbar /><Customers /></>} />} />
        <Route path="/lown" element={<ProtectedRoute element={<><Navbar /><Lown /></>} />} />
      </Routes>
    </Router>
  );
}

export default App;