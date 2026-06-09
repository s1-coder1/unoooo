import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './context/AuthStore.js';
import { ThemeProvider } from './context/ThemeContext.jsx';
import AuthScreen from './screens/AuthScreen.jsx';
import NicknameScreen from './screens/NicknameScreen.jsx';
import LobbyScreen from './screens/LobbyScreen.jsx';
import GameScreen from './screens/GameScreen.jsx';
import BackgroundFX from './components/BackgroundFX.jsx';

/**
 * RequireAuth — user va nickname ikkalasi ham bo'lishi kerak
 */
function RequireAuth({ children }) {
  const user = useAuth((s) => s.user);
  const nickname = useAuth((s) => s.nickname);
  if (!user) return <Navigate to="/auth" replace />;
  if (!nickname) return <Navigate to="/nickname" replace />;
  return children;
}

/**
 * RequireUser — faqat user kerak (nickname screen uchun)
 */
function RequireUser({ children }) {
  const user = useAuth((s) => s.user);
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  return (
    <ThemeProvider>
      <div className="relative h-screen w-screen overflow-hidden">
        <BackgroundFX />
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/auth" element={<AuthScreen />} />
            <Route
              path="/nickname"
              element={
                <RequireUser>
                  <NicknameScreen />
                </RequireUser>
              }
            />
            <Route
              path="/lobby"
              element={
                <RequireAuth>
                  <LobbyScreen />
                </RequireAuth>
              }
            />
            <Route
              path="/game/:roomId"
              element={
                <RequireAuth>
                  <GameScreen />
                </RequireAuth>
              }
            />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </ThemeProvider>
  );
}
