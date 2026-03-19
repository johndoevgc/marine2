import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastContainer } from './components/Toast';
import Dashboard from './pages/Dashboard';
import LiveTracking from './pages/LiveTracking';
import Analytics from './pages/Analytics';
import Compliance from './pages/Compliance';
import AIGuide from './pages/AIGuide';
import EdgePlane from './pages/EdgePlane';
import SOCConsole from './pages/SOCConsole';
import AssetInventory from './pages/AssetInventory';
import Admin from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/live-tracking" element={<LiveTracking />} />
          <Route path="/edge-plane" element={<EdgePlane />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/soc-console" element={<SOCConsole />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/asset-inventory" element={<AssetInventory />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/ai-guide" element={<AIGuide />} />
        </Route>
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}
