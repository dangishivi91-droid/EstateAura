import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { isAuthenticated } from "./api";
import Login from "./pages/Login";
import Propertydetail from "./pages/Propertydetail";
import Inquiry from "./pages/Inquiry";
import Contact from "./pages/Contact";

function LoginEntry() {
  if (isAuthenticated()) {
    return <Navigate to="/propertydetail" replace />;
  }

  return <Login initialMode="signup" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Signup/Login page */}
        <Route path="/" element={<LoginEntry />} />
        <Route path="/login" element={<LoginEntry />} />

        {/* Login.jsx currently navigates to /home after signup/login.
            This redirects to the first EstateAura page. */}
        <Route
          path="/home"
          element={<Navigate to="/propertydetail" replace />}
        />

        {/* EstateAura pages */}
        <Route path="/properties" element={<Navigate to="/propertydetail" replace />} />
        <Route path="/propertydetail" element={<Propertydetail />} />
        <Route path="/propertydetail/:id" element={<Propertydetail />} />
        <Route path="/inquiry" element={<Inquiry />} />
        <Route path="/contact" element={<Contact />} />

        {/* Unknown URL par signup/login page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;