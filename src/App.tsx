import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import TopRated from './pages/TopRated';
import Hotness from './pages/Hotness';
import MechanicsThemes from './pages/MechanicsThemes';
import ReviewPreview from './pages/ReviewPreview';
import HowToPlay from './pages/HowToPlay';
import News from './pages/News';
import MyCollection from './pages/MyCollection';
import Community from './pages/Community';
import KnightsTour from './pages/KnightsTour';
import TripleDice from './pages/TripleDice';

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdminRoute && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/top-rated" element={<TopRated />} />
          <Route path="/hotness" element={<Hotness />} />
          <Route path="/mechanics-themes" element={<MechanicsThemes />} />
          <Route path="/review-preview" element={<ReviewPreview />} />
          <Route path="/how-to-play" element={<HowToPlay />} />
          <Route path="/news" element={<News />} />
          <Route path="/my-collection" element={<MyCollection />} />
          <Route path="/community" element={<Community />} />
          <Route path="/knights-tour" element={<KnightsTour />} />
          <Route path="/triple-dice" element={<TripleDice />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
