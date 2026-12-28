export function formatTime(time) {
    if (!Number.isFinite(time) || time < 0) return "00:00:00";

    const total = Math.floor(time);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = Math.floor(total % 60);

    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }