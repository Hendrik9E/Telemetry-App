import { Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { LiveDashboard } from './pages/LiveDashboard';
import { FlightHistoryList } from './pages/FlightHistoryList';
import { ReplayDashboard } from './pages/ReplayDashboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={
        <>
          <Header />
          <LiveDashboard />
        </>
      } />
      <Route path="/replay" element={
        <>
          <Header />
          <FlightHistoryList />
        </>
      } />
      <Route path="/replay/:flightId" element={<ReplayDashboard />} />
    </Routes>
  );
}

export default App;
