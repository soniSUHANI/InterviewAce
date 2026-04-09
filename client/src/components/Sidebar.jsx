import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { 
  FiHome, 
  FiTrendingUp, 
  FiMessageSquare, 
  FiLogOut,
  FiMenu,
  FiX
} from "react-icons/fi";
import "./Sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="mobile-header">
        <button onClick={() => setIsOpen(true)}>
          <FiMenu size={24} />
        </button>
        <h3>InterviewAI</h3>
      </div>

      {/* Overlay */}
      {isOpen && <div className="overlay" onClick={() => setIsOpen(false)} />}

      <div className={`sidebar ${isOpen ? "open" : ""}`}>

        {/* Close Button (Mobile) */}
        <div className="close-btn">
          <FiX size={22} onClick={() => setIsOpen(false)} />
        </div>

        <div className="sidebar-top">
          <div className="profile">
            <div className="avatar">IA</div>
            <div>
              <h4>InterviewAI</h4>
              <span className="sub-text">Mock Interview Platform</span>
            </div>
          </div>

          <nav className="nav-links">
            <NavLink to="/dashboard">
              <FiHome className="icon" />
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/progress">
              <FiTrendingUp className="icon" />
              <span>Progress</span>
            </NavLink>

            <NavLink to="/my-responses">
              <FiMessageSquare className="icon" />
              <span>My Responses</span>
            </NavLink>
          </nav>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <FiLogOut className="icon" />
          Logout
        </button>
      </div>
    </>
  );
}