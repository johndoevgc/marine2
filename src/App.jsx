import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastContainer } from './components/Toast';
import Dashboard from './pages/Dashboard';
import LiveTracking from './pages/LiveTracking';
import Analytics from './pages/Analytics';
import Compliance from './pages/Compliance';
import AIGuide from './pages/AIGuide';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/live-tracking" element={<LiveTracking />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/ai-guide" element={<AIGuide />} />
        </Route>
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}
