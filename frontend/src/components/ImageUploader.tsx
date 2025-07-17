"use client";

import { useRef, useState } from "react";

interface Props {
  onUpload: (file: File) => void;
  disabled?: boolean;
}

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/heic"];

export default function ImageUploader({ onUpload, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  function handleFile(file: File) {
    if (!ACCEPTED.includes(file.type)) {
      alert("JPG, PNG, WEBP, HEIC 형식만 지원합니다.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onUpload(file);
  }

  return (
    <div
      className={`upload-zone relative flex flex-col items-center justify-center w-full h-64 select-none
        ${dragging ? "drag-over" : ""}
        ${disabled ? "opacity-50 pointer-events-none" : ""}
      `}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f) handleFile(f);
      }}
    >
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="미리보기"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ borderRadius: 18 }} />
      ) : (
        <div className="flex flex-col items-center gap-4 pointer-events-none select-none">
          {/* 카메라 아이콘 — SVG, 이모지 아님 */}
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.15)" }}>
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-white font-bold text-base">사진을 여기에 올려주세요</p>
            <p className="text-white/60 text-sm mt-1">클릭하거나 드래그</p>
          </div>
          <span className="label-sm text-white/40">JPG · PNG · WEBP · HEIC</span>
        </div>
      )}

      <input ref={inputRef} type="file" accept={ACCEPTED.join(",")}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        className="hidden" />
    </div>
  );
}
