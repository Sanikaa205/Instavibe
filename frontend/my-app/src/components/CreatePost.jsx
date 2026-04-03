import React, { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import "./Styles.css";
import "./MusicStyles.css";

function CreatePost(props) {
  const [file, setFile] = useState(null);
  const [username, setUsername] = useState("");
  const [caption, setCaption] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Music state
  const [musicQuery, setMusicQuery] = useState("");
  const [musicResults, setMusicResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showMusicDropdown, setShowMusicDropdown] = useState(false);
  const [selectedMusic, setSelectedMusic] = useState(null);
  const debounceTimeoutRef = useRef(null);
  const musicContainerRef = useRef(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Debounced music search
  const debouncedMusicSearch = useCallback(async (query) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (!query.trim()) {
      setMusicResults([]);
      setShowMusicDropdown(false);
      return;
    }

    debounceTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await axios.get(
          `http://localhost:3000/search-youtube?q=${encodeURIComponent(query)}`
        );
        setMusicResults(response.data.data || []);
        setShowMusicDropdown(true);
      } catch (error) {
        console.error("Music search error:", error);
        setMusicResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);
  }, []);

  const handleMusicSearch = (e) => {
    const query = e.target.value;
    setMusicQuery(query);
    debouncedMusicSearch(query);
  };

  const handleSelectMusic = (music) => {
    setSelectedMusic(music);
    setMusicQuery("");
    setMusicResults([]);
    setShowMusicDropdown(false);
  };

  const handleRemoveMusic = () => {
    setSelectedMusic(null);
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (musicContainerRef.current && !musicContainerRef.current.contains(event.target)) {
        setShowMusicDropdown(false);
      }
    };

    if (showMusicDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showMusicDropdown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !username.trim() || !caption.trim()) {
      setMessage("Please fill in username, caption and select a file.");
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("username", username);
    formData.append("caption", caption);
    
    if (selectedMusic) {
      formData.append("youtubeVideoId", selectedMusic.videoId);
      formData.append("songTitle", selectedMusic.title);
    }

    try {
      await axios.post("http://localhost:3000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage("Post created successfully!");
      props.setRefreshTrigger((prev) => prev + 1);
      setUsername("");
      setCaption("");
      setFile(null);
      setSelectedMusic(null);
      setMusicQuery("");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error(error);
      setMessage("Error uploading post. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-post-container">
      <h2>Create a New Post</h2>
      <form onSubmit={handleSubmit} className="upload-form">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="text-input"
          disabled={isLoading}
        />

        <textarea
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="caption-input"
          disabled={isLoading}
        />

        <div className="file-input-wrapper">
          <input
            type="file"
            onChange={handleFileChange}
            className="file-input"
            disabled={isLoading}
            accept="image/*"
          />
          {file && <p className="file-selected">• {file.name}</p>}
        </div>

        {/* Music Search Section */}
        <div className="music-search-section" ref={musicContainerRef}>
          <label className="music-search-label">🎵 Add Music (Optional)</label>
          
          {selectedMusic ? (
            <div className="selected-music-box">
              <div className="selected-music-info">
                <p className="selected-music-title">{selectedMusic.title}</p>
                <p className="selected-music-channel">{selectedMusic.channel}</p>
              </div>
              <button
                type="button"
                className="remove-music-btn"
                onClick={handleRemoveMusic}
              >
                ✕
              </button>
            </div>
          ) : (
            <>
              <input
                type="text"
                placeholder="Search for a song..."
                value={musicQuery}
                onChange={handleMusicSearch}
                onFocus={() => musicQuery && setShowMusicDropdown(true)}
                className="music-search-input"
                disabled={isLoading}
                autoComplete="off"
              />
              {isSearching && <span className="music-loading">Searching...</span>}

              {showMusicDropdown && (
                <div className="music-dropdown">
                  {musicResults.length > 0 ? (
                    <ul className="music-results-list">
                      {musicResults.map((music) => (
                        <li
                          key={music.videoId}
                          className="music-result-item"
                          onClick={() => handleSelectMusic(music)}
                        >
                          <img src={music.thumbnail} alt={music.title} className="music-thumbnail" />
                          <div className="music-result-info">
                            <p className="music-result-title">{music.title}</p>
                            <p className="music-result-channel">{music.channel}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : musicQuery.trim() ? (
                    <div className="no-music-results">No videos found</div>
                  ) : (
                    <div className="music-helper-text">Type to search...</div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <button
          type="submit"
          className="upload-button"
          disabled={isLoading}
        >
          {isLoading ? "Uploading..." : "Upload Post"}
        </button>
      </form>
      {message && (
        <p className={`message ${message.includes("Error") ? "error" : "success"}`}>
          {message}
        </p>
      )}
    </div>
  );
}

export default CreatePost;
