
import React, { useRef } from 'react';
import { UserIcon, PlusIcon, XIcon } from './Icons';

interface ParentImageUploaderProps {
  label: string;
  onImageChange: (file: File | null) => void;
  previewUrl: string | null;
}

export const ParentImageUploader: React.FC<ParentImageUploaderProps> = ({ label, onImageChange, previewUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files ? event.target.files[0] : null;
    onImageChange(file);
    event.target.value = ''; // Reset input to allow re-uploading the same file
  };

  const handleAreaClick = () => {
    if (!previewUrl) {
      fileInputRef.current?.click();
    }
  };
  
  const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onImageChange(null);
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        className="w-24 h-24 border-2 border-dashed border-pink-300 rounded-xl flex items-center justify-center text-center cursor-pointer hover:border-pink-500 hover:bg-pink-50 transition-colors duration-300 relative overflow-hidden group bg-white"
        onClick={handleAreaClick}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
        {previewUrl ? (
          <>
            <img src={previewUrl} alt={`${label} preview`} className="w-full h-full object-cover" />
            <button
                onClick={handleClear}
                aria-label={`Xóa ảnh ${label}`}
                className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <XIcon />
            </button>
          </>
        ) : (
          <div className="text-gray-400 flex flex-col items-center gap-1">
            <UserIcon />
            <PlusIcon />
          </div>
        )}
      </div>
      <p className="font-semibold text-pink-800 text-sm">{label}</p>
    </div>
  );
};
