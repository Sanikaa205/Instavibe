import React, { useState, useRef, useEffect } from "react";
import { AiOutlineClose, AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { BiComment } from "react-icons/bi";
import { BiShare } from "react-icons/bi";
import { LuMusic } from "react-icons/lu";
import "./PostModal.css";

function PostModal({ post, onClose }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(Math.floor(Math.random() * 500) + 10);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([
    { user: "user_one", text: "Amazing shot! 🔥" },
    { user: "user_two", text: "Love this vibe! ❤️" },
  ]);
  const commentInputRef = useRef(null);

  const formatTime = (time) => {
    const date = new Date(time);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);
  };

  const handleAddComment = () => {
    if (comment.trim()) {
      setComments([...comments, { user: "You", text: comment }]);
      setComment("");
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      onClose();
    }
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-container">
        <button className="modal-close-btn" onClick={onClose} title="Close">
          <AiOutlineClose className="close-icon" />
        </button>

        <div className="modal-main">
          {/* Image Section */}
          <div className="modal-image-section">
            <img
              src={post.file_url}
              alt={post.caption}
              className="modal-image"
            />
          </div>

          {/* Info Section */}
          <div className="modal-info-section">
            {/* Header */}
            <div className="modal-header">
              <div className="modal-user">
                <div className="modal-avatar">
                  {post.username.charAt(0).toUpperCase()}
                </div>
                <div className="modal-user-meta">
                  <p className="modal-username">{post.username}</p>
                  <p className="modal-time">{formatTime(post.upload_time)}</p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="modal-divider"></div>

            {/* Caption & Music */}
            <div className="modal-caption-section">
              <p className="modal-caption">{post.caption}</p>
              {post.music && (
                <div className="modal-music-section">
                  <LuMusic className="music-note" />
                  <div className="music-details">
                    <p className="music-title">{post.music.title}</p>
                    <p className="music-artist">{post.music.artist}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Comments Section */}
            <div className="modal-comments-section">
              {comments.map((cmt, idx) => (
                <div key={idx} className="modal-comment">
                  <p className="comment-author">{cmt.user}</p>
                  <p className="comment-text">{cmt.text}</p>
                </div>
              ))}
            </div>

            {/* Actions & Stats */}
            <div className="modal-footer">
              <div className="modal-actions">
                <button
                  className={`modal-action-btn ${isLiked ? "liked" : ""}`}
                  onClick={handleLike}
                >
                  {isLiked ? <AiFillHeart className="modal-heart" /> : <AiOutlineHeart className="modal-heart" />}
                </button>
                <button className="modal-action-btn">
                  <BiComment className="modal-icon" />
                </button>
                <button className="modal-action-btn">
                  <BiShare className="modal-icon" />
                </button>
              </div>
              <p className="modal-likes">
                <strong>{likes}</strong> likes
              </p>
            </div>

            {/* Comment Input */}
            <div className="modal-comment-input-section">
              <input
                ref={commentInputRef}
                type="text"
                placeholder="Add a comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddComment()}
                className="modal-comment-input"
              />
              <button
                onClick={handleAddComment}
                className="modal-comment-btn"
                disabled={!comment.trim()}
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostModal;
