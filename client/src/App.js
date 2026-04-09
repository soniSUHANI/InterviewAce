import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import './theme.css';

import Welcome          from "./pages/Welcome";
import Login            from "./pages/Login";
import Register         from "./pages/Register";
import Dashboard        from "./pages/Dashboard";
import MyResponses      from "./pages/MyResponses";
import Progress         from "./pages/Progress";
import InterviewResult  from "./pages/InterviewResult";
import InterviewSession from "./pages/InterviewSession";
import Badges           from "./pages/Badges";
import Settings         from "./pages/Settings";
import Layout           from "./components/Layout";

function PrivateRoute({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"         element={<Welcome />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected — with sidebar */}
        <Route path="/dashboard" element={
          <PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>
        }/>
        <Route path="/progress" element={
          <PrivateRoute><Layout><Progress /></Layout></PrivateRoute>
        }/>
        <Route path="/InterviewResult" element={
          <PrivateRoute><Layout><InterviewResult /></Layout></PrivateRoute>
        }/>
        <Route path="/my-responses" element={
          <PrivateRoute><Layout><MyResponses /></Layout></PrivateRoute>
        }/>
        <Route path="/badges" element={
          <PrivateRoute><Layout><Badges /></Layout></PrivateRoute>
        }/>
        <Route path="/settings" element={
          <PrivateRoute><Layout><Settings /></Layout></PrivateRoute>
        }/>

        {/* Full-screen interview — no sidebar */}
        <Route path="/interview/:role" element={
          <PrivateRoute><InterviewSession /></PrivateRoute>
        }/>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;