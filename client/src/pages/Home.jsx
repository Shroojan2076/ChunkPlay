import { useNavigate } from "react-router-dom";
import { useState } from "react";
import MetadataTable from "../components/MetadataTable";
import URLBox from "../components/URLBox";
import { use } from "react";

export default function Home() {
  const navigate = useNavigate();
  const [metadata, setMetadata] = useState(null);
  const [url, setURL] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  function handleClick() {
    navigate("/player", { state: { url: url, metadata: metadata } });
  }

  return (
    <main className="home">
      <header className="home-header">
        <div className="brand">
          <div className="brand-mark">
            <span>cp</span>
          </div>
          <span className="brand-name">ChunkPlay</span>
        </div>
        <span className="header-label">Media Workspace / 01</span>
      </header>
      <section className="home-content">
        <div className="intro">
          <span className="eyebrow">Media Ingestion</span>
          <h1>Bring your media</h1>
          <p>Paste a media URL to inspect its streams and prepare playback</p>
        </div>
      <URLBox 
      url={url} 
      setURL={setURL} 
      setMetadata={setMetadata} 
      isLoading={isLoading}
      setIsLoading={setIsLoading}
      setError={setError}
      />
      {isLoading && (
        <div className="home-status" role="status">
            <span className="home-spinner" />
            Analyzing source...
          </div>
      )}
      {error && (
          <p className="home-error" role="alert">
            {error}
          </p>
        )}

      {metadata && (
        <section className="metadata-section">
          <MetadataTable metadata={metadata} />
          <button 
          className="watch-button"
          type="submit" 
          onClick={handleClick}
          >
            Watch Movie
          </button>
        </section>
      )}
      </section>
      <footer className="home-footer">
        <span>ChunkPlay</span>
        <span>Stream what you have.</span>
      </footer>
    </main>
  );
}