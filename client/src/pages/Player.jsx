import { useState } from "react";
import { useLocation } from "react-router-dom"

export default function Player(props) {
  const location = useLocation()
  const{ url, metadata } = location.state; 

  const [audioIndex, setAudioIndex] = useState(0);

  const streamParams = new URLSearchParams({
    url: url,
    audioIndex: audioIndex,
    start: 0
  })

  const streamUrl = `http://localhost:3000/api/stream?${streamParams.toString()}`;

  return (
    <div>
      <video style={{maxWidth: "900px", marginBlock: "auto"}} src={streamUrl} controls autoPlay></video>    
      <select name="audioIndex" id="audioIndex" value={audioIndex} onChange={event => {
        const [name, value] = event.target;
        setAudioIndex(Number(value));
        }}>
        {metadata.audioTracks.map((audio) => (
          <option key={audio.index} value={audio.index}>{audio.language}</option>
        ))} 
      </select>
    </div>
  );
}
