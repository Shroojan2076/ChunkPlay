import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Home() {
    const navigate = useNavigate();
    
    const [url, setURL] = useState("");
    const [result, setResult] = useState(null);
    
    async function handleClick(event) {
        event.preventDefault();
        
        try {
            const response = await fetch("http://localhost:3000/api/url", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ url: url }),
            });
            
            if (!response.ok) {
                throw new Error(`HTTPS error! Status: ${response.status}`);
            }

            else {   
                const data = await response.json();
                setResult(data.metadata);

                navigate('/player', { state: {url: url, metadata: data.metadata}});
            }
        } catch (error) {
            console.error("Failed to send data:", error);
        }
    }
    
    return (
        <div>
      <input
        type="url"
        placeholder="https://example.com"
        value={url}
        onChange={(event) => setURL(event.target.value)}
        />
      <button type="submit" onClick={handleClick}>
        Submit
      </button>
      {result && (
          <table>
          <tbody>
            <tr>
              <td>Duration</td>
              <td>{result.duration}</td>
            </tr>
            <tr>
              <td>Available Audio Languages</td>
              <td>
              {result.audioTracks.map((audio) => (
                  <span key={audio.index}>{audio.language} </span>
                ))}
              </td>
            </tr>
            <tr>
              <td>Available Audio Languages</td>
              <td>
              {result.subtitleTracks.map((subtitle) => (
                  <span key={subtitle.index}>{subtitle.language} </span>
                ))}
              </td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}