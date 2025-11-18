
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ParentImageUploader } from './components/ParentImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { Loader } from './components/Loader';
import { History } from './components/History';
import { Disclaimer } from './components/Disclaimer';
import { ApiKeyManager } from './components/ApiKeyManager';
import { generateBabyImage, generateSceneImage } from './services/geminiService';
import { fileToBase64, resizeImage } from './utils/fileUtils';
import { MagicWandIcon, ArrowDownIcon, DownloadIcon, SparklesIcon, RedoIcon, LockIcon } from './components/Icons';

const gestationalWeekOptions = {
    '18w': '18 Tuần',
    '22w': '22 Tuần',
    '28w': '28 Tuần',
    '32w': '32 Tuần',
};

const genderOptions = {
    'boy': 'Bé trai',
    'girl': 'Bé gái',
};

export const targetAgeOptions = {
    'newborn': 'Sơ sinh',
    '1 month': '1 tháng',
    '5 months': '5 tháng',
    '8 months': '8 tháng',
    '1 year': '1 tuổi',
    '3 years': '3 tuổi',
    '5 years': '5 tuổi',
};

const ethnicityOptions = {
    'auto': 'Tự động',
    'asian': 'Châu Á',
    'caucasian': 'Châu Âu / Mỹ',
};

const aspectRatioOptions = {
    '1:1': 'Vuông 1:1',
    '3:4': 'Đứng 3:4',
    '4:3': 'Ngang 4:3',
    '9:16': 'Story 9:16',
    '16:9': 'Rộng 16:9',
};

export type AspectRatio = keyof typeof aspectRatioOptions;

export interface HistoryItem {
  id: number;
  ultrasoundImage: string;
  fatherImage?: string;
  motherImage?: string;
  generatedImage: string;
  settings: {
    gestationalWeek: keyof typeof gestationalWeekOptions;
    targetAge: keyof typeof targetAgeOptions;
    skinTone: string;
    gender: keyof typeof genderOptions;
    parentalInfluence: number;
    ethnicity: keyof typeof ethnicityOptions;
    aspectRatio: AspectRatio;
  };
}

type AgedOptions = Exclude<keyof typeof targetAgeOptions, 'newborn'>;

const ApiKeyPrompt = ({ onSubmit }) => {
    const [inputKey, setInputKey] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputKey.trim().length < 10) {
            setError('Please enter a valid API key.');
            return;
        }
        setError('');
        onSubmit(inputKey);
    };

    return (
        <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center animate-fade-in">
                <div className="inline-flex items-center justify-center bg-pink-100 rounded-full p-3 mb-4">
                    <LockIcon />
                </div>
                <h2 className="text-2xl font-bold text-pink-800">Nhập API Key của bạn</h2>
                <p className="mt-2 text-gray-600">
                    Để sử dụng ứng dụng, bạn cần cung cấp khóa API Google AI của riêng mình.
                </p>
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <input
                        type="password"
                        value={inputKey}
                        onChange={(e) => setInputKey(e.target.value)}
                        placeholder="Nhập API key của bạn tại đây"
                        className="w-full px-4 py-3 border-2 border-pink-200 rounded-lg focus:ring-pink-500 focus:border-pink-500 transition"
                        aria-label="API Key Input"
                    />
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button
                        type="submit"
                        className="w-full px-8 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    >
                        Lưu và Tiếp tục
                    </button>
                </form>
                <p className="mt-4 text-xs text-gray-500">
                    Khóa của bạn được lưu trữ trong bộ nhớ cục bộ của trình duyệt. Lấy khóa của bạn từ <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline font-semibold">Google AI Studio</a>.
                </p>
            </div>
        </div>
    );
};


const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [isKeySet, setIsKeySet] = useState<boolean>(false);
  const [isApiKeyManagerOpen, setIsApiKeyManagerOpen] = useState<boolean>(false);

  const [isDisclaimerAccepted, setIsDisclaimerAccepted] = useState(false);
  const [ultrasoundFile, setUltrasoundFile] = useState<File | null>(null);
  const [ultrasoundPreview, setUltrasoundPreview] = useState<string | null>(null);
  
  const [fatherFile, setFatherFile] = useState<File | null>(null);
  const [fatherPreview, setFatherPreview] = useState<string | null>(null);
  const [motherFile, setMotherFile] = useState<File | null>(null);
  const [motherPreview, setMotherPreview] = useState<string | null>(null);

  const [newbornImage, setNewbornImage] = useState<string | null>(null);
  const [agedImage, setAgedImage] = useState<string | null>(null);
  const [currentAged, setCurrentAged] = useState<AgedOptions | null>(null);
  
  const [isGeneratingNewborn, setIsGeneratingNewborn] = useState<boolean>(false);
  const [isAging, setIsAging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [gestationalWeek, setGestationalWeek] = useState<keyof typeof gestationalWeekOptions>('28w');
  const [gender, setGender] = useState<keyof typeof genderOptions>('boy');
  const [ethnicity, setEthnicity] = useState<keyof typeof ethnicityOptions>('auto');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('3:4');
  const [skinTone, setSkinTone] = useState<string>('');
  const [parentalInfluence, setParentalInfluence] = useState<number>(75);

  const [scenePrompt, setScenePrompt] = useState<string>('');
  const [sceneImage, setSceneImage] = useState<string | null>(null);
  const [isGeneratingScene, setIsGeneratingScene] = useState<boolean>(false);
  const [sceneError, setSceneError] = useState<string | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const savedKey = localStorage.getItem('babyai-api-key');
      if (savedKey) {
        setApiKey(savedKey);
        setIsKeySet(true);
      }
      
      const accepted = localStorage.getItem('babyai-disclaimer-accepted') === 'true';
      setIsDisclaimerAccepted(accepted);

      if (accepted) {
        const savedHistory = localStorage.getItem('babyai-history');
        if (savedHistory) {
          setHistory(JSON.parse(savedHistory));
        }
      }
    } catch (e) {
      console.error("Failed to load data from localStorage", e);
      setIsDisclaimerAccepted(false);
      setIsKeySet(false);
    }
  }, []);

  useEffect(() => {
    if (!isDisclaimerAccepted || !isKeySet) return;
    try {
      if (history.length > 0) {
        localStorage.setItem('babyai-history', JSON.stringify(history));
      } else {
        localStorage.removeItem('babyai-history');
      }
    } catch (e) {
      console.error("Failed to save history to localStorage", e);
       if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
         setError("Lỗi: Bộ nhớ lưu trữ lịch sử đã đầy. Vui lòng xóa bớt lịch sử.");
       }
    }
  }, [history, isDisclaimerAccepted, isKeySet]);

  const handleApiKeySubmit = (key: string) => {
    if (key.trim()) {
      setApiKey(key);
      localStorage.setItem('babyai-api-key', key);
      setIsKeySet(true);
    }
  };

  const handleOpenApiKeyManager = () => setIsApiKeyManagerOpen(true);
  const handleCloseApiKeyManager = () => setIsApiKeyManagerOpen(false);

  const handleSaveApiKeyFromManager = (key: string) => {
    if (key.trim()) {
      setApiKey(key);
      localStorage.setItem('babyai-api-key', key);
      setIsKeySet(true);
      setIsApiKeyManagerOpen(false);
    }
  };

  const handleDeleteApiKey = () => {
    setApiKey('');
    localStorage.removeItem('babyai-api-key');
    setIsKeySet(false);
    setIsApiKeyManagerOpen(false);
  };

  const handleAcceptDisclaimer = () => {
    try {
      localStorage.setItem('babyai-disclaimer-accepted', 'true');
    } catch (e) {
      console.error("Failed to save disclaimer acceptance to localStorage", e);
    }
    setIsDisclaimerAccepted(true);
  };

  const handleImageChange = (file: File | null) => {
    setUltrasoundFile(file);
    setNewbornImage(null);
    setAgedImage(null);
    setCurrentAged(null);
    setError(null);
    setFatherFile(null);
    setFatherPreview(null);
    setMotherFile(null);
    setMotherPreview(null);
    setSceneImage(null);
    setScenePrompt('');
    setSceneError(null);
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setUltrasoundPreview(previewUrl);
    } else {
      setUltrasoundPreview(null);
    }
  };

  const createChangeHandler = (setFile: (f: File | null) => void, setPreview: (p: string | null) => void) => {
    return (file: File | null) => {
        setFile(file);
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            setPreview(previewUrl);
        } else {
            setPreview(null);
        }
    }
  }

  const handleFatherImageChange = createChangeHandler(setFatherFile, setFatherPreview);
  const handleMotherImageChange = createChangeHandler(setMotherFile, setMotherPreview);

  const handleGenerateNewbornClick = useCallback(async () => {
    if (!ultrasoundFile || !ultrasoundPreview) {
      setError('Vui lòng tải lên một ảnh siêu âm trước.');
      return;
    }
    if (!apiKey) {
      setError('API Key is missing. Please set it first.');
      setIsKeySet(false);
      return;
    }

    setIsGeneratingNewborn(true);
    setError(null);
    setNewbornImage(null);
    setAgedImage(null);
    setCurrentAged(null);
    setSceneImage(null);

    try {
      const { base64, mimeType } = await fileToBase64(ultrasoundFile);

      const parentImages: { father?: { base64: string, mimeType: string }, mother?: { base64: string, mimeType: string } } = {};
      if (fatherFile) {
        parentImages.father = await fileToBase64(fatherFile);
      }
      if (motherFile) {
        parentImages.mother = await fileToBase64(motherFile);
      }

      const options = { gestationalWeek, targetAge: 'newborn' as const, skinTone, gender, parentalInfluence, ethnicity, aspectRatio };
      const generatedImageData = await generateBabyImage(apiKey, base64, mimeType, options, false, parentImages);
      const fullGeneratedImage = `data:image/png;base64,${generatedImageData}`;
      setNewbornImage(fullGeneratedImage);

      const ultrasoundDataUrl = `data:${mimeType};base64,${base64}`;

      const resizedUltrasound = await resizeImage(ultrasoundDataUrl, 512, 512);
      const resizedGenerated = await resizeImage(fullGeneratedImage, 512, 512);
      const resizedFather = fatherPreview ? await resizeImage(fatherPreview, 256, 256) : undefined;
      const resizedMother = motherPreview ? await resizeImage(motherPreview, 256, 256) : undefined;

      const newHistoryItem: HistoryItem = {
        id: Date.now(),
        ultrasoundImage: resizedUltrasound,
        generatedImage: resizedGenerated,
        fatherImage: resizedFather,
        motherImage: resizedMother,
        settings: options,
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 5));

    } catch (err) {
      console.error(err);
      setError('Đã có lỗi xảy ra trong quá trình tạo ảnh. Vui lòng kiểm tra API Key và thử lại.');
    } finally {
      setIsGeneratingNewborn(false);
    }
  }, [ultrasoundFile, gestationalWeek, skinTone, gender, fatherFile, motherFile, parentalInfluence, ethnicity, aspectRatio, fatherPreview, motherPreview, apiKey]);

  const handleAgeSimulation = useCallback(async (newTargetAge: AgedOptions) => {
    if (!newbornImage || !ultrasoundPreview) {
      setError('Cần có ảnh sơ sinh để mô phỏng.');
      return;
    }
    if (!apiKey) {
      setError('API Key is missing. Please set it first.');
      setIsKeySet(false);
      return;
    }
    
    setIsAging(true);
    setError(null);
    setCurrentAged(newTargetAge);

    try {
        const base64 = newbornImage.split(',')[1];
        const mimeType = newbornImage.match(/:(.*?);/)?.[1] || 'image/png';
        const options = { gestationalWeek, targetAge: newTargetAge, skinTone, gender, parentalInfluence: 75, ethnicity, aspectRatio };

        const generatedImageData = await generateBabyImage(apiKey, base64, mimeType, options, true);
        const fullAgedImage = `data:image/png;base64,${generatedImageData}`;
        setAgedImage(fullAgedImage);
        
        const resizedUltrasound = await resizeImage(ultrasoundPreview, 512, 512);
        const resizedAged = await resizeImage(fullAgedImage, 512, 512);
        const resizedFather = fatherPreview ? await resizeImage(fatherPreview, 256, 256) : undefined;
        const resizedMother = motherPreview ? await resizeImage(motherPreview, 256, 256) : undefined;

        const newHistoryItem: HistoryItem = {
            id: Date.now(),
            ultrasoundImage: resizedUltrasound,
            generatedImage: resizedAged,
            fatherImage: resizedFather,
            motherImage: resizedMother,
            settings: options,
        };
        setHistory(prev => [newHistoryItem, ...prev].slice(0, 5));

    } catch(err) {
        console.error(err);
        setError('Đã có lỗi xảy ra trong quá trình mô phỏng. Vui lòng thử lại.');
    } finally {
        setIsAging(false);
    }
  }, [newbornImage, ultrasoundPreview, gestationalWeek, skinTone, gender, fatherPreview, motherPreview, ethnicity, aspectRatio, apiKey]);

  const handleGenerateScene = useCallback(async () => {
    const finalBabyImage = agedImage || newbornImage;

    if (!finalBabyImage) {
        setSceneError('Cần có ảnh em bé để tạo bối cảnh.');
        return;
    }
    if (!fatherFile && !motherFile) {
        setSceneError('Vui lòng tải lên ít nhất ảnh của Bố hoặc Mẹ.');
        return;
    }
    if (!scenePrompt.trim()) {
        setSceneError('Vui lòng nhập mô tả cho bối cảnh.');
        return;
    }
    if (!apiKey) {
      setError('API Key is missing. Please set it first.');
      setIsKeySet(false);
      return;
    }

    setIsGeneratingScene(true);
    setSceneImage(null);
    setSceneError(null);

    try {
        const babyImage = { base64: finalBabyImage.split(',')[1], mimeType: 'image/png' };

        const parentImages: { father?: { base64: string, mimeType: string }, mother?: { base64: string, mimeType: string } } = {};
        if (fatherFile) {
            parentImages.father = await fileToBase64(fatherFile);
        }
        if (motherFile) {
            parentImages.mother = await fileToBase64(motherFile);
        }

        const sceneImageData = await generateSceneImage(apiKey, babyImage, parentImages, scenePrompt, aspectRatio);
        setSceneImage(`data:image/png;base64,${sceneImageData}`);

    } catch (err) {
        console.error(err);
        setSceneError('Đã xảy ra lỗi khi tạo bối cảnh. Vui lòng thử lại.');
    } finally {
        setIsGeneratingScene(false);
    }
}, [agedImage, newbornImage, fatherFile, motherFile, scenePrompt, aspectRatio, apiKey]);


  const handleHistorySelect = (item: HistoryItem) => {
    setUltrasoundFile(null);
    setFatherFile(null);
    setMotherFile(null);

    setUltrasoundPreview(item.ultrasoundImage);
    setFatherPreview(item.fatherImage || null);
    setMotherPreview(item.motherImage || null);
    
    if (item.settings.targetAge === 'newborn') {
        setNewbornImage(item.generatedImage);
        setAgedImage(null);
        setCurrentAged(null);
    } else {
        setNewbornImage(null); 
        setAgedImage(item.generatedImage);
        setCurrentAged(item.settings.targetAge as AgedOptions);
    }

    setGestationalWeek(item.settings.gestationalWeek);
    setGender(item.settings.gender);
    setSkinTone(item.settings.skinTone);
    setParentalInfluence(item.settings.parentalInfluence || 75);
    setEthnicity(item.settings.ethnicity || 'auto');
    setAspectRatio(item.settings.aspectRatio || '3:4');
    setError(null);
    setSceneImage(null);
    setSceneError(null);
    setScenePrompt('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử không?')) {
      setHistory([]);
      localStorage.removeItem('babyai-history');
    }
  };

  const handleDeleteHistoryItem = (idToDelete: number) => {
      setHistory(prev => {
        const newHistory = prev.filter(item => item.id !== idToDelete);
        if (newHistory.length === 0) {
          localStorage.removeItem('babyai-history');
        }
        return newHistory;
      });
  };

  const handleEthnicityChange = (newEthnicity: keyof typeof ethnicityOptions) => {
    setEthnicity(newEthnicity);
    if (newEthnicity === 'asian') {
      setSkinTone('da vàng sáng, tóc đen');
    } else if (newEthnicity === 'caucasian') {
      setSkinTone('da trắng, tóc hơi nâu');
    } else {
      setSkinTone('');
    }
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

  const SceneImageFrame: React.FC<{src: string, title: string, aspectRatio: string, children?: React.ReactNode}> = ({src, title, aspectRatio, children}) => (
    <div className="w-full flex flex-col items-center">
        <h3 className="text-lg font-bold text-pink-700 mb-2">{title}</h3>
        <div className={`relative w-full max-w-lg ${getAspectRatioClass(aspectRatio)} rounded-xl shadow-lg overflow-hidden border-4 border-white`}>
            <img src={src} alt={title} className="w-full h-full object-cover" />
            {children}
        </div>
    </div>
  );

  const RadioGroup = ({ label, options, selectedValue, onChange }) => (
    <div>
      <h3 className="font-semibold text-pink-800 mb-3">{label}</h3>
      <div className="flex flex-wrap gap-2">
        {Object.entries(options).map(([value, text]) => (
          <label key={value} className={`px-4 py-2 rounded-full cursor-pointer text-sm font-semibold border-2 transition-all duration-200 ${selectedValue === value ? 'bg-pink-500 border-pink-500 text-white shadow' : 'bg-white border-pink-200 text-pink-700 hover:border-pink-400'}`}>
            <input
              type="radio"
              name={label}
              value={value}
              checked={selectedValue === value}
              onChange={(e) => onChange(e.target.value)}
              className="sr-only"
              aria-label={text as string}
            />
            {text as string}
          </label>
        ))}
      </div>
    </div>
  );
  
  if (!isDisclaimerAccepted) {
    return <Disclaimer onAccept={handleAcceptDisclaimer} />;
  }

  if (!isKeySet) {
    return <ApiKeyPrompt onSubmit={handleApiKeySubmit} />;
  }

  return (
    <div className="min-h-screen bg-pink-50 font-sans text-gray-800 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header onChangeApiKey={handleOpenApiKeyManager} />
        <main className="mt-8 bg-white rounded-2xl shadow-lg p-6 md:p-10 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-pink-800">Xem trước gương mặt bé yêu</h2>
            <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
              Tải lên ảnh siêu âm 3D/4D của bạn, AI sẽ tạo ra một bức chân dung sơ sinh chân thực, giữ trọn vẹn nét DNA của bé.
            </p>
          </div>
          
          <ImageUploader onImageChange={handleImageChange} previewUrl={ultrasoundPreview} />

          {ultrasoundPreview && (
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-6 bg-pink-100/50 p-6 rounded-xl border border-pink-200">
                  <RadioGroup 
                    label="1. Chọn giới tính của bé"
                    options={genderOptions}
                    selectedValue={gender}
                    onChange={setGender}
                  />
                  <RadioGroup 
                    label="2. Chọn tuần thai của ảnh siêu âm"
                    options={gestationalWeekOptions}
                    selectedValue={gestationalWeek}
                    onChange={setGestationalWeek}
                  />
                  <div>
                    <h3 className="font-semibold text-pink-800 mb-3">3. Thêm ảnh ba mẹ để AI tham chiếu (tùy chọn)</h3>
                    <p className="text-sm text-gray-600 mb-4">AI sẽ tham khảo các đặc điểm di truyền như màu da, tóc, và các nét đặc trưng của dân tộc để kết quả chân thực hơn.</p>
                    <div className="flex justify-center gap-4 sm:gap-8">
                        <ParentImageUploader label="Ảnh của Bố" onImageChange={handleFatherImageChange} previewUrl={fatherPreview} />
                        <ParentImageUploader label="Ảnh của Mẹ" onImageChange={handleMotherImageChange} previewUrl={motherPreview} />
                    </div>
                    {(fatherPreview || motherPreview) && (
                        <div className="mt-4">
                             <div className="flex justify-between text-sm text-pink-800 mb-1">
                                <label htmlFor="parentalInfluence" className="font-semibold">Mức Độ Tương Đồng Cha Mẹ</label>
                                <span>{parentalInfluence}%</span>
                            </div>
                            <input
                                id="parentalInfluence"
                                type="range"
                                min="50"
                                max="100"
                                value={parentalInfluence}
                                onChange={(e) => setParentalInfluence(Number(e.target.value))}
                                className="w-full h-2 bg-pink-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
                            />
                        </div>
                    )}
                  </div>
                 <RadioGroup
                    label="4. Chọn tỉ lệ khung hình"
                    options={aspectRatioOptions}
                    selectedValue={aspectRatio}
                    onChange={setAspectRatio}
                  />
                 <div>
                    <RadioGroup
                        label="5. Gợi ý sắc tộc (tùy chọn)"
                        options={ethnicityOptions}
                        selectedValue={ethnicity}
                        onChange={handleEthnicityChange}
                    />
                 </div>
                 <div>
                    <h3 className="font-semibold text-pink-800 mb-3">6. Tối ưu tone da (tùy chọn)</h3>
                    <input 
                      type="text"
                      value={skinTone}
                      onChange={(e) => setSkinTone(e.target.value)}
                      placeholder="VD: Ba da vàng sáng, mẹ da trắng" 
                      className="w-full px-4 py-2 border-2 border-pink-200 rounded-lg focus:ring-pink-500 focus:border-pink-500 transition" 
                    />
                </div>
              </div>

            {!newbornImage && (
                <div className="flex flex-col items-center justify-center space-y-4">
                    <ArrowDownIcon />
                    <button
                        onClick={handleGenerateNewbornClick}
                        disabled={isGeneratingNewborn || !ultrasoundFile}
                        className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                        >
                        <MagicWandIcon />
                        {isGeneratingNewborn ? 'Đang tạo ảnh...' : 'Tạo ảnh em bé'}
                    </button>
                </div>
            )}
            </div>
          )}

          {isGeneratingNewborn && <Loader />}
          
          {error && (
            <div className="text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Lỗi!</strong>
              <span className="block sm:inline"> {error}</span>
            </div>
          )}

          {(newbornImage || agedImage) && ultrasoundPreview && (
            <ResultDisplay 
              key={newbornImage || agedImage}
              ultrasoundImage={ultrasoundPreview}
              newbornImage={newbornImage}
              agedImage={agedImage}
              isAging={isAging}
              isGeneratingNewborn={isGeneratingNewborn}
              currentAged={currentAged}
              onAgeSimulate={handleAgeSimulation}
              onRegenerateNewborn={handleGenerateNewbornClick}
              aspectRatio={aspectRatio}
            />
          )}
          
          {newbornImage && (
             <div className="mt-12 space-y-6 p-6 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-100 border border-rose-200 animate-fade-in">
                <div className="text-center">
                    <h2 className="text-2xl md:text-3xl font-bold text-rose-800">Tạo Bối Cảnh Gia Đình</h2>
                    <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
                        Mô tả một khoảnh khắc gia đình bạn mơ ước, AI sẽ vẽ nên bức tranh kỷ niệm đó.
                    </p>
                </div>
                <textarea
                    value={scenePrompt}
                    onChange={(e) => setScenePrompt(e.target.value)}
                    placeholder="Ví dụ: Cả nhà đang đi dạo ở công viên mùa thu, mẹ đang bế bé..."
                    className="w-full px-4 py-3 border-2 border-rose-200 rounded-lg focus:ring-rose-500 focus:border-rose-500 transition text-base"
                    rows={3}
                />
                 <div className="flex justify-center">
                    <button
                        onClick={handleGenerateScene}
                        disabled={isGeneratingScene || (!fatherFile && !motherFile)}
                        className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                    >
                        {sceneImage ? <RedoIcon /> : <SparklesIcon />}
                        {isGeneratingScene ? 'Đang tạo bối cảnh...' : (sceneImage ? 'Tạo lại bối cảnh' : 'Tạo bối cảnh')}
                    </button>
                 </div>
                  {isGeneratingScene && <Loader />}
                   {sceneError && (
                    <div className="text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
                      <strong className="font-bold">Lỗi!</strong>
                      <span className="block sm:inline"> {sceneError}</span>
                    </div>
                  )}
                  {sceneImage && (
                    <div className="mt-6 flex justify-center animate-fade-in">
                        <SceneImageFrame src={sceneImage} title="Khoảnh Khắc Gia Đình" aspectRatio={aspectRatio}>
                             <button
                                onClick={() => handleSimpleDownload(sceneImage, 'scene')}
                                aria-label="Tải ảnh bối cảnh xuống"
                                className="absolute bottom-3 right-3 bg-white/80 text-rose-600 p-3 rounded-full shadow-md hover:bg-white hover:scale-110 transition-all duration-200"
                            >
                                <DownloadIcon />
                            </button>
                        </SceneImageFrame>
                    </div>
                  )}
             </div>
          )}

          <History 
            items={history}
            onSelect={handleHistorySelect}
            onClear={handleClearHistory}
            onDeleteItem={handleDeleteHistoryItem}
          />

        </main>
         <footer className="text-center mt-12 py-8 text-gray-600 text-sm border-t border-pink-200">
            <div className="max-w-2xl mx-auto mb-8 p-6 bg-gradient-to-br from-rose-50 to-pink-100 border border-rose-200 rounded-2xl shadow-sm">
                <h3 className="font-bold text-rose-800 text-base mb-4">
                  HÃY MỜI TÔI 1 LY CAFFE NẾU BẠN THẤY HỮU ÍCH
                </h3>
                <div className="flex items-center justify-center gap-3 my-4">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/25/Logo_MB_new.png" alt="MB Bank Logo" className="h-8 object-contain" />
                    <p>
                        <span className="font-semibold">MB BANK:</span>
                        <span className="text-2xl font-bold text-rose-600 tracking-wider ml-2 bg-white px-3 py-1 rounded-md shadow-inner">
                            0917939111
                        </span>
                    </p>
                </div>
                <div className="space-y-4 mt-6">
                   <div>
                       <p className="mb-2">THAM GIA NHÓM ĐỂ ĐƯỢC HỖ TRỢ MIỄN PHÍ:</p>
                       <a 
                         href="https://zalo.me/g/xxgxqm429" 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="inline-block bg-blue-500 text-white font-bold py-2 px-5 rounded-lg hover:bg-blue-600 transition-colors text-sm shadow"
                       >
                         [ THAM GIA ]
                       </a>
                   </div>
                   <div>
                       <p className="mb-2">Theo dõi FB cá nhân nhận chia sẻ mỗi ngày:</p>
                       <a 
                         href="https://www.facebook.com/share/1BP8N5L87d/" 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="inline-block bg-sky-600 text-white font-bold py-2 px-5 rounded-lg hover:bg-sky-700 transition-colors text-sm shadow"
                       >
                         [ THEO DÕI FB ]
                       </a>
                   </div>
                </div>
              </div>
          <p>© 2025 BabyAI được phát triển bởi Dũng Ai - tạo ra với tình yêu dành cho các bậc cha mẹ.</p>
        </footer>
      </div>
      <ApiKeyManager
        isOpen={isApiKeyManagerOpen}
        onClose={handleCloseApiKeyManager}
        currentApiKey={apiKey}
        onSave={handleSaveApiKeyFromManager}
        onDelete={handleDeleteApiKey}
      />
    </div>
  );
};

export default App;
