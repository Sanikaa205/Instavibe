import React from "react";
import { AiOutlineHome, AiFillHome } from "react-icons/ai";
import { CiSearch } from "react-icons/ci";
import { AiOutlinePlus } from "react-icons/ai";
import { CiUser } from "react-icons/ci";
import { BsCamera } from "react-icons/bs";
import "./BottomNavbar.css";

function BottomNavbar({ activePage, onNavigate, onCreateClick, onCameraClick }) {
  return (
    <nav className="bottom-navbar">
      <button
        className={`nav-item ${activePage === "home" ? "active" : ""}`}
        onClick={() => onNavigate("home")}
        title="Home"
      >
        {activePage === "home" ? (
          <AiFillHome className="nav-icon" />
        ) : (
          <AiOutlineHome className="nav-icon" />
        )}
      </button>

      <button
        className={`nav-item ${activePage === "search" ? "active" : ""}`}
        onClick={() => onNavigate("search")}
        title="Search"
      >
        <CiSearch className="nav-icon" />
      </button>

      <button
        className="nav-item create-btn"
        onClick={onCreateClick}
        title="Create Post"
      >
        <AiOutlinePlus className="nav-icon" />
      </button>

      <button
        className="nav-item camera-btn"
        onClick={onCameraClick}
        title="Capture Photo"
      >
        <BsCamera className="nav-icon" />
      </button>

      <button
        className={`nav-item ${activePage === "profile" ? "active" : ""}`}
        onClick={() => onNavigate("profile")}
        title="Profile"
      >
        <CiUser className="nav-icon" />
      </button>
    </nav>
  );
}

export default BottomNavbar;
