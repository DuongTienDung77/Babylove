
import React from 'react';
import type { HistoryItem } from '../App';
import { TrashIcon, XIcon } from './Icons';

interface HistoryProps {
    items: HistoryItem[];
    onSelect: (item: HistoryItem) => void;
    onClear: () => void;
    onDeleteItem: (id: number) => void;
}

const gestationalWeekMap = {
    '18w': '18 Tuần',
    '22w': '22 Tuần',
    '28w': '28 Tuần',
    '32w': '32 Tuần',
};

const targetAgeMap = {
    'newborn': 'Sơ sinh',
    '1 month': '1 tháng',
    '5 months': '5 tháng',
    '8 months': '8 tháng',
    '1 year': '1 tuổi',
    '3 years': '3 tuổi',
    '5 years': '5 tuổi',
};

const genderMap = {
    'boy': 'Bé trai',
    'girl': 'Bé gái',
};

const ethnicityMap = {
    'auto': 'Tự động',
    'asian': 'Châu Á',
    'caucasian': 'Châu Âu / Mỹ',
};

export const History: React.FC<HistoryProps> = ({ items, onSelect, onClear, onDeleteItem }) => {
    if (items.length === 0) {
        return null; // Don't render anything if there's no history
    }

    return (
        <div className="mt-12 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-pink-800">Lịch sử tạo ảnh</h2>
                <button 
                    onClick={onClear} 
                    className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 font-semibold transition-colors"
                    aria-label="Xóa lịch sử"
                >
                    <TrashIcon />
                    Xóa tất cả
                </button>
            </div>
            <div className="grid grid-cols-1 gap-4">
                {items.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => onSelect(item)}
                        className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg hover:border-pink-400 border border-transparent transition-all duration-300 cursor-pointer flex items-center gap-4 relative group"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter') onSelect(item)}}
                    >
                        <div className="flex-shrink-0 grid grid-cols-2 gap-1.5 w-40">
                             <img src={item.ultrasoundImage} alt="Ảnh siêu âm thu nhỏ" className="w-full aspect-square object-cover rounded-md bg-gray-100" />
                            <img src={item.generatedImage} alt="Ảnh bé được tạo thu nhỏ" className="w-full aspect-square object-cover rounded-md bg-gray-100" />
                            {item.fatherImage && <img src={item.fatherImage} alt="Ảnh cha thu nhỏ" className="w-full aspect-square object-cover rounded-md bg-gray-100" />}
                            {item.motherImage && <img src={item.motherImage} alt="Ảnh mẹ thu nhỏ" className="w-full aspect-square object-cover rounded-md bg-gray-100" />}
                        </div>
                        <div className="flex-1 text-sm text-gray-600 space-y-1">
                            <p><strong>Giới tính:</strong> {genderMap[item.settings.gender]}</p>
                            <p><strong>Độ tuổi:</strong> {targetAgeMap[item.settings.targetAge]}</p>
                            <p><strong>Tuần thai:</strong> {gestationalWeekMap[item.settings.gestationalWeek]}</p>
                            {item.settings.ethnicity && item.settings.ethnicity !== 'auto' && <p><strong>Sắc tộc:</strong> {ethnicityMap[item.settings.ethnicity]}</p>}
                            {item.settings.skinTone && <p className="truncate"><strong>Tone da:</strong> {item.settings.skinTone}</p>}
                        </div>
                         <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onDeleteItem(item.id);
                            }}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-gray-200 text-gray-500 hover:bg-red-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            aria-label="Xóa mục này"
                        >
                            <XIcon />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
