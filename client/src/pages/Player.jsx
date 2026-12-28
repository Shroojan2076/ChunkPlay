import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { MediaController } from "media-chrome/react";
import ControlBar from "../components/ControlBar";

export default function Player() {
  const location = useLocation();
  const { url, metadata } = location.state || {};
  const [currentTime, setCurrentTime] = useState(0);
  const [audioIndex, setAudioIndex] = useState(0);
  const [dragTime, setDragTime] = useState(0);
  const [seekOffset, setSeekOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const videoRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [playbackError, setPlaybackError] = useState("");

  const displayTime = isDragging ? dragTime : seekOffset + currentTime;

  const apiUrl = import.meta.env.VITE_API_URL;
  const streamParams = new URLSearchParams({
    url: url,
    audioIndex: audioIndex,
    start: seekOffset,
  });
  // const subtitleParams = new URLSearchParams({
  //   url: url,
  //   subIndex: subIndex,
  //   start: seekOffset,
  // });

  const streamUrl = `${apiUrl}/api/stream?${streamParams.toString()}`;
  // const subtitleUrl = `${apiUrl}/api/subtitle?${subtitleParams.toString()}`;
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, streamUrl]);

  if (!url || !metadata) {
    return (
      <div className="player-error-screen">
        <p>No media source selected.</p>
        <a href="/">Return to Home</a>
      </div>
    );
  }

  return (
    <div className="player-container">
      <MediaController className="controller">
        <video
          slot="media"
          ref={videoRef}
          crossOrigin="anonymous"
          src={streamUrl}
          onLoadStart={() => {
            setIsLoading(true);
            setPlaybackError("");
          }}

          onWaiting={() => setIsLoading(true)}

          onCanPlay={() => setIsLoading(false)}

          onPlaying={() => setIsLoading(false)}

          onError={() => {
            setIsLoading(false);
            setPlaybackError(
              "Unable to play this stream. The source may be unavailable or unsupported."
            );
          }}
          onTimeUpdate={(event) => {
            if (!isDragging) {
              const newCurrentTime = event.target.currentTime;
              setCurrentTime(newCurrentTime);
            }
          }}
        />
        {isLoading && !playbackError && (
          <div className="player-feedback" role="status" noautohide="">
            <span className="player-spinner" />
            <span>Loading stream...</span>
          </div>
        )}

        {playbackError && (
          <div className="player-feedback player-feedback-error" role="alert" noautohide="">
            <span>{playbackError}</span>
          </div>
        )}

        <ControlBar
          metadata={metadata}
          audioIndex={audioIndex}
          displayTime={displayTime}
          currentTime={currentTime}
          isDragging={isDragging}
          playbackRate={playbackRate}
          setPlaybackRate={setPlaybackRate}
          setAudioIndex={setAudioIndex}
          setDragTime={setDragTime}
          setSeekOffset={setSeekOffset}
          setIsDragging={setIsDragging}
          setCurrentTime={setCurrentTime}
        />
      </MediaController>
    </div>
  );
}
