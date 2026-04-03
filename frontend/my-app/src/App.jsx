import React, { useState, useEffect } from "react";
import CreatePost from "./components/CreatePost";
import ShowPost from "./components/ShowPost";
import SearchUser from "./components/SearchUser";
import Click from "./components/Click";
import BottomNavbar from "./components/BottomNavbar";
import "./components/Styles.css";
import "./components/BottomNavbar.css";
import { TiSocialInstagramCircular } from "react-icons/ti";
import { BsSun, BsMoon } from "react-icons/bs";

const App = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [showSearchUser, setShowSearchUser] = useState(false);
  const [showClick, setShowClick] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activePage, setActivePage] = useState("home");
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem("theme");
    return savedTheme === "dark";
  });

  // Apply theme on mount and when it changes
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const toggleCreatePost = () => setShowCreate((prev) => !prev);
  const refreshPosts = () => setRefreshTrigger((prev) => prev + 1);
  const toggleSearchUser = () => setShowSearchUser((prev) => !prev);
  const toggleClick = () => setShowClick((prev) => !prev);

  const handleNavigate = (page) => {
    setActivePage(page);
    if (page === "home") {
      setShowSearchUser(false);
      setShowCreate(false);
    } else if (page === "search") {
      setShowSearchUser(true);
      setShowCreate(false);
    } else if (page === "profile") {
      setShowSearchUser(false);
      setShowCreate(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>
          <span className="Ti">
            <TiSocialInstagramCircular />
          </span>
          <span className="logo">InstaVibe</span>
        </h1>
        <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
          {isDarkMode ? <BsSun /> : <BsMoon />}
        </button>
      </header>

      <main>
        <div className="action-buttons">
          {/* Hidden - using bottom navbar instead */}
        </div>

        {showCreate && <CreatePost setRefreshTrigger={setRefreshTrigger} />}
        {showSearchUser && <SearchUser />}
        {showClick && <Click onClose={toggleClick} onUpload={refreshPosts} />}

        {activePage === "home" && <ShowPost refreshTrigger={refreshTrigger} />}
      </main>

      <BottomNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onCreateClick={toggleCreatePost}
        onCameraClick={toggleClick}
      />
    </div>
  );
};

export default App;
