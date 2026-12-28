export default function SkipButton(props) {
    function skip(seconds) {
        const targetTime = Math.max(0, Math.min(props.duration, props.displayTime + seconds));

        props.setDragTime(targetTime);
        props.setSeekOffset(Math.floor(targetTime));
        props.setCurrentTime(0);
        props.setIsDragging(false);
    }
    return (
        <button
            className="button skip"
            onClick={() => skip(props.time)}
            title={props.title}
            aria-label={props.ariaLabel}
            type="button"
        >
            <span className="skip-icon">{props.icon}</span>
        </button>
    );
}
