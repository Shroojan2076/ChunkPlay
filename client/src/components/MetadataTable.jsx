import formatLanguage from "../services/languageCodes";
import { formatTime } from "../services/time"; 

export default function MetadataTable({ metadata }) {
    const audioTracks = metadata.audioTracks || [];
    const subtitleTracks = metadata.subtitleTracks || [];
    return (
        <div className="metadata-panel">
            <div className="metadata-heading">
                <span className="eyebrow">SOURCE INFORMATION</span>
                <span className="status-indicator">
                    <span className="status-dot"></span>
                    ANALYZED
                </span>
            </div>
            <div className="metadata-stats">
                <div className="stat">
                    <span className="stat-label">DURATION</span>
                    <span className="stat-value">{formatTime(metadata.duration)}</span>
                </div>
                <div className="stat">
                    <span className="stat-label">AUDIO STREAMS</span>
                    <span className="stat-value">
                        {metadata.audioTracks.length.toString().padStart(2, "0")}
                    </span>
                </div>
            </div>

            <div className="track-section">
                <span className="track-heading">AVAILABLE AUDIO</span>
                {audioTracks.length > 0 ? (
                    audioTracks.map((audio) => (
                        <div className="track-row" key={audio.index}>
                            <span>{formatLanguage(audio.language)}</span>
                            <span className="track-index">
                                TRACK {String(audio.index).padStart(2, "0")}
                            </span>
                        </div>
                    ))
                ) : (
                    <div className="track-row">
                        <span>No audio tracks available</span>
                    </div>
                )}
            </div>
            <div className="track-section">
                <span className="track-heading">AVAILABLE SUBTITLES</span>

                {subtitleTracks.length > 0 ? (
                    subtitleTracks.map((subtitle) => (
                        <div className="track-row" key={subtitle.index}>
                            <span>{formatLanguage(subtitle.language)}</span>
                            <span className="track-index">
                                TRACK {String(subtitle.index).padStart(2, "0")}
                            </span>
                        </div>
                    ))
                ) : (
                    <div className="track-row">
                        <span>No subtitles available</span>
                    </div>
                )}
            </div>
        </div>
    );
}