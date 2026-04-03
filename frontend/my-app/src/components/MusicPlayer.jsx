import React, { useState, useEffect, useRef } from "react";
import "./MusicStyles.css";

function MusicPlayer({ post }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const playerRef = useRef(null);
  const playerInstanceRef = useRef(null);

  if (!post.youtubeVideoId) return null;

  // Load YouTube IFrame API
  useEffect(() => {
    // Load YouTube API script
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = initializePlayer;
    } else {
      initializePlayer();
    }

    return () => {
      if (playerInstanceRef.current) {
        playerInstanceRef.current.destroy?.();
      }
    };
  }, [post.youtubeVideoId]);

  const initializePlayer = () => {
    if (playerRef.current && window.YT && window.YT.Player) {
      playerInstanceRef.current = new window.YT.Player(playerRef.current, {
        height: "0",
        width: "0",
        videoId: post.youtubeVideoId,
        events: {
          onReady: onPlayerReady,
          onStateChange: onPlayerStateChange,
        },
      });
    }
  };

  const onPlayerReady = (event) => {
    // Player is ready
  };

  const onPlayerStateChange = (event) => {
    if (event.data === window.YT.PlayerState.PLAYING) {
      setIsPlaying(true);
    } else if (event.data === window.YT.PlayerState.PAUSED) {
      setIsPlaying(false);
    }
  };

  const handlePlay = () => {
    if (playerInstanceRef.current && playerInstanceRef.current.playVideo) {
      if (isPlaying) {
        playerInstanceRef.current.pauseVideo();
      } else {
        playerInstanceRef.current.playVideo();
      }
    }
  };

  const handleMute = () => {
    if (playerInstanceRef.current) {
      if (isMuted) {
        playerInstanceRef.current.unMute();
        setIsMuted(false);
      } else {
        playerInstanceRef.current.mute();
        setIsMuted(true);
      }
    }
  };

  return (
    <div className="music-player">
      {/* Hidden YouTube Player */}
      <div ref={playerRef} id={`youtube-player-${post._id}`}></div>

      {/* Audio Controls */}
      <div className="music-player-bar">
        <button
          className="music-play-btn"
          onClick={handlePlay}
          title={isPlaying ? "Pause" : "Play"}
          aria-label={isPlaying ? "Pause music" : "Play music"}
        >
          {isPlaying ? "⏸️" : "▶️"}
        </button>

        <div className="music-info">
          <p className="music-player-title">🎵 {post.songTitle || "Music"}</p>
        </div>

        <button
          className="music-unmute-btn"
          onClick={handleMute}
          title={isMuted ? "Unmute" : "Mute"}
          aria-label={isMuted ? "Unmute music" : "Mute music"}
        >
          {isMuted ? "🔇" : "🔊"}
        </button>
      </div>
    </div>
  );
}

export default MusicPlayer;
