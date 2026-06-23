import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth/hooks/useAuth';
import Login from './features/auth/pages/Login';
import Register from './features/auth/pages/Register';
import Home from './features/interview/pages/home';
import Protected from './features/auth/components/Protected';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-container">
          <div className="glow-effect top-glow"></div>
          <div className="glow-effect bottom-glow"></div>

          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <Protected>
                  <Home />
                </Protected>
              }
            />

            {/* Default Redirection */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
