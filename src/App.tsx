/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import JourneyPage from './pages/JourneyPage';
import WorksPage from './pages/WorksPage';
import DailyEventPage from './pages/DailyEventPage';
import VideosPage from './pages/VideosPage';
import GalleryPage from './pages/GalleryPage';
import AdminPage from './pages/AdminPage';
import { ThemeProvider, useTheme } from './context/ThemeContext';

function AppContent() {
  const { theme } = useTheme();

  return (
    <BrowserRouter>
      <div 
        id="app-container" 
        className={`min-h-screen flex flex-col font-sans transition-colors duration-300 overflow-x-hidden ${
          theme === 'light'
            ? 'bg-[#f7f5f0] text-[#0e2238] selection:bg-[#C41E3A] selection:text-white'
            : 'bg-[#001020] text-white selection:bg-[#D4AF37] selection:text-[#001529]'
        }`}
      >
        
        {/* Background ambient radial glow matching Artistic Flair */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] blur-3xl pointer-events-none -z-10 transition-opacity duration-300 ${
          theme === 'light'
            ? 'bg-gradient-to-b from-[#C41E3A]/5 via-transparent to-transparent opacity-80'
            : 'bg-gradient-to-b from-[#002244]/40 via-transparent to-transparent'
        }`}></div>
        
        {/* Global Navigation Header */}
        <Header />

        {/* Route views container */}
        <div className="flex-1 w-full max-w-7xl mx-auto z-10">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/works" element={<WorksPage />} />
            <Route path="/events" element={<DailyEventPage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </div>

        {/* Global Footer */}
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

