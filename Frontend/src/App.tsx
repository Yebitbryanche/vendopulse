import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Register } from './pages/auth/Register';
import { VerifyOtp } from './pages/auth/VerifyOtp';
import { Login } from './pages/auth/Login';
import { Feed } from './pages/main/Feed';
import { Marketplace } from './pages/main/Marketplace';
import { Events } from './pages/main/Events';
import { Messages } from './pages/main/Messages';
import { Cart } from './pages/main/Cart';
import { Settings } from './pages/main/Settings';
import { AiStudio } from './pages/seller/AiStudio';
import { Profile } from './pages/seller/Profile';
import { NotFoundPage } from './pages/main/404';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/events" element={<Events />} />
        <Route path="/ai-create" element={<AiStudio />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;