import {
    MediaControlBar,
    MediaPlayButton,
    MediaMuteButton,
    MediaVolumeRange,
    MediaFullscreenButton,
} from "media-chrome/react";
import { formatTime } from "../services/time.js";
import formatLanguage from "../services/languageCodes.js";
import SkipButton from "./SkipButton.jsx";

export default function ControlBar(props) {

    const duration = Number(props.metadata.duration) || 0;
    const progress = duration > 0 ? Math.min(100, Math.max(0, (props.displayTime / duration) * 100)) :
        0;

    function handleDragRelease(event) {
        const selectedTime = Number(event.currentTarget.value);
        props.setDragTime(selectedTime);
        props.setSeekOffset(Math.floor(selectedTime));
        props.setCurrentTime(0);
        props.setIsDragging(false);
    }

    return (
        <MediaControlBar className="control-bar">
            <div className="timeline">
                <input className="seek"
                    type="range"
                    min="0"
                    max={duration}
                    step={0.1}
                    value={props.displayTime}
                    style={{ "--seek-progress": `${progress}%` }}
                    onPointerDown={() => props.setIsDragging(true)}
                    onChange={(event) => {
                        const { value } = event.currentTarget;
                        props.setDragTime(Number(value));
                    }}
                    onPointerUp={handleDragRelease}
                    onPointerCancel={() => props.setIsDragging(false)}
                    onKeyUp={handleDragRelease}
                />
            </div>
            <div className="controls-row" >
                <div className="controls-left" >
                    <SkipButton
                        time={-10}
                        duration={duration}
                        title="Backwards 10 seconds"
                        ariaLabel="Backwards 10 seconds"
                        displayTime={props.displayTime}
                        icon="<<"
                        setDragTime={props.setDragTime}
                        setSeekOffset={props.setSeekOffset}
                        setCurrentTime={props.setCurrentTime}
                        setIsDragging={props.setIsDragging}
                        />
                    <MediaPlayButton className="button" />
                    <SkipButton
                        time={10}
                        duration={duration}
                        title="Forward 10 seconds"
                        ariaLabel="Forward 10 seconds"
                        displayTime={props.displayTime}
                        icon=">>"
                        setDragTime={props.setDragTime}
                        setSeekOffset={props.setSeekOffset}
                        setCurrentTime={props.setCurrentTime}
                        setIsDragging={props.setIsDragging}
                    />
                    <span className="duration" >
                        {formatTime(props.displayTime)}
                        <span className="time-divider">/</span>
                        {formatTime(props.metadata.duration)}
                    </span>
                </div>
                <div className="controls-right">
                    <select
                        className="speed-select"
                        value={props.playbackRate}
                        onChange={(event => {
                            const newPlaybackRate = event.target.value;
                            props.setPlaybackRate(Number(newPlaybackRate));
                        })}
                        aria-label="Playback speed"
                        title="Playback speed"
                    >
                        <option value="0.5">0.5x</option>
                        <option value="0.75">0.75x</option>
                        <option value="1">Normal</option>
                        <option value="1.25">1.25x</option>
                        <option value="1.5">1.5x</option>
                        <option value="1.75">1.75x</option>
                        <option value="2">2x</option>

                    </select>
                    <MediaMuteButton className="button" />
                    <MediaVolumeRange className="volume" />
                    <select
                        className="audio-select"
                        name="audioIndex"
                        id="audioIndex"
                        value={props.audioIndex}
                        onChange={(event) => {
                            const { value } = event.target;
                            props.setAudioIndex(Number(value));
                            props.setSeekOffset((prevOffset) =>
                                Math.floor(prevOffset + props.currentTime),
                            );
                            props.setCurrentTime(0);
                        }}
                    >
                        {props.metadata.audioTracks.map((audio) => (
                            <option key={audio.index} value={audio.index}>
                                {formatLanguage(audio.language)}
                            </option>
                        ))}
                    </select>
                    <MediaFullscreenButton className="button" />
                </div>
            </div>
        </MediaControlBar>
    );
}
