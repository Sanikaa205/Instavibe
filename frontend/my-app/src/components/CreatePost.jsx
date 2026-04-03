import React, { useState } from "react";
import axios from "axios";
import MusicSelector from "./MusicSelector";
import "./Styles.css";

function CreatePost(props) {
  const [file, setFile] = useState(null);
  const [username, setUsername] = useState("");
  const [caption, setCaption] = useState("");
  const [message, setMessage] = useState("");
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSelectMusic = (music) => {
    setSelectedMusic(music);
  };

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
      formData.append("music", JSON.stringify(selectedMusic));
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

        <MusicSelector
          onSelectMusic={handleSelectMusic}
          selectedMusic={selectedMusic}
        />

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
