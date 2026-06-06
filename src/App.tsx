import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OffersPage } from './pages/OffersPage';
import { OrderHistoryPage } from './pages/OrderHistoryPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { ToastProvider } from './contexts/ToastContext';
import { WeatherPage } from './pages/WeatherPage';
import { MapsPage } from './pages/MapsPage';
import { UtilitiesPage } from './pages/UtilitiesPage';
import { IntroPage } from './pages/IntroPage';
import { CareersPage } from './pages/CareersPage';
import { TermsPage } from './pages/TermsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { HelpOrdersPage } from './pages/HelpOrdersPage';
import { HelpHowToBuyPage } from './pages/HelpHowToBuyPage';
import { HelpReturnsPage } from './pages/HelpReturnsPage';
import { HelpContactPage } from './pages/HelpContactPage';

export default function App() {
  return (
    <ToastProvider>
      <FavoritesProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/gioi-thieu" element={<IntroPage />} />
            <Route path="/tuyen-dung" element={<CareersPage />} />
            <Route path="/dieu-khoan-su-dung" element={<TermsPage />} />
            <Route path="/chinh-sach-bao-mat" element={<PrivacyPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/orders" element={<OrderHistoryPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/utilities" element={<UtilitiesPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/weather" element={<WeatherPage />} />
            <Route path="/maps" element={<MapsPage />} />
            <Route path="/help/orders" element={<HelpOrdersPage />} />
            <Route path="/help/how-to-buy" element={<HelpHowToBuyPage />} />
            <Route path="/help/return-policy" element={<HelpReturnsPage />} />
            <Route path="/help/contact-us" element={<HelpContactPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </FavoritesProvider>
    </ToastProvider>
  );
}