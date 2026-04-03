import React, { useState, useEffect, useRef, useCallback } from "react";
import { LuMusic } from "react-icons/lu";
import { AiOutlineClose } from "react-icons/ai";
import { CiSearch } from "react-icons/ci";
import axios from "axios";
import "./MusicSelector.css";

function MusicSelector({ onSelectMusic, selectedMusic }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const debounceTimeoutRef = useRef(null);
  const containerRef = useRef(null);

  // Debounced search function
  const debouncedSearch = useCallback(async (query) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (!query.trim()) {
      setSearchResults([]);
      setSearchError(null);
      setShowDropdown(false);
      setIsSearching(false);
      return;
    }

    // Set debounce timeout (300ms for smooth results)
    debounceTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);

      try {
        const response = await axios.get(
          `http://localhost:3000/search-music?q=${encodeURIComponent(query)}`
        );
        const results = response.data.data || [];
        setSearchResults(results);
        
        if (results.length === 0) {
          setSearchError("No songs found. Try another search.");
          setShowDropdown(true); // Show error state
        } else {
          setSearchError(null);
          setShowDropdown(true);
        }
      } catch (error) {
        console.error("Search error:", error);
        setSearchError("Failed to search songs. Please try again.");
        setSearchResults([]);
        setShowDropdown(true); // Show error state
      } finally {
        setIsSearching(false);
      }
    }, 300);
  }, []);

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    debouncedSearch(query);
  };

  const handleSelectTrack = (track) => {
    onSelectMusic({
      id: track.id,
      title: track.title,
      artist: track.artist,
      previewUrl: track.previewUrl || null,
      imageUrl: track.imageUrl || null,
      duration: track.duration || 0,
    });
    setSearchQuery("");
    setSearchResults([]);
    setShowDropdown(false);
    setSearchError(null);
  };

  const handleRemoveMusic = (e) => {
    e.preventDefault();
    onSelectMusic(null);
  };

  // Handle click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showDropdown]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="music-selector" ref={containerRef}>
      <label className="music-label">
        <LuMusic className="music-icon-label" />
        Add Music (Optional)
      </label>

      {selectedMusic ? (
        <div className="selected-music">
          <div className="selected-music-info">
            <p className="selected-music-title">{selectedMusic.title}</p>
            <p className="selected-music-artist">{selectedMusic.artist}</p>
          </div>
          <button
            className="remove-music-button"
            onClick={handleRemoveMusic}
            type="button"
            title="Remove music"
          >
            <AiOutlineClose />
          </button>
        </div>
      ) : (
        <div className="music-search-container">
          <div className="search-input-wrapper">
            <CiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search for a song or artist..."
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => searchQuery && setShowDropdown(true)}
              className="music-search-input"
              autoComplete="off"
            />
            {isSearching && <span className="loading-spinner">…</span>}
          </div>

          {showDropdown && (
            <div className="search-results-dropdown">
              {searchError ? (
                <div className="error-message">
                  <p>{searchError}</p>
                </div>
              ) : searchResults.length > 0 ? (
                <ul className="results-list">
                  {searchResults.map((track) => (
                    <li
                      key={track.id}
                      className="result-item"
                      onClick={() => handleSelectTrack(track)}
                    >
                      {track.imageUrl && (
                        <img
                          src={track.imageUrl}
                          alt={track.title}
                          className="result-image"
                        />
                      )}
                      <div className="result-info">
                        <p className="result-title">{track.title}</p>
                        <p className="result-artist">{track.artist}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : searchQuery.trim() ? (
                <div className="no-results">No songs found. Try another search.</div>
              ) : (
                <div className="helper-text">Search for songs or artists</div>
              )}
            </div>
          )}
        </div>
      )}

      <p className="music-hint">
        Music will be displayed on your post. Press Enter sends with music attached!
      </p>
    </div>
  );
}

export default MusicSelector;
