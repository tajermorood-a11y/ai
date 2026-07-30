import React, { useState, useRef } from 'react';
import { uploadToCloudinary } from '../services/api';

interface ImageUploaderProps {
  label: string;
  initialUrl?: string;
  onImageUploaded: (url: string) => void;
  onImageRemoved: () => void;
  onError: (msg: string) => void;
  placeholderText?: string;
  recommendedDimensions?: string;
  prefix: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  initialUrl = '',
  onImageUploaded,
  onImageRemoved,
  onError,
  placeholderText = 'اسحب الصورة هنا أو اضغط للرفع',
  recommendedDimensions = 'JPG, PNG, WebP — حتى 5MB',
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(initialUrl);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onError('حجم الصورة يجب أن لا يتجاوز 5 ميغابايت');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreviewUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);

    // Trigger upload immediately to Cloudinary
    performCloudinaryUpload(file);
  };

  const performCloudinaryUpload = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(20);
    try {
      const url = await uploadToCloudinary(file, (progress) => {
        setUploadProgress(progress);
      });
      onImageUploaded(url);
    } catch (err: any) {
      onError(err.message || 'حدث خطأ أثناء رفع الصورة إلى Cloudinary');
      // Reset state on failure
      setPreviewUrl('');
      setSelectedFile(null);
      onImageRemoved();
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setPreviewUrl('');
    setUploadProgress(0);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onImageRemoved();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="mb-5">
      <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1.5 pr-1">
        {label}
      </label>

      <div
        className={`relative border-2 border-dashed rounded-[var(--md-sys-shape-corner-large)] p-6 text-center cursor-pointer transition-all bg-[var(--md-sys-color-surface-container-lowest)] ${
          isDragging
            ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-surface-container)]'
            : 'border-[var(--md-sys-color-outline)] hover:border-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-surface-container)]'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileChange(e.target.files[0]);
            }
          }}
        />

        {previewUrl ? (
          <div className="relative inline-block max-w-full">
            <img
              src={previewUrl}
              alt="Preview"
              className="max-h-44 rounded-[var(--md-sys-shape-corner-medium)] object-cover mx-auto block shadow-md"
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute -top-2 -left-2 bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)] rounded-full w-7 h-7 flex items-center justify-center cursor-pointer shadow-md hover:scale-105 transition-transform"
              title="حذف الصورة"
            >
              <span className="ms-icon text-sm">close</span>
            </button>
          </div>
        ) : (
          <div>
            <div className="text-[var(--md-sys-color-primary)] mb-2 flex justify-center">
              <span className="ms-icon text-4xl">add_a_photo</span>
            </div>
            <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {placeholderText.includes('اضغط للرفع') ? (
                <>
                  اسحب الصورة هنا أو <strong className="text-[var(--md-sys-color-primary)] font-bold">اضغط للرفع</strong>
                </>
              ) : (
                placeholderText
              )}
            </div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)] mt-1 opacity-75">
              {recommendedDimensions}
            </div>
          </div>
        )}
      </div>

      {isUploading && (
        <div className="h-1.5 bg-[var(--md-sys-color-surface-container-highest)] rounded-full mt-2 overflow-hidden">
          <div
            className="h-full bg-[var(--md-sys-color-primary)] transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}
    </div>
  );
};
