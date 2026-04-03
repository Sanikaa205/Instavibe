import React, { useState } from "react";
import { LuMusic } from "react-icons/lu";
import { AiOutlineClose } from "react-icons/ai";
import { CiSearch } from "react-icons/ci";
import "./MusicSelector.css";

function MusicSelector({ onSelectMusic, selectedMusic }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Mock data - In production, replace with real Spotify API integration
  const mockTracks = [
    {
      id: 1,
      title: "Blinding Lights",
      artist: "The Weeknd",
      previewUrl: "https://example.com/preview1.mp3",
    },
    {
      id: 2,
      title: "Anti-Hero",
      artist: "Taylor Swift",
      previewUrl: "https://example.com/preview2.mp3",
    },
    {
      id: 3,
      title: "As It Was",
      artist: "Harry Styles",
      previewUrl: "https://example.com/preview3.mp3",
    },
    {
      id: 4,
      title: "Flowers",
      artist: "Miley Cyrus",
      previewUrl: "https://example.com/preview4.mp3",
    },
    {
      id: 5,
      title: "Peek a Boo",
      artist: "Red Velvet",
      previewUrl: "https://example.com/preview5.mp3",
    },
    {
      id: 6,
      title: "Good as Hell",
      artist: "Lizzo",
      previewUrl: "https://example.com/preview6.mp3",
    },
    {
      id: 7,
      title: "Levitating",
      artist: "Dua Lipa",
      previewUrl: "https://example.com/preview7.mp3",
    },
    {
      id: 8,
      title: "Perfect",
      artist: "Ed Sheeran",
      previewUrl: "https://example.com/preview8.mp3",
    },
  ];

  const handleSearch = async (query) => {
    setSearchQuery(query);
    setIsSearching(true);

    if (!query.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    // Simulate API delay
    setTimeout(() => {
      const filtered = mockTracks.filter(
        (track) =>
          track.title.toLowerCase().includes(query.toLowerCase()) ||
          track.artist.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(filtered);
      setIsSearching(false);
    }, 300);
  };

  const handleSelectTrack = (track) => {
    onSelectMusic({
      id: track.id,
      title: track.title,
      artist: track.artist,
      previewUrl: track.previewUrl,
    });
    setSearchQuery("");
    setSearchResults([]);
    setShowDropdown(false);
  };

  const handleRemoveMusic = (e) => {
    e.preventDefault();
    onSelectMusic(null);
  };

  return (
    <div className="music-selector">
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
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => setShowDropdown(true)}
              className="music-search-input"
            />
            {isSearching && <span className="loading">...</span>}
          </div>

          {showDropdown && (
            <div className="search-results-dropdown">
              {searchResults.length > 0 ? (
                <ul className="results-list">
                  {searchResults.map((track) => (
                    <li
                      key={track.id}
                      className="result-item"
                      onClick={() => handleSelectTrack(track)}
                    >
                      <div className="result-info">
                        <p className="result-title">{track.title}</p>
                        <p className="result-artist">{track.artist}</p>
                      </div>
                      <span className="play-icon">▶</span>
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
        Music will be displayed on your post modal. Choose from trending songs!
      </p>
    </div>
  );
}

export default MusicSelector;
