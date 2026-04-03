import React, { useState, useRef, useEffect } from "react";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { BiComment } from "react-icons/bi";
import { BiShare } from "react-icons/bi";
import { AiOutlineDelete } from "react-icons/ai";
import { LuMusic } from "react-icons/lu";
import "./PostCard.css";

function PostCard({ post, onOpenModal, onDelete }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(Math.floor(Math.random() * 500) + 10);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [heartPos, setHeartPos] = useState({ x: 0, y: 0 });
  const imageRef = useRef(null);
  const lastClickRef = useRef(0);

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

  const handleLikeClick = () => {
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);
  };

  const handleImageDoubleClick = (e) => {
    const now = Date.now();
    const isDoubleClick = now - lastClickRef.current < 300;
    lastClickRef.current = now;

    if (isDoubleClick) {
      setIsLiked(true);
      setLikes(likes + 1);
      showHeartPop(e);
    }
  };

  const showHeartPop = (e) => {
    const rect = imageRef.current.getBoundingClientRect();
    setHeartPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setShowHeartAnimation(true);
    setTimeout(() => setShowHeartAnimation(false), 600);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm("Delete this post?")) {
      onDelete(post._id, e);
    }
  };

  const handleOpenModal = (e) => {
    e.stopPropagation();
    onOpenModal(post);
  };

  return (
    <article className="insta-post-card">
      {/* Post Header */}
      <div className="post-header">
        <div className="post-user-info">
          <div className="post-avatar">
            {post.username.charAt(0).toUpperCase()}
          </div>
          <div className="post-user-details">
            <p className="post-username">{post.username}</p>
            <p className="post-timestamp">{formatTime(post.upload_time)}</p>
          </div>
        </div>
        <button
          className="post-menu-btn"
          onClick={handleDelete}
          title="Delete post"
        >
          <AiOutlineDelete className="menu-icon" />
        </button>
      </div>

      {/* Post Image */}
      <div
        className="post-image-wrapper"
        ref={imageRef}
        onDoubleClick={handleImageDoubleClick}
        onClick={handleOpenModal}
      >
        <img
          src={post.file_url}
          alt={post.caption}
          className="post-image-main"
        />
        
        {/* Heart Animation */}
        {showHeartAnimation && (
          <div
            className="heart-pop-animation"
            style={{
              left: heartPos.x,
              top: heartPos.y,
            }}
          >
            <AiFillHeart className="pop-heart-icon" />
          </div>
        )}

        <div className="post-image-overlay" onClick={handleOpenModal}>
          <span className="view-post-hint">View Post</span>
        </div>
      </div>

      {/* Post Actions */}
      <div className="post-actions">
        <button
          className={`action-btn like-btn ${isLiked ? "liked" : ""}`}
          onClick={handleLikeClick}
          title="Like"
        >
          {isLiked ? <AiFillHeart className="action-icon" /> : <AiOutlineHeart className="action-icon" />}
        </button>
        <button
          className="action-btn comment-btn"
          onClick={handleOpenModal}
          title="Comment"
        >
          <BiComment className="action-icon" />
        </button>
        <button className="action-btn share-btn" title="Share">
          <BiShare className="action-icon" />
        </button>
      </div>

      {/* Post Stats */}
      <div className="post-stats">
        <p className="likes-count">
          <strong>{likes}</strong> likes
        </p>
      </div>

      {/* Post Caption */}
      <div className="post-content">
        <p className="post-caption">
          <strong>{post.username}</strong> {post.caption}
        </p>
        {post.music && (
          <div className="post-music-tag">
            <LuMusic className="music-icon" />
            <span>{post.music.title}</span>
          </div>
        )}
      </div>
    </article>
  );
}

export default PostCard;
