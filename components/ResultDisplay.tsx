
import React, { useState } from 'react';
import { DownloadIcon, ResetIcon, SpinnerIcon, RedoIcon } from './Icons';
import { targetAgeOptions, AspectRatio } from '../App';

type AgedOptions = Exclude<keyof typeof targetAgeOptions, 'newborn'>;

interface ResultDisplayProps {
  ultrasoundImage: string;
  newbornImage: string | null;
  agedImage: string | null;
  isAging: boolean;
  isGeneratingNewborn: boolean;
  currentAged: AgedOptions | null;
  onAgeSimulate: (targetAge: AgedOptions) => void;
  onRegenerateNewborn: () => void;
  aspectRatio: AspectRatio;
}

interface ControlSliderProps {
    label: string;
    value: number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    min?: number;
    max?: number;
}

const ControlSlider: React.FC<ControlSliderProps> = ({ label, value, onChange, min = 0, max = 200 }) => (
    <div className="flex flex-col space-y-1">
        <div className="flex justify-between text-sm text-pink-800">
            <label htmlFor={label} className="font-semibold">{label}</label>
            <span>{value}%</span>
        </div>
        <input
            id={label}
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={onChange}
            className="w-full h-2 bg-pink-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
        />
    </div>
);


export const ResultDisplay: React.FC<ResultDisplayProps> = ({ ultrasoundImage, newbornImage, agedImage, isAging, isGeneratingNewborn, currentAged, onAgeSimulate, onRegenerateNewborn, aspectRatio }) => {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);

  if (!newbornImage) return null;

  const imageStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`,
  };

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
  };
  
  const handleDownloadEdited = () => {
    const finalImage = agedImage || newbornImage;
    if (!finalImage) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = finalImage;
    img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            ctx.filter = imageStyle.filter;
            ctx.drawImage(img, 0, 0);

            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = `babyai-image-edited-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };
    img.onerror = () => {
        handleSimpleDownload(finalImage, 'edited');
    };
  };

  const handleSimpleDownload = (imageUrl: string, name: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `babyai-image-${name}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
    
  const getAspectRatioClass = (ratio: string) => `aspect-[${ratio.replace(':', '/')}]`;

  interface ImageFrameProps {
      src: string;
      title: string;
      aspectRatio?: string;
      children?: React.ReactNode;
  }

  const ImageFrame: React.FC<ImageFrameProps> = ({ src, title, aspectRatio = '1/1', children }) => (
    <div className="w-full flex flex-col items-center">
        <h3 className="text-lg font-bold text-pink-700 mb-2">{title}</h3>
        <div className={`relative w-full ${getAspectRatioClass(aspectRatio)} rounded-xl shadow-lg overflow-hidden border-4 border-white`}>
            <img src={src} alt={title} className="w-full h-full object-cover" />
            {children}
        </div>
    </div>
  );
    
  return (
    <div className="animate-fade-in mt-8">
      <h2 className="text-2xl font-bold text-center text-pink-800 mb-6">Đây là kết quả!</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-start">
        
        <ImageFrame src={ultrasoundImage} title="Ảnh Siêu Âm" aspectRatio="1:1" />
        
        <ImageFrame src={newbornImage} title="Ảnh Em Bé Sơ Sinh" aspectRatio={aspectRatio}>
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
                 <button
                    onClick={onRegenerateNewborn}
                    disabled={isGeneratingNewborn || isAging}
                    aria-label="Tạo lại ảnh sơ sinh"
                    className="bg-white/80 text-pink-600 p-3 rounded-full shadow-md hover:bg-white hover:scale-110 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                >
                    {isGeneratingNewborn ? <SpinnerIcon className="h-6 w-6" /> : <RedoIcon />}
                </button>
                <button
                    onClick={() => handleSimpleDownload(newbornImage, 'newborn')}
                    aria-label="Tải ảnh sơ sinh xuống"
                    className="bg-white/80 text-pink-600 p-3 rounded-full shadow-md hover:bg-white hover:scale-110 transition-all duration-200"
                >
                    <DownloadIcon />
                </button>
            </div>
        </ImageFrame>
        
        {/* Age Simulation Panel */}
        <div className="w-full flex flex-col items-center space-y-4 md:col-span-2 lg:col-span-1">
            <h3 className="text-lg font-bold text-pink-700 mb-0 text-center">Mô phỏng khi lớn</h3>
            <div className={`relative w-full ${getAspectRatioClass(aspectRatio)} rounded-xl shadow-lg overflow-hidden border-4 border-white bg-pink-50 flex items-center justify-center text-pink-700`}>
                {isAging ? (
                    <div className="flex flex-col items-center gap-2">
                        <SpinnerIcon />
                        <span>Đang mô phỏng...</span>
                    </div>
                ) : agedImage ? (
                    <>
                        <img src={agedImage} alt="Ảnh Mô Phỏng" className="w-full h-full object-cover" style={imageStyle} />
                         <div className="absolute bottom-3 right-3 flex items-center gap-2">
                            <button
                                onClick={handleDownloadEdited}
                                aria-label="Tải ảnh đã chỉnh sửa"
                                className="bg-white/80 text-pink-600 p-3 rounded-full shadow-md hover:bg-white hover:scale-110 transition-all duration-200"
                            >
                                <DownloadIcon />
                            </button>
                        </div>
                    </>
                ) : (
                    <p className="p-4 text-center">Chọn một độ tuổi ở dưới để xem mô phỏng.</p>
                )}
            </div>

            <div className="bg-white p-4 rounded-xl shadow-md border border-pink-100 space-y-3 w-full">
                <h4 className="font-bold text-pink-700">Mô phỏng bé khi lớn hơn</h4>
                <div className="flex flex-wrap gap-2">
                    {(Object.keys(targetAgeOptions) as Array<keyof typeof targetAgeOptions>)
                        .filter(age => age !== 'newborn')
                        .map(age => (
                            <button
                              key={age}
                              onClick={() => onAgeSimulate(age as AgedOptions)}
                              disabled={isAging}
                              className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-wait text-xs sm:text-sm ${
                                currentAged === age
                                    ? 'bg-pink-500 text-white shadow'
                                    : 'bg-pink-100 text-pink-800 hover:bg-pink-200'
                              }`}
                            >
                                {targetAgeOptions[age]}
                            </button>
                        ))
                    }
                </div>
                 {agedImage && !isAging && currentAged && (
                  <div className="pt-2">
                    <button
                        onClick={() => onAgeSimulate(currentAged)}
                        disabled={isAging}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-wait text-sm bg-pink-100 text-pink-800 hover:bg-pink-200"
                    >
                        <RedoIcon className="h-5 w-5" />
                        Tạo lại ảnh {targetAgeOptions[currentAged]}
                    </button>
                  </div>
                )}
            </div>

            {agedImage && !isAging && (
                <div className="bg-white p-4 rounded-xl shadow-md border border-pink-100 space-y-4 w-full">
                    <div className="flex justify-between items-center">
                        <h4 className="font-bold text-pink-700">Tinh chỉnh ảnh mô phỏng</h4>
                        <button 
                            onClick={handleReset}
                            className="flex items-center gap-2 text-sm text-gray-600 hover:text-pink-600 font-semibold transition-colors"
                            aria-label="Đặt lại các điều chỉnh"
                        >
                            <ResetIcon />
                            Reset
                        </button>
                    </div>
                    <ControlSlider
                        label="Độ sáng"
                        value={brightness}
                        onChange={(e) => setBrightness(Number(e.target.value))}
                    />
                    <ControlSlider
                        label="Tương phản"
                        value={contrast}
                        onChange={(e) => setContrast(Number(e.target.value))}
                    />
                    <ControlSlider
                        label="Bão hòa"
                        value={saturation}
                        onChange={(e) => setSaturation(Number(e.target.value))}
                    />
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const style = document.createElement('style');
style.innerHTML = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fadeIn 0.8s ease-in-out forwards;
  }
`;
document.head.appendChild(style);
