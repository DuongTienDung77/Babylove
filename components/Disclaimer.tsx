import React, { useState, useRef } from 'react';
import { ShieldIcon, InfoIcon, LockIcon, HeartIcon, ImageQualityIcon, BrainIcon, CameraIcon, AnalysisIcon, BabyFaceIcon, ProcessIcon } from './Icons';

interface DisclaimerProps {
  onAccept: () => void;
}

const SectionTitle: React.FC<{ icon: React.ReactNode; title: string; subtitle?: string; }> = ({ icon, title, subtitle }) => (
    <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center bg-pink-100 rounded-full p-3 mb-4">
            {icon}
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-pink-800">{title}</h2>
        {subtitle && <p className="mt-2 text-gray-600 max-w-2xl mx-auto">{subtitle}</p>}
    </div>
);

const StepCard: React.FC<{ number: number; icon: React.ReactNode; title: string; children: React.ReactNode; }> = ({ number, icon, title, children }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-blue-500 text-white font-bold rounded-full text-xl shadow -translate-y-2">
            {number}
        </div>
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100 mt-2">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 flex items-center justify-center bg-pink-100 rounded-lg">{icon}</div>
                <h3 className="text-xl font-bold text-gray-800">{title}</h3>
            </div>
            <p className="text-gray-600">{children}</p>
        </div>
    </div>
);

const InfoCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; }> = ({ icon, title, children }) => (
     <div className="flex items-start gap-4 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex-shrink-0 text-blue-500 mt-1">{icon}</div>
        <div>
            <h4 className="font-bold text-gray-800">{title}</h4>
            <p className="text-gray-600 text-sm">{children}</p>
        </div>
    </div>
);

export const Disclaimer: React.FC<DisclaimerProps> = ({ onAccept }) => {
  const [isScrolledToEnd, setIsScrolledToEnd] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (element) {
      const isAtBottom = element.scrollHeight - element.scrollTop <= element.clientHeight + 20; // 20px buffer
      if (isAtBottom && !isScrolledToEnd) {
        setIsScrolledToEnd(true);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-gray-50 rounded-2xl shadow-xl w-full max-w-2xl flex flex-col h-full max-h-[90vh] animate-fade-in border-2 border-pink-100 overflow-hidden">
        
        <header className="p-6 text-center border-b border-gray-200 bg-white">
            <h1 className="text-2xl font-bold text-pink-800">Thông Báo & Hướng Dẫn</h1>
            <p className="text-sm text-gray-500">Vui lòng đọc kỹ trước khi tiếp tục</p>
        </header>

        <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-12 bg-pink-50/20">
            {/* Section 1: How it works */}
            <section>
                <SectionTitle 
                    icon={<ProcessIcon />} 
                    title="Cách hoạt động"
                    subtitle="Công nghệ AI tiên tiến giúp dự đoán chân dung em bé từ hình siêu âm"
                />
                <div className="space-y-6 relative">
                   <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-blue-200"></div>
                   <StepCard number={1} icon={<CameraIcon />} title="Tải lên siêu âm 3D">
                        Chọn hình siêu âm rõ nét của khuôn mặt bé, có thể thêm ảnh bố mẹ để tăng độ chính xác.
                   </StepCard>
                   <StepCard number={2} icon={<AnalysisIcon />} title="AI phân tích và xử lý">
                        Công nghệ deep learning phân tích đặc điểm khuôn mặt từ siêu âm và dữ liệu di truyền.
                   </StepCard>
                   <StepCard number={3} icon={<BabyFaceIcon />} title="Nhận chân dung bé yêu">
                        AI tạo ra chân dung em bé sơ sinh chân thực dựa trên dữ liệu đã phân tích.
                   </StepCard>
                </div>
                <div className="mt-8 bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 text-blue-500 pt-0.5"><BrainIcon /></div>
                        <div>
                            <h4 className="font-bold text-blue-800">Công nghệ Deep Learning</h4>
                            <p className="text-sm text-blue-700">BabyAI sử dụng mô hình AI được huấn luyện trên hàng triệu hình ảnh siêu âm và ảnh em bé sơ sinh, kết hợp với thuật toán di truyền để dự đoán chính xác các đặc điểm khuôn mặt của bé.</p>
                        </div>
                    </div>
                </div>
            </section>
            
            {/* Section 2: Important Info */}
            <section>
                <SectionTitle 
                    icon={<ShieldIcon />} 
                    title="Thông tin quan trọng"
                />
                <div className="space-y-4">
                    <InfoCard icon={<InfoIcon />} title="Chỉ mang tính tham khảo">
                        Kết quả do AI tạo ra không thể dự đoán chính xác 100% về ngoại hình thực tế của bé. Đây là công cụ giải trí và không thay thế cho tư vấn y tế chuyên nghiệp.
                    </InfoCard>
                    <InfoCard icon={<LockIcon />} title="Bảo mật & Quyền riêng tư">
                        Tất cả hình ảnh được mã hóa và xử lý an toàn. Chúng tôi không lưu trữ hay chia sẻ dữ liệu cá nhân của bạn với bên thứ ba.
                    </InfoCard>
                    <InfoCard icon={<HeartIcon className="h-6 w-6"/>} title="Mục đích sử dụng">
                        BabyAI được thiết kế để mang lại niềm vui và sự kết nối cho các bậc cha mẹ tương lai. Kết quả nên được xem như một trải nghiệm thú vị, không phải kỳ vọng chính xác.
                    </InfoCard>
                    <InfoCard icon={<ImageQualityIcon />} title="Chất lượng hình ảnh">
                        Để có kết quả tốt nhất, vui lòng sử dụng hình siêu âm 3D rõ nét với góc nhìn chính diện của khuôn mặt bé. Hình ảnh chất lượng cao cho kết quả chính xác hơn.
                    </InfoCard>
                </div>
                <div className="mt-8 bg-rose-50 border-l-4 border-rose-400 p-4 rounded-r-lg">
                    <p className="text-sm text-rose-800">
                        <span className="font-bold">Lưu ý y tế:</span> BabyAI không phải là thiết bị y tế và không được sử dụng cho mục đích chẩn đoán. Mọi thắc mắc về sức khỏe thai nhi vui lòng tham khảo ý kiến bác sĩ chuyên khoa.
                    </p>
                </div>
            </section>

        </div>
        
        <footer className="p-6 border-t border-gray-200 bg-white">
            <button
              onClick={onAccept}
              disabled={!isScrolledToEnd}
              className="w-full px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold rounded-lg shadow-md hover:shadow-lg transform enabled:hover:scale-105 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:saturate-50"
            >
              Tôi đã hiểu và đồng ý
            </button>
            {!isScrolledToEnd && <p className="text-center text-xs text-gray-500 mt-2 animate-pulse">Vui lòng cuộn xuống để đọc hết thông báo.</p>}
        </footer>
      </div>
    </div>
  );
};