import React, { useState, useEffect } from "react";
import axios from "axios";
import PostCard from "./PostCard";
import PostModal from "./PostModal";
import "./Styles.css";

function ShowPost(props) {
  const [files, setFiles] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeMusic, setActiveMusic] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [props.refreshTrigger]);

  const fetchFiles = () => {
    axios
      .get("http://localhost:3000/files")
      .then((response) => {
        const sorted = response.data.sort((a, b) => new Date(b.upload_time) - new Date(a.upload_time));
        setFiles(sorted);
      })
      .catch((error) => {
        console.error("Error fetching files", error);
      });
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    axios
      .delete(`http://localhost:3000/delete/${id}`)
      .then(() => {
        fetchFiles();
      })
      .catch((error) => {
        console.error("Error deleting file", error);
      });
  };

  const handleMusicActivate = (postId) => {
    setActiveMusic(postId);
  };

  const handleMusicDeactivate = () => {
    setActiveMusic(null);
  };

  return (
    <div className="feed-container">
      <div className="feed-wrapper">
        {files.length === 0 ? (
          <div className="empty-feed">
            <p>No posts yet. Create one to get started! 📸</p>
          </div>
        ) : (
          files.map((file) => (
            <PostCard
              key={file._id}
              post={file}
              onOpenModal={setSelectedPost}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {selectedPost && (
        <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </div>
  );
}

export default ShowPost;
