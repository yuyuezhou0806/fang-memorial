"use client";

type Props = {
  src: string;
  duration?: number | null;
  className?: string;
};

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function VoicePlayer({ src, duration, className = "" }: Props) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <audio
        src={src}
        controls
        preload="metadata"
        className="w-full [color-scheme:dark]"
      />
      {duration ? (
        <span className="text-right text-xs text-white/40">
          {fmtTime(duration)}
        </span>
      ) : null}
    </div>
  );
}
