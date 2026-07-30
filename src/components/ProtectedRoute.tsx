import {
  Navigate,
  Outlet,
  useLocation
} from 'react-router-dom';

import {
  useAuth
} from '../contexts/AuthContext';

export function ProtectedRoute() {
  const {
    isAuthenticated,
    isLoading
  } = useAuth();

  const location =
    useLocation();

  if (isLoading) {
    return (
      <div
        className="page"
        aria-live="polite"
      >
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from:
            location.pathname +
            location.search
        }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
