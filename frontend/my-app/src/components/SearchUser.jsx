import React, { useState } from "react";
import axios from "axios";
import PostCard from "./PostCard";
import PostModal from "./PostModal";
import "./Styles.css";

function SearchUser(){
  const [username, setUsername] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const handleSearch = () => {
    if (!username.trim()) return;

    axios
      .get(`http://localhost:3000/files?username=${username}`)
      .then((response) => {
        const sorted = response.data.sort((a, b) => new Date(b.upload_time) - new Date(a.upload_time));
        setSearchResults(sorted);
        setError("");
        setSearched(true);
      })
      .catch((error) => {
        setError("Error fetching user posts.");
        setSearchResults([]);
        setSearched(true);
      });
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    axios
      .delete(`http://localhost:3000/delete/${id}`)
      .then(() => {
        handleSearch(); // Refresh results
      })
      .catch((error) => {
        console.error("Error deleting file", error);
      });
  };

  return (
    <div className="search-user-container">
      <h2>Search User Posts</h2>
      <div style={{ display: "flex", gap: "8px" }}>
        <input
          type="text"
          placeholder="Enter username..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={handleKeyPress}
          className="search-input"
        />
        <button onClick={handleSearch} className="search-btn" style={{ flex: "0 0 auto" }}>
          Search
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {searched && (
        <div className="feed-container" style={{ marginTop: "20px" }}>
          <div className="feed-wrapper">
            {searchResults.length > 0 ? (
              searchResults.map((file) => (
                <PostCard
                  key={file._id}
                  post={file}
                  onOpenModal={setSelectedPost}
                  onDelete={handleDelete}
                />
              ))
            ) : (
              <p style={{ textAlign: "center", color: "#999", padding: "20px" }}>
                No posts found for @{username}
              </p>
            )}
          </div>
        </div>
      )}

      {selectedPost && (
        <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </div>
  );
}

export default SearchUser;
