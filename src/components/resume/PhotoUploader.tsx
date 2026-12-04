import React, { useRef, useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { processUploadedPhoto } from '../../lib/resume/storage';
import {
  Camera,
  Trash2,
  Eye,
  EyeOff,
  ZoomIn,
  MoveHorizontal,
  MoveVertical,
  SlidersHorizontal,
} from 'lucide-react';

export const PhotoUploader: React.FC = () => {
  const personal = useResumeStore((s) => s.resume.personal);
  const photoSettings = useResumeStore((s) => s.resume.photoSettings);
  const updatePersonal = useResumeStore((s) => s.updatePersonal);
  const updatePhotoSettings = useResumeStore((s) => s.updatePhotoSettings);
  const removePhoto = useResumeStore((s) => s.removePhoto);
  const addToast = useResumeStore((s) => s.addToast);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPositionControls, setShowPositionControls] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const dataUrl = await processUploadedPhoto(file);
      updatePersonal({ photo: dataUrl });
      updatePhotoSettings({ visible: true });
      addToast({
        type: 'success',
        title: 'Photo Uploaded',
        description: 'Your portrait is now active in the live resume preview and PDF.',
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not process the selected photo.';
      setErrorMessage(message);
      addToast({
        type: 'error',
        title: 'Upload Failed',
        description: message,
      });
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="pb-4 border-b border-slate-100 dark:border-[#243049] space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Portrait Thumbnail Preview */}
          <div
            className="relative w-14 h-14 bg-slate-50 dark:bg-[#18223A] border border-slate-200/90 dark:border-[#243049] overflow-hidden shrink-0 flex items-center justify-center text-slate-400 dark:text-slate-500"
            style={{
              borderRadius:
                photoSettings.shape === 'circle'
                  ? '9999px'
                  : photoSettings.shape === 'rounded'
                    ? '12px'
                    : '4px',
            }}
          >
            {personal.photo ? (
              <img
                src={personal.photo}
                alt="Uploaded profile preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{
                  transform: `scale(${photoSettings.zoom || 1}) translate(${
                    photoSettings.offsetX || 0
                  }%, ${photoSettings.offsetY || 0}%)`,
                }}
              />
            ) : (
              <Camera className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            )}
          </div>

          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span className="text-xs font-semibold text-slate-900 dark:text-[#F1F5F9]">Profile Portrait</span>
              <span className="text-[11px] text-slate-400 dark:text-slate-400">· JPG, PNG, WebP</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-[#CBD5E1] leading-relaxed">
              Automatically sized for crisp PDF output and local browser storage.
            </p>
          </div>
        </div>

        {/* Upload Button */}
        <div className="shrink-0">
          <input
            ref={fileInputRef}
            id="profile-photo-upload-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Upload Profile Photo"
          />
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isProcessing ? 'Processing...' : personal.photo ? 'Change Photo' : 'Upload Photo'}
          </button>
        </div>
      </div>

      {errorMessage && (
        <p className="text-xs font-medium text-[#E03131] dark:text-[#FF6B6B]" role="alert">
          {errorMessage}
        </p>
      )}

      {/* Photo Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Show / Hide Toggle */}
          <button
            type="button"
            onClick={() => updatePhotoSettings({ visible: !photoSettings.visible })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              photoSettings.visible
                ? 'bg-slate-100 dark:bg-[#18223A] text-slate-800 dark:text-[#F1F5F9]'
                : 'bg-slate-100/60 dark:bg-[#18223A]/60 text-slate-500 dark:text-[#CBD5E1]'
            }`}
            aria-pressed={photoSettings.visible}
          >
            {photoSettings.visible ? (
              <>
                <Eye className="w-3.5 h-3.5 text-slate-700 dark:text-[#CBD5E1]" />
                <span>Photo Visible</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                <span>Photo Hidden</span>
              </>
            )}
          </button>

          {/* Shape Selector */}
          <div className="inline-flex items-center bg-slate-100 dark:bg-[#18223A] p-0.5 rounded-lg">
            {(['circle', 'rounded', 'square'] as const).map((shapeOption) => (
              <button
                key={shapeOption}
                type="button"
                onClick={() => updatePhotoSettings({ shape: shapeOption })}
                className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  photoSettings.shape === shapeOption
                    ? 'bg-white dark:bg-[#121A2E] text-slate-950 dark:text-[#F1F5F9] shadow-2xs'
                    : 'text-slate-600 dark:text-[#CBD5E1] hover:text-slate-900 dark:hover:text-[#F1F5F9]'
                }`}
              >
                {shapeOption}
              </button>
            ))}
          </div>

          {personal.photo && (
            <button
              type="button"
              onClick={() => setShowPositionControls((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showPositionControls
                  ? 'bg-[#3B5BDB] text-white dark:bg-[#748FFC] dark:text-[#0B1020]'
                  : 'bg-slate-100 dark:bg-[#18223A] text-slate-700 dark:text-[#CBD5E1] hover:bg-slate-200/70 dark:hover:bg-[#243049]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Crop &amp; Position</span>
            </button>
          )}
        </div>

        {personal.photo && (
          <button
            type="button"
            onClick={removePhoto}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-[#E03131] dark:text-[#FF6B6B] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {/* Expandable Zoom & Pan Controls */}
      {personal.photo && showPositionControls && (
        <div className="pt-3 border-t border-slate-100 dark:border-[#243049] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1 text-xs">
            <span className="flex items-center justify-between font-medium text-slate-700 dark:text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1">
                <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
                Zoom
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {Math.round((photoSettings.zoom || 1) * 100)}%
              </span>
            </span>
            <input
              type="range"
              min="1"
              max="2.2"
              step="0.05"
              value={photoSettings.zoom || 1}
              onChange={(e) => updatePhotoSettings({ zoom: parseFloat(e.target.value) })}
              className="w-full accent-[#3B5BDB] dark:accent-[#748FFC] cursor-pointer"
            />
          </label>

          <label className="space-y-1 text-xs">
            <span className="flex items-center justify-between font-medium text-slate-700 dark:text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1">
                <MoveHorizontal className="w-3.5 h-3.5 text-slate-400" />
                Horizontal
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{photoSettings.offsetX || 0}%</span>
            </span>
            <input
              type="range"
              min="-35"
              max="35"
              step="1"
              value={photoSettings.offsetX || 0}
              onChange={(e) => updatePhotoSettings({ offsetX: parseInt(e.target.value, 10) })}
              className="w-full accent-[#3B5BDB] dark:accent-[#748FFC] cursor-pointer"
            />
          </label>

          <label className="space-y-1 text-xs">
            <span className="flex items-center justify-between font-medium text-slate-700 dark:text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1">
                <MoveVertical className="w-3.5 h-3.5 text-slate-400" />
                Vertical
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{photoSettings.offsetY || 0}%</span>
            </span>
            <input
              type="range"
              min="-35"
              max="35"
              step="1"
              value={photoSettings.offsetY || 0}
              onChange={(e) => updatePhotoSettings({ offsetY: parseInt(e.target.value, 10) })}
              className="w-full accent-[#3B5BDB] dark:accent-[#748FFC] cursor-pointer"
            />
          </label>
        </div>
      )}
    </div>
  );
};
