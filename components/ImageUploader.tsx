
import React, { useRef } from 'react';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  onImageChange: (file: File | null) => void;
  previewUrl: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageChange, previewUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files ? event.target.files[0] : null;
    onImageChange(file);
  };

  const handleAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      className="w-full h-64 border-2 border-dashed border-pink-300 rounded-xl flex items-center justify-center text-center cursor-pointer hover:border-pink-500 hover:bg-pink-50 transition-colors duration-300 relative overflow-hidden"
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
        <img src={previewUrl} alt="Xem trước siêu âm" className="w-full h-full object-contain" />
      ) : (
        <div className="text-gray-500 flex flex-col items-center gap-2">
          <UploadIcon />
          <p className="font-semibold">Nhấn để tải lên ảnh siêu âm 3D/4D</p>
          <p className="text-sm">Hoặc kéo và thả ảnh vào đây</p>
        </div>
      )}
    </div>
  );
};
