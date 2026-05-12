"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "idle" | "requesting" | "recording" | "preview";

export type RecordedVoice = {
  blob: Blob;
  duration: number;   // 秒, 已四舍五入
  mimeType: string;
  ext: string;        // 文件扩展名 (webm / mp4 / ogg)
};

type Props = {
  /** 录音完成后回调 (用户点"用这段"才触发) */
  onRecorded: (voice: RecordedVoice) => void;
  /** 取消/重录时回调 */
  onClear?: () => void;
  /** 最大时长 (秒), 默认 60 */
  maxDuration?: number;
};

function pickMimeType(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates: { mime: string; ext: string }[] = [
    { mime: "audio/webm;codecs=opus", ext: "webm" },
    { mime: "audio/webm",             ext: "webm" },
    { mime: "audio/mp4",              ext: "mp4"  },
    { mime: "audio/ogg;codecs=opus",  ext: "ogg"  },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mime)) return c;
  }
  return null;
}

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function VoiceRecorder({
  onRecorded,
  onClear,
  maxDuration = 60,
}: Props) {
  const [mode, setMode] = useState<Mode>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const mimeRef = useRef<{ mime: string; ext: string } | null>(null);
  const finalBlobRef = useRef<Blob | null>(null);

  // 清理 (卸载时关流 / 释放 url)
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startRecording() {
    setError("");

    const picked = pickMimeType();
    if (!picked) {
      setError("当前浏览器不支持录音, 试试 Chrome / Edge / 新版 Safari");
      return;
    }
    mimeRef.current = picked;

    setMode("requesting");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      setMode("idle");
      const msg =
        e instanceof Error && e.name === "NotAllowedError"
          ? "麦克风权限被拒绝, 请在浏览器地址栏点击允许后再试"
          : "无法访问麦克风";
      setError(msg);
      return;
    }
    streamRef.current = stream;

    const recorder = new MediaRecorder(stream, { mimeType: picked.mime });
    recorderRef.current = recorder;
    chunksRef.current = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: picked.mime });
      finalBlobRef.current = blob;
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
      setMode("preview");
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };

    recorder.start();
    startedAtRef.current = Date.now();
    setElapsed(0);
    setMode("recording");

    timerRef.current = window.setInterval(() => {
      const sec = (Date.now() - startedAtRef.current) / 1000;
      setElapsed(sec);
      if (sec >= maxDuration) stopRecording();
    }, 100);
  }

  function stopRecording() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const r = recorderRef.current;
    if (r && r.state !== "inactive") r.stop();
  }

  function discardAndRestart() {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    finalBlobRef.current = null;
    setMode("idle");
    setElapsed(0);
    onClear?.();
  }

  function confirmUse() {
    if (!finalBlobRef.current || !mimeRef.current) return;
    onRecorded({
      blob: finalBlobRef.current,
      duration: Math.max(1, Math.round(elapsed)),
      mimeType: mimeRef.current.mime,
      ext: mimeRef.current.ext,
    });
  }

  const isRecording = mode === "recording";
  const isPreview = mode === "preview";
  const isRequesting = mode === "requesting";

  return (
    <div className="rounded-xl border border-white/15 bg-neutral-950/60 p-4">
      {error && (
        <p className="mb-3 rounded-lg bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
          {error}
        </p>
      )}

      {mode === "idle" && (
        <button
          type="button"
          onClick={startRecording}
          className="flex w-full items-center justify-center gap-3 rounded-lg bg-rose-600 px-4 py-3 text-sm text-white transition hover:bg-rose-500"
        >
          <span className="h-3 w-3 rounded-full bg-white" />
          <span>按下开始录音 (最长 {maxDuration} 秒)</span>
        </button>
      )}

      {isRequesting && (
        <p className="py-3 text-center text-sm text-white/70">
          正在请求麦克风权限...
        </p>
      )}

      {isRecording && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500/70" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-500" />
            </span>
            <span className="font-mono text-base text-white">
              {fmtTime(elapsed)}
            </span>
            <span className="text-xs text-white/50">/ {fmtTime(maxDuration)}</span>
          </div>
          <button
            type="button"
            onClick={stopRecording}
            className="rounded-lg bg-white/15 px-4 py-2 text-sm text-white transition hover:bg-white/25"
          >
            停止
          </button>
        </div>
      )}

      {isPreview && recordedUrl && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/60">试听</span>
            <span className="font-mono text-sm text-white/80">
              {fmtTime(Math.round(elapsed))}
            </span>
          </div>
          <audio
            src={recordedUrl}
            controls
            className="w-full [color-scheme:dark]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={discardAndRestart}
              className="flex-1 rounded-lg border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
            >
              重录
            </button>
            <button
              type="button"
              onClick={confirmUse}
              className="flex-1 rounded-lg bg-accent px-4 py-2 text-sm text-white transition hover:bg-accent/90"
            >
              用这段
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
