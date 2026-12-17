import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";

import MyReviews from "./pages/MyReviews";
import BrowseSkills from "./pages/BrowseSkills";
import MySkills from "./pages/MySkills";

import MyRequests from "./pages/MyRequests";        // 👈 learner requests
 import TeacherRequests from "./pages/TeacherRequests";

import MySessions from "./pages/MySessions";
import ReviewSession from "./pages/ReviewSession";

import Recommendations from "./pages/Recommendations";
import RecommendationsHistory from "./pages/RecommendationsHistory";

import ProtectedRoute from "./components/ProtectedRoute";


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* SKILLS */}
        <Route
          path="/browse"
          element={
            <ProtectedRoute>
              <BrowseSkills />
            </ProtectedRoute>
          }
        />

        <Route
          path="/myskills"
          element={
            <ProtectedRoute>
              <MySkills />
            </ProtectedRoute>
          }
        />

        {/* REQUESTS (FIXED SPLIT) */}
        <Route
          path="/requests"
          element={
            <ProtectedRoute>
              <MyRequests />
            </ProtectedRoute>
          }
        />

       <Route path="/my-requests" element={<MyRequests />} />

        {/* SESSIONS */}
        <Route
          path="/sessions"
          element={
            <ProtectedRoute>
              <MySessions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/review/:sessionId"
          element={
            <ProtectedRoute>
              <ReviewSession />
            </ProtectedRoute>
          }
        />

        {/* OTHERS */}
        <Route
          path="/reviews"
          element={
            <ProtectedRoute>
              <MyReviews />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <Recommendations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recommendation-history"
          element={
            <ProtectedRoute>
              <RecommendationsHistory />
            </ProtectedRoute>
          }
        />

<Route
  path="/teacher-requests"
  element={
    <ProtectedRoute>
      <TeacherRequests />
    </ProtectedRoute>
  }
/>
        {/* 404 */}
        <Route path="*" element={<div>404 - Page Not Found</div>} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;