import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Activity, Server, Shield, Zap, LayoutDashboard, Globe } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Connectivity from "./pages/Connectivity";

// Layout Component
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: <LayoutDashboard size={18} />, label: "Dashboard", path: "/" },
    { icon: <Globe size={18} />, label: "Connectivity", path: "/connectivity" },
    { icon: <Zap size={18} />, label: "Execution", path: "/execution" },
    { icon: <Shield size={18} />, label: "Risk Control", path: "/risk" },
    { icon: <Server size={18} />, label: "Market Venue", path: "/market" },
    { icon: <Activity size={18} />, label: "System Logs", path: "/logs" },
  ];

  return (
    <div className="h-screen bg-[#0d0d0d] text-gray-200 flex flex-col overflow-hidden font-sans">
      {/* Header */}
      <header className="flex-none sticky top-0 z-30 bg-[#0d0d0d]/80 backdrop-blur border-b border-purple-500/20">
        <div className="max-w-[1920px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Hamburger Menu */}
            <button 
              onClick={() => setDrawerOpen(true)}
              className="p-1 rounded hover:bg-purple-500/20 text-purple-400 hover:text-purple-300 transition-colors"
            >
              <Menu size={24} />
            </button>
            
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_12px_#a855f7] animate-softPulse" />
              <h1 className="text-white font-semibold text-lg tracking-wide">Soulon Quant Control</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3 text-sm">
             {/* Cyber Mode text removed as requested */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-purple-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span className="text-xs text-gray-400 font-mono">SYSTEM ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 min-h-0 relative overflow-y-auto">
        {children}
      </div>

      {/* Drawer */}
      <div className={`fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`}>
        {/* Backdrop */}
        <div 
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`} 
          onClick={() => setDrawerOpen(false)} 
        />
        
        {/* Panel */}
        <div className={`absolute top-0 left-0 h-full w-72 bg-[#111114] border-r border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.15)] transform transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}>
            <div className="p-6 flex flex-col h-full">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-bold text-white tracking-widest">MENU</h2>
                    <button onClick={() => setDrawerOpen(false)} className="text-gray-500 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <nav className="flex-1 space-y-2">
                    {menuItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => {
                                navigate(item.path);
                                setDrawerOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all ${
                                location.pathname === item.path 
                                    ? "bg-purple-600/20 text-purple-300 border border-purple-500/30" 
                                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                            }`}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="mt-auto pt-6 border-t border-gray-800">
                    <div className="text-xs text-gray-500 mb-2">SYSTEM STATUS</div>
                    <div className="flex items-center justify-between text-xs font-mono text-gray-300">
                        <span>CPU</span>
                        <span className="text-emerald-400">12%</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono text-gray-300 mt-1">
                        <span>MEM</span>
                        <span className="text-purple-400">4.2GB</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

// Placeholder Page for generic routes
const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
    <div className="flex-1 flex items-center justify-center h-full bg-[#0d0d0d]">
        <div className="text-center p-8 border border-purple-500/30 rounded-2xl bg-black/40 backdrop-blur">
            <h2 className="text-3xl font-bold text-white mb-4">{title}</h2>
            <p className="text-purple-300 mb-6">Module Under Construction</p>
            <div className="w-16 h-1 bg-purple-600 mx-auto animate-pulse" />
        </div>
    </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/connectivity" element={<Connectivity />} />
          <Route path="/execution" element={<PlaceholderPage title="Execution Core" />} />
          <Route path="/risk" element={<PlaceholderPage title="Risk Control" />} />
          <Route path="/market" element={<PlaceholderPage title="Market Venue" />} />
          <Route path="/logs" element={<PlaceholderPage title="System Logs" />} />
          <Route path="/metrics" element={<PlaceholderPage title="Metrics & Analytics" />} />
          <Route path="/viz" element={<PlaceholderPage title="Visualization" />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
