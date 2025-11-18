
import React, { useState } from 'react';
import { KeyIcon, LockIcon, TrashIcon, XIcon } from './Icons';

interface ApiKeyManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentApiKey: string;
  onSave: (newKey: string) => void;
  onDelete: () => void;
}

const maskApiKey = (key: string): string => {
    if (!key || key.length < 10) return '***';
    return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`;
}

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ isOpen, onClose, currentApiKey, onSave, onDelete }) => {
  const [newKey, setNewKey] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) {
    return null;
  }

  const handleSaveClick = () => {
    if (newKey.trim().length < 10) {
      setError('Vui lòng nhập API key hợp lệ.');
      return;
    }
    setError('');
    onSave(newKey);
    setNewKey('');
  };
  
  const handleDeleteClick = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa API key hiện tại không? Thao tác này sẽ đưa bạn về màn hình nhập key ban đầu.')) {
        onDelete();
    }
  }

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
        aria-modal="true"
        role="dialog"
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col animate-fade-in border-2 border-pink-100 overflow-hidden">
        <header className="p-4 flex justify-between items-center border-b border-gray-200">
            <div className="flex items-center gap-3">
                <KeyIcon className="h-6 w-6 text-pink-600" />
                <h2 className="text-xl font-bold text-pink-800">Quản lý API Key</h2>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100" aria-label="Đóng">
                <XIcon />
            </button>
        </header>

        <div className="p-6 space-y-6">
            <div>
                <h3 className="font-semibold text-gray-700 mb-2">API Key hiện tại</h3>
                {currentApiKey ? (
                    <div className="flex items-center justify-between bg-gray-100 p-3 rounded-lg">
                        <div className="flex items-center gap-2 font-mono text-gray-600">
                            <LockIcon />
                            <span>{maskApiKey(currentApiKey)}</span>
                        </div>
                        <button 
                            onClick={handleDeleteClick}
                            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 font-semibold transition-colors"
                            aria-label="Xóa API key hiện tại"
                        >
                            <TrashIcon />
                            Xóa
                        </button>
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm bg-gray-100 p-3 rounded-lg">Chưa có API key nào được lưu.</p>
                )}
            </div>
            
            <div className="border-t border-gray-200 pt-6">
                <h3 className="font-semibold text-gray-700 mb-2">Cập nhật hoặc thêm API Key mới</h3>
                 <p className="mt-2 text-sm text-gray-600 mb-4">
                    Lấy khóa của bạn từ <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline font-semibold">Google AI Studio</a>.
                </p>
                <div className="space-y-2">
                    <input
                        type="password"
                        value={newKey}
                        onChange={(e) => setNewKey(e.target.value)}
                        placeholder="Nhập API key mới tại đây"
                        className="w-full px-4 py-3 border-2 border-pink-200 rounded-lg focus:ring-pink-500 focus:border-pink-500 transition"
                        aria-label="New API Key Input"
                    />
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                </div>
            </div>
        </div>

        <footer className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
             <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-200 text-gray-800 font-bold rounded-lg hover:bg-gray-300 transition-colors"
            >
                Hủy
            </button>
            <button
                onClick={handleSaveClick}
                disabled={!newKey.trim()}
                className="px-6 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
                Lưu thay đổi
            </button>
        </footer>
      </div>
    </div>
  );
};
