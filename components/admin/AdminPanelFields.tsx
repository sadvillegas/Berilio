import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { ICON_OPTIONS, getIconByName } from '../../utils/iconMap';

export const SectionHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div className="mb-6">
    <h3 className="text-brand-teal font-mono text-xs uppercase tracking-widest mb-1">{title}</h3>
    <p className="text-brand-gunmetal text-xs font-mono">{subtitle}</p>
  </div>
);

interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  icon?: React.ReactNode;
  placeholder?: string;
}

export const Input: React.FC<InputProps> = ({ label, value, onChange, className = "", icon, placeholder }) => (
  <div className={className}>
    <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">{label}</label>
    <div className="relative group">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all placeholder:text-brand-gunmetal"
      />
      {icon && <div className="absolute right-3 top-3 text-brand-gunmetal group-focus-within:text-brand-teal transition-colors">{icon}</div>}
    </div>
  </div>
);

interface TextAreaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({ label, value, onChange, className = "" }) => (
  <div className={className}>
    <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">{label}</label>
    <textarea
      rows={3}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all resize-none placeholder:text-brand-gunmetal"
    />
  </div>
);

interface IconPickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const IconPicker: React.FC<IconPickerProps> = ({ label, value, onChange, className = "" }) => (
  <div className={className}>
    <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">{label}</label>
    <div className="grid grid-cols-6 gap-2">
      {ICON_OPTIONS.map((option) => {
        const isActive = option.name === value;
        return (
          <button
            type="button"
            key={option.name}
            onClick={() => onChange(option.name)}
            className={`border px-2 py-2 flex items-center justify-center transition-colors ${
              isActive
                ? 'border-brand-teal text-brand-teal bg-brand-teal/10'
                : 'border-brand-gunmetal text-brand-silver hover:border-brand-teal'
            }`}
            title={option.label}
          >
            {getIconByName(option.name, "w-4 h-4")}
          </button>
        );
      })}
    </div>
    <p className="text-[10px] text-brand-gunmetal font-mono mt-2">Selected: {value}</p>
  </div>
);

interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  compact?: boolean;
  allowUrlInput?: boolean;
  onUploadStateChange?: (isUploading: boolean) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  value,
  onChange,
  className = "",
  compact = false,
  allowUrlInput = false,
  onUploadStateChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
      const folder = import.meta.env.VITE_CLOUDINARY_FOLDER;

      setUploadError(null);

      if (!cloudName || !uploadPreset) {
        setUploadError('Missing Cloudinary config.');
        return;
      }

      setIsUploading(true);
      onUploadStateChange?.(true);

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);
        if (folder) {
          formData.append('folder', folder);
        }

        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({}));
          throw new Error(error?.error?.message || 'Upload failed.');
        }

        const data = await response.json();
        if (data.secure_url) {
          onChange(data.secure_url);
        } else {
          throw new Error('Upload failed.');
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Upload failed.';
        setUploadError(message);
        if (import.meta.env.DEV) {
          console.error('Cloudinary upload failed:', error);
        }
      } finally {
        setIsUploading(false);
        onUploadStateChange?.(false);
      }
    }
  };

  return (
    <div className={className}>
      {!compact && <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">{label}</label>}

      <div
        onClick={() => fileInputRef.current?.click()}
        className={`border border-dashed border-brand-gunmetal rounded hover:border-brand-teal transition-all bg-brand-black/50 group cursor-pointer relative overflow-hidden ${compact ? 'aspect-square' : 'p-4'}`}
      >
        {value ? (
          <div className={`relative ${compact ? 'w-full h-full' : ''}`}>
            <div className={`${compact ? 'w-full h-full' : 'aspect-video w-full'} overflow-hidden rounded ${!compact && 'mb-3'} bg-neutral-900 border border-neutral-800 relative`}>
              <img src={value} alt="Preview" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
              {!compact && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-[10px] font-mono text-white">CURRENT_ASSET.JPG</span>
                </div>
              )}
            </div>
            {!compact && (
              <div className="flex gap-2">
                <div
                  className="flex-1 bg-brand-gunmetal text-white text-[10px] uppercase font-mono py-2 px-3 hover:bg-brand-teal transition-colors flex items-center justify-center gap-2 rounded-sm"
                >
                  <Upload className="w-3 h-3" /> Replace Asset
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center h-full py-8 text-brand-silver hover:text-brand-teal"
          >
            <ImageIcon className={`${compact ? 'w-4 h-4' : 'w-8 h-8 mb-2'} opacity-20 group-hover:opacity-100 transition-opacity`} />
            {!compact && <span className="text-[10px] uppercase font-mono tracking-widest">Upload Media</span>}
          </div>
        )}

        {isUploading && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-xs font-mono text-brand-teal">
            Uploading...
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {uploadError && (
        <p className="text-red-400 text-[10px] font-mono mt-2">{uploadError}</p>
      )}

      {allowUrlInput && (
        <div className="mt-3">
          <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Image URL</label>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://..."
            className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all placeholder:text-brand-gunmetal"
          />
        </div>
      )}
    </div>
  );
};
