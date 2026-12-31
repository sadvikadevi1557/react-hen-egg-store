import { useEffect, useState } from "react";

const durations = [
  30, 60, 120, 180, 300, 480, 600, 900, 1080, 1200, 1320, 1800,
];
const DEFAULT_DURATION = 300;

export default function CookingTimer() {
  const [duration, setDuration] = useState(DEFAULT_DURATION);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_DURATION);
  // The time the timer runs out, or null while it is paused. Counting from the
  // clock keeps it correct when the browser slows down a background tab.
  const [endTime, setEndTime] = useState<number | null>(null);
  useEffect(() => {
    if (!endTime) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (!remaining) setEndTime(null);
    };
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [endTime]);
  function reset(seconds: number) {
    setEndTime(null);
    setDuration(seconds);
    setSecondsLeft(seconds);
  }
  return (
    <div className="egg-clock">
      <label>
        Timer{" "}
        <select
          aria-label="Timer duration"
          value={duration}
          onChange={(e) => reset(+e.target.value)}
        >
          {durations.map((seconds) => (
            <option value={seconds} key={seconds}>
              {seconds < 60 ? seconds + " sec" : seconds / 60 + " min"}
            </option>
          ))}
        </select>
      </label>
      <b role="timer">
        {Math.floor(secondsLeft / 60)}:
        {String(secondsLeft % 60).padStart(2, "0")}
      </b>
      <button
        disabled={!secondsLeft}
        onClick={() =>
          setEndTime(endTime ? null : Date.now() + secondsLeft * 1000)
        }
      >
        {endTime ? "Pause" : secondsLeft === duration ? "Start" : "Resume"}
      </button>
      <button onClick={() => reset(duration)}>Reset</button>
      <span role="status">{!secondsLeft ? "Time’s up!" : ""}</span>
    </div>
  );
}
