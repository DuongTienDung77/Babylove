
import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "AI đang phân tích cấu trúc gương mặt của bé...",
  "Đang tái tạo làn da và các chi tiết mềm mại...",
  "Hoàn thiện ánh sáng và màu sắc tự nhiên...",
  "Sắp xong rồi, chờ một chút nhé!",
];

export const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-4 text-center p-6 bg-pink-100/50 rounded-xl">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-pink-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-pink-500 rounded-full animate-spin"></div>
      </div>
      <p className="text-pink-800 font-semibold transition-opacity duration-500">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  );
};
