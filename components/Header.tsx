
import React from 'react';
import { AdvancedTechIcon, KeyIcon } from './Icons';

const BANNER_IMAGE_URL = 'https://instasize.com/api/image/63d96b0acd1567d11a3be651879229c9b83e05b64b55e2aa5811f1d383361709.jpeg';

interface HeaderProps {
  onChangeApiKey: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onChangeApiKey }) => {
  return (
    <header className="relative w-full bg-pink-600 rounded-2xl shadow-lg overflow-hidden text-white">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: `url('${BANNER_IMAGE_URL}')` }}
        aria-hidden="true"
      />
      
      {/* Pink Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-rose-600/80 via-pink-500/60 to-rose-500/20 z-10" aria-hidden="true"></div>
      
      <div className="relative z-20 flex flex-col items-start p-8 md:p-12 min-h-[400px] justify-center">
        <div className="max-w-xl">
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1 text-xs sm:text-sm">
            <AdvancedTechIcon className="h-6 w-6 text-white"/>
            <span className="font-semibold">Công nghệ AI tiên tiến</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mt-4 leading-tight">
            BabyAI: Siêu âm đến <br/> chân dung
          </h1>
          
          <p className="text-base sm:text-lg mt-4 text-white/90">
            Chuyển đổi hình ảnh siêu âm 3D thành chân dung em bé sơ sinh chân thực bằng công nghệ AI.
          </p>

          <button
            onClick={onChangeApiKey}
            className="mt-8 flex items-center gap-3 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 text-base font-bold shadow-lg hover:bg-white/30 transform hover:scale-105 transition-all duration-300"
            aria-label="Quản lý hoặc thay đổi API Key"
          >
            <KeyIcon className="h-6 w-6" />
            <span>Quản lý API Key</span>
          </button>

        </div>
      </div>
    </header>
  );
};
