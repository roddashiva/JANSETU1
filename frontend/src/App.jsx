import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Home from "./pages/Home";
import TripPlanner from "./pages/TripPlanner";
import TripResults from "./pages/TripResults";
import ExploreStates from "./pages/ExploreStates";
import HiddenGems from "./pages/HiddenGems";
import About from "./pages/About";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<ExploreStates />} />
          <Route path="/hidden-gems" element={<HiddenGems />} />
          <Route path="/about" element={<About />} />

          <Route
            path="/plan"
            element={
              <ProtectedRoute>
                <TripPlanner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trip-results"
            element={
              <ProtectedRoute>
                <TripResults />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
