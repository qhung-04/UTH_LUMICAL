"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square, Trash2 } from "lucide-react";

export function AudioRecorder({
  value,
  onChange,
  folder ="voice",
  maxSeconds = 120,
  label = "Ghi âm lời chúc",
  disabled = false,
}: {
  value?: string | null;
  onChange: (url: string | null) => void;
  folder?: string;
  maxSeconds?: number;
  label?: string;
  disabled?: boolean;
}) {
  const MAX_SECONDS = maxSeconds;
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function upload(blob: Blob) {
    setUploading(true);
    const form = new FormData();
    form.append("file", new File([blob], "loi-chuc.webm", { type: blob.type || "audio/webm" }));
    form.append("folder", folder);
    form.append("kind", "video");

    try {
      const response = await fetch("/api/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) setError(result.message || "Không tải được đoạn ghi âm");
      else onChange(result.data.url);
    } catch {
      setError("Không kết nối được máy chủ");
    } finally {
      setUploading(false);
    }
  }

  async function start() {
    setError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Trình duyệt này không hỗ trợ ghi âm. Bạn có thể tải lên tệp MP3 thay thế.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        upload(new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" }));
      };

      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev + 1 >= MAX_SECONDS) {
            stop();
            return MAX_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setError("Bạn chưa cấp quyền micro cho trình duyệt.");
    }
  }

  function stop() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    recorderRef.current?.stop();
    recorderRef.current = null;
    setRecording(false);
  }

  return (
    <div className={"border border-line p-4" + (disabled ? " opacity-50" : "")}>
      <div className="flex items-center justify-between">
        <p className="field-label mb-0">{label}</p>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="flex items-center gap-1 spec text-brand hover:underline"
          >
            <Trash2 size={11} />
            Gỡ
          </button>
        )}
      </div>

      {value && <audio src={value} controls className="mt-3 w-full" />}

      <div className="mt-3 flex items-center gap-3">
        {recording ? (
          <button type="button" onClick={stop} className="btn btn-dark btn-sm">
            <Square size={13} />
            Dừng ghi
          </button>
        ) : (
          <button type="button" onClick={start} disabled={uploading || disabled} className="btn btn-brand btn-sm">
            {uploading ? <Loader2 size={13} className="animate-spin" /> : <Mic size={13} />}
            {uploading ? "Đang lưu…" : value ? "Ghi lại" : "Bắt đầu ghi"}
          </button>
        )}

        {recording && (
          <span className="flex items-center gap-2 spec text-brand">
            <span className="h-2 w-2 rounded-full bg-brand animate-soft-pulse" />
            {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")} /{" "}
            {String(Math.floor(MAX_SECONDS / 60)).padStart(2, "0")}:{String(MAX_SECONDS % 60).padStart(2, "0")}
          </span>
        )}
      </div>

      {error ? (
        <p className="mt-3 spec text-brand">{error}</p>
      ) : (
        <p className="mt-3 spec text-muted">Tối đa {MAX_SECONDS} giây</p>
      )}
    </div>
  );
}
