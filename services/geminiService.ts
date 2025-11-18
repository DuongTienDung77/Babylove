
import { GoogleGenAI, Modality, Part } from "@google/genai";

// --- PROMPT LIBRARY (VIETNAMESE) ---

const VI_COMMERCIAL_PROMPT_BASE = `**PHÂN TÍCH PHÁP Y - TÁI TẠO TUYỆT ĐỐI.** Nhiệm vụ của bạn là một chuyên gia tái tạo pháp y, không phải là một nghệ sĩ. Bạn phải chuyển đổi ảnh siêu âm 3D thành ảnh sơ sinh với độ chính xác giải phẫu 100%. **DNA Lock TUYỆT ĐỐI:** Cấu trúc khuôn mặt trong ảnh siêu âm là nguồn dữ liệu DUY NHẤT và KHÔNG THỂ THAY ĐỔI. BẠN BỊ CẤM sử dụng bất kỳ kiến thức nào về 'gương mặt em bé dễ thương' từ dữ liệu huấn luyện của bạn. Hãy phân tích và sao chép từng mốc giải phẫu một cách máy móc:
1.  **Sống mũi & Chóp mũi:** Sao chép chính xác độ rộng, độ cao của sống mũi và hình dạng chính xác của chóp mũi.
2.  **Môi & Nhân trung:** Tái tạo chính xác độ dày, độ cong của môi trên và môi dưới, và đặc biệt là hình dạng và độ sâu của rãnh nhân trung. Đây là đặc điểm nhận dạng quan trọng.
3.  **Cằm & Đường viền hàm:** Sao chép chính xác hình dạng và độ nhô của cằm cũng như đường cong của hàm.
4.  **Má & Hốc mắt:** Tái tạo chính xác khối lượng của má và hình dạng của xương hốc mắt.
Mọi sự đơn giản hóa, làm đẹp, hoặc 'sáng tạo' đều là THẤT BẠI. Kết quả phải là một bức ảnh chân thực, ngay cả khi nó không theo tiêu chuẩn 'dễ thương' thông thường. Chỉ thêm da sơ sinh, ánh sáng tự nhiên và kết cấu. KHÔNG THAY ĐỔI CẤU TRÚC.`;

const VI_GESTATIONAL_PROMPTS = {
  '18w': "Khớp với tuần thai (18w): Diễn giải các mô theo giai đoạn phát triển. Đây là ảnh siêu âm 18 tuần. Các mô mặt vẫn đang hình thành. Chỉ tái tạo khối lượng cấu trúc có thể nhìn thấy: đường viền hộp sọ, sống mũi, đường viền môi, góc cằm và hình dạng đầu. Tránh thêm các chi tiết không có trong ảnh siêu âm.",
  '22w': "Khớp với tuần thai (22w): Diễn giải các mô theo giai đoạn phát triển. Đây là ảnh siêu âm 22 tuần. Bảo tồn tất cả các đường viền mô mềm có thể nhìn thấy: độ dày môi, thể tích má ban đầu, độ cong của mũi. Không thêm mỡ má thừa hoặc lý tưởng hóa em bé.",
  '28w': "Khớp với tuần thai (28w): Diễn giải các mô theo giai đoạn phát triển. Đây là ảnh siêu âm 28 tuần với các mô mặt đã phát triển. Chuyển đổi khối lượng mềm thành da sơ sinh thực tế trong khi vẫn giữ nguyên má, hình dạng cằm, đường cong môi và cấu trúc mũi chính xác như trong ảnh.",
  '32w': "Khớp với tuần thai (32w): Diễn giải các mô theo giai đoạn phát triển. Đây là ảnh siêu âm 32 tuần. Các đặc điểm trên khuôn mặt của em bé gần như đã hoàn thiện. Tái tạo chân dung sơ sinh thực tế với làn da mềm mại nhưng giữ tất cả các tỷ lệ giống hệt với ảnh siêu âm."
};

const VI_PARENT_INFLUENCE_PROMPT = `Ảnh của cha mẹ được cung cấp CHỈ LÀ THAM CHIẾU PHỤ. Chỉ sử dụng chúng để suy ra các đặc điểm về sắc tộc, tông màu da, màu tóc và màu mắt. Cấu trúc khuôn mặt cốt lõi (DNA Lock) PHẢI đến từ ảnh siêu âm. Không sao chép bất kỳ đặc điểm cấu trúc nào như hình dạng mũi hoặc môi từ cha mẹ. Khuôn mặt của em bé được xác định bởi ảnh siêu âm; ảnh của cha mẹ chỉ cung cấp thông tin về màu sắc và kết cấu.`;

const VI_PARENT_INFLUENCE_STRENGTH_PROMPT = (influence: number) => `Mức độ tương đồng với cha mẹ: ${influence}%. Dựa mạnh vào ảnh cha mẹ để xác định các đặc điểm di truyền như chủng tộc, màu da, cấu trúc mắt, hình dạng mũi và các đặc điểm đặc trưng khác. Mức độ ảnh hưởng càng cao, em bé càng phải giống cha mẹ về mặt di truyền.`;

const VI_ETHNICITY_PROMPTS = {
    'asian': "Gợi ý sắc tộc: Ưu tiên các đặc điểm di truyền của người Châu Á (ví dụ: da vàng hoặc trắng hồng, tóc đen, cấu trúc mắt đặc trưng) nhưng vẫn phải dựa trên DNA từ ảnh siêu âm và cha mẹ.",
    'caucasian': "Gợi ý sắc tộc: Ưu tiên các đặc điểm di truyền của người Châu Âu/Mỹ (Caucasian) (ví dụ: da trắng, màu tóc và mắt đa dạng, sống mũi cao) nhưng vẫn phải dựa trên DNA từ ảnh siêu âm và cha mẹ.",
};

const VI_SKIN_TONE_PROMPT = (toneDescription: string) => `Yêu cầu về tông màu da: "${toneDescription}". Tái tạo da em bé với tông màu này một cách tự nhiên.`;

const VI_GENDER_PROMPT = (gender: 'boy' | 'girl') => `Em bé là ${gender === 'boy' ? 'bé trai' : 'bé gái'}. Hãy tái tạo hình ảnh của một ${gender === 'boy' ? 'bé trai' : 'bé gái'}.`;

const MASTER_INSTRUCTION = `Bạn đang thực hiện mô phỏng gương mặt từ sơ sinh đến 5 tuổi. Bước 1: Ảnh đầu tiên (sơ sinh hoặc từ siêu âm) là DNA gốc. Đây là nguồn duy nhất để xác định nhân dạng. Bạn phải thiết lập một "DNA Lock" trên khuôn mặt này. DNA Lock bao gồm: hình dạng hộp sọ, độ dốc trán, độ rộng thái dương, khoảng cách hốc mắt, sống mũi và hướng mũi, độ dày và độ cong môi, hình dáng cằm và hàm, và tỷ lệ gương mặt tổng thể. BẠN BỊ CẤM tạo nét mới, làm đẹp, hoặc thay đổi nhân dạng. Nếu có ảnh ba mẹ: chúng chỉ dùng để ước lượng sắc tố da và một phần nhỏ nét di truyền. TUYỆT ĐỐI KHÔNG thay đổi cấu trúc gương mặt đã khóa của bé. Khi chuyển đổi sang các độ tuổi (0, 1, 3, 5 tuổi): LUÔN giữ nguyên tỷ lệ khung gương mặt, LUÔN giữ nguyên đặc điểm DNA, CHỈ mô phỏng tăng trưởng giải phẫu đúng theo khoa học (xương mặt dài ra, mỡ má giảm, da dày hơn, tóc mọc).`;

const VI_AGE_PROMPTS: { [key: string]: { positive: string; negative?: string } } = {
  'newborn': {
    positive: "Mô phỏng tuổi: 0 tháng (Sơ sinh). Giữ 100% DNA từ ảnh gốc. Tái tạo da sơ sinh với độ chân thực tuyệt đối: da có tông màu hơi ửng đỏ, có thể loang lổ nhẹ, không phải màu hồng đào hoàn hảo. Hiển thị các nếp nhăn nhỏ, tinh tế và kết cấu da tự nhiên. TRÁNH xa làn da mịn màng, được 'airbrush'. Kết quả phải giống như một bức ảnh chụp thực tế một em bé ngay sau khi sinh."
  },
  '1 month': {
    positive: "Mô phỏng tuổi: 1 tháng tuổi. **Quan trọng: Em bé phải MỞ MẮT, tỉnh táo và nhìn thẳng.** Giữ 100% DNA gốc của trẻ sơ sinh: hình dạng hộp sọ, độ dốc trán, hình dạng mũi, góc lỗ mũi, độ cong môi, khoảng cách mắt, đường viền cằm. Áp dụng sự phát triển thực tế của 1 tháng: má hơi đầy đặn hơn, da bớt đỏ và mịn màng hơn, mí mắt mở to, cổ hơi cứng cáp hơn, tóc bắt đầu có kết cấu rõ ràng hơn. Vẫn rõ ràng là cùng một đứa trẻ sơ sinh, chỉ lớn hơn một chút.",
    negative: "không nhắm mắt, không có đặc điểm khuôn mặt mới, không làm đẹp, không thay đổi hình dạng mũi, không làm to mắt, không làm mịn da hoàn hảo, không theo phong cách hoạt hình, không có bộ lọc, không làm cho em bé trông già hơn 1 tháng, không thay đổi tỷ lệ hộp sọ"
  },
  '5 months': {
    positive: "Mô phỏng tuổi: 5 tháng tuổi. **Quan trọng: Em bé phải MỞ MẮT, với đôi mắt biểu cảm, long lanh và tò mò.** Giữ tất cả DNA khuôn mặt từ tham chiếu sơ sinh: cấu trúc xương, khoảng cách mắt, hình dạng mũi, môi, cằm và hình dạng hộp sọ. Áp dụng sự tăng trưởng phù hợp với 5 tháng tuổi: má đầy đặn và tròn trịa hơn, cổ và quai hàm khỏe hơn, da khỏe mạnh mịn màng, phân bố mỡ tự nhiên của em bé, tóc dày hơn nhưng vẫn giữ nguyên nếp tóc ban đầu. Biểu cảm chăm chú hoặc tò mò trong khi vẫn giữ nguyên nhân dạng.",
    negative: "không nhắm mắt, không định hình lại khuôn mặt, không có mô hình em bé dễ thương lý tưởng hóa, không có má phúng phính quá mức, không có đặc điểm mới, không có mắt to phi thực tế, không có bộ lọc, không theo phong cách anime, không sửa đổi DNA cấu trúc"
  },
  '8 months': {
    positive: "Mô phỏng tuổi: 8 tháng tuổi. **Quan trọng: Em bé phải MỞ MẮT, biểu cảm tươi sáng và lanh lợi.** Bảo tồn DNA cốt lõi: hình dạng đầu, khoảng cách hốc mắt, hình dạng mũi, độ dày và độ cong của môi, tỷ lệ cằm và hàm. Áp dụng những thay đổi thực tế của 8 tháng tuổi: giảm mẩn đỏ ở trẻ sơ sinh, má rõ nét hơn, nướu răng sớm nhú dưới môi (nhưng không lộ răng), khuôn mặt hơi dài hơn, cải thiện trương lực cơ, tóc dày hơn, biểu cảm đặc trưng cho sự phát triển vận động của trẻ 8 tháng tuổi. Đứa trẻ phải chắc chắn vẫn là cùng một người với trẻ sơ sinh.",
    negative: "không nhắm mắt, không có cấu trúc xương mới, không thay đổi mắt hoặc mũi, không làm đẹp, không có đặc điểm lý tưởng hóa, không có vẻ ngoài em bé hoạt hình, không tạo kiểu tóc, không có bộ lọc, không thêm răng, không thay đổi danh tính của đứa trẻ"
  },
  '1 year': {
    positive: "Mô phỏng tuổi: 1 tuổi. **Quan trọng: Em bé phải MỞ MẮT, biểu cảm lanh lợi và vui vẻ.** Giữ nguyên DNA gốc: mắt, mũi, môi, cấu trúc hộp sọ. Mô phỏng đúng phát triển 1 tuổi: má đầy hơn, da dày hơn, tóc mọc nhiều hơn, mũi phát triển nhẹ. Không được thay đổi tỷ lệ gương mặt hoặc tạo nét mới.",
    negative: "không nhắm mắt, không có cấu trúc xương mới, không thay đổi mắt hoặc mũi, không làm đẹp, không có đặc điểm lý tưởng hóa, không có vẻ ngoài em bé hoạt hình, không tạo kiểu tóc, không có bộ lọc, không thay đổi danh tính của đứa trẻ"
  },
  '3 years': {
    positive: "Mô phỏng tuổi: 3 tuổi. **Quan trọng: Em bé phải MỞ MẮT, biểu cảm rõ ràng, có thể là một nụ cười nhẹ.** Giữ nguyên DNA của ảnh gốc 100%. Áp dụng phát triển tự nhiên theo giải phẫu: mặt dài hơn nhẹ, giảm mỡ má, sống mũi cao hơn chút, cằm rõ hơn. Không được thay đổi hình dáng mắt, mũi, môi, xương gò má hay khoảng cách hốc mắt.",
    negative: "không nhắm mắt, không có cấu trúc xương mới, không thay đổi mắt hoặc mũi, không làm đẹp, không có đặc điểm lý tưởng hóa, không có vẻ ngoài em bé hoạt hình, không tạo kiểu tóc, không có bộ lọc, không thay đổi danh tính của đứa trẻ"
  },
  '5 years': {
    positive: "Mô phỏng tuổi: 5 tuổi. **Quan trọng: Em bé phải MỞ MẮT, có thể có biểu cảm tươi tắn, tự nhiên.** Giữ tuyệt đối cấu trúc nhân dạng từ ảnh gốc: hình dạng hộp sọ, mắt, mũi, miệng, độ cong môi, khoảng cách hốc mắt, cằm và hàm. Phát triển theo sinh học thật: khuôn mặt dài hơn, mũi phát triển nhẹ nhưng giữ nguyên hình dạng gốc, tóc dày hơn, giảm mỡ má. Không được tạo khuôn mặt người lạ, không được đẹp hoá.",
    negative: "không nhắm mắt, không có cấu trúc xương mới, không thay đổi mắt hoặc mũi, không làm đẹp, không có đặc điểm lý tưởng hóa, không có vẻ ngoài em bé hoạt hình, không tạo kiểu tóc, không có bộ lọc, không thay đổi danh tính của đứa trẻ"
  }
};


const VI_NEGATIVE_PROMPT = `không thay đổi cấu trúc khuôn mặt, không làm đẹp, không có khuôn mặt em bé lý tưởng hóa, không sửa đổi mũi, không làm to mắt, không làm thon mặt, không có làn da hoàn hảo, không CGI, không anime, không hoạt hình, không chỉnh sửa quá mức, không có bộ lọc, không có ánh sáng phi thực tế, không thêm phụ kiện, không có hiệu ứng tưởng tượng, không tạo kiểu tóc, không thay đổi biểu cảm, không lão hóa (ngoài yêu cầu), không cười (trừ khi được chỉ định theo độ tuổi), không có vẻ ngoài bằng nhựa, không bị biến dạng, không giống búp bê.`;

interface GenerationOptions {
  gestationalWeek: '18w' | '22w' | '28w' | '32w';
  skinTone: string;
  targetAge: 'newborn' | '1 month' | '5 months' | '8 months' | '1 year' | '3 years' | '5 years';
  gender: 'boy' | 'girl';
  parentalInfluence: number;
  ethnicity: 'auto' | 'asian' | 'caucasian';
  aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9';
}

interface ParentImages {
    father?: { base64: string; mimeType: string };
    mother?: { base64: string; mimeType: string };
}

const buildPrompt = (options: GenerationOptions, isAgingPhoto: boolean = false, hasParentImages: boolean = false): string => {
  const positivePromptParts: string[] = [];
  
  if (isAgingPhoto) {
      positivePromptParts.push(
          MASTER_INSTRUCTION
      );
  } else {
      positivePromptParts.push(
          VI_COMMERCIAL_PROMPT_BASE,
          VI_GESTATIONAL_PROMPTS[options.gestationalWeek]
      );
      if (hasParentImages) {
        positivePromptParts.push(VI_PARENT_INFLUENCE_PROMPT);
        positivePromptParts.push(VI_PARENT_INFLUENCE_STRENGTH_PROMPT(options.parentalInfluence));
      }
      if (options.ethnicity && options.ethnicity !== 'auto') {
        positivePromptParts.push(VI_ETHNICITY_PROMPTS[options.ethnicity]);
      }
  }

  const agePromptData = VI_AGE_PROMPTS[options.targetAge];
  
  positivePromptParts.push(`Tạo ảnh với tỉ lệ khung hình ${options.aspectRatio}.`);
  positivePromptParts.push(VI_GENDER_PROMPT(options.gender));
  positivePromptParts.push(agePromptData.positive);

  // Apply skin tone for both newborn and aging
  if (options.skinTone && options.skinTone.trim() !== '') {
    positivePromptParts.push(VI_SKIN_TONE_PROMPT(options.skinTone));
  }
  
  const finalNegativePrompt = agePromptData.negative
    ? `${agePromptData.negative} ${VI_NEGATIVE_PROMPT}`
    : VI_NEGATIVE_PROMPT;

  return `[POSITIVE] ${positivePromptParts.join(' ')} [NEGATIVE] ${finalNegativePrompt}`;
};


export const generateBabyImage = async (apiKey: string, base64Image: string, mimeType: string, options: GenerationOptions, isAgingPhoto: boolean = false, parentImages: ParentImages = {}): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const hasParentImages = !!(parentImages.father || parentImages.mother);
    const fullPrompt = buildPrompt(options, isAgingPhoto, hasParentImages);

    const parts: Part[] = [
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      },
    ];

    if (parentImages.father) {
      parts.push({
          inlineData: {
              data: parentImages.father.base64,
              mimeType: parentImages.father.mimeType
          }
      });
    }

    if (parentImages.mother) {
        parts.push({
            inlineData: {
                data: parentImages.mother.base64,
                mimeType: parentImages.mother.mimeType
            }
        });
    }

    parts.push({ text: fullPrompt });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData?.data) {
        return part.inlineData.data;
      }
    }

    throw new Error("No image data found in the API response.");

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate image from Gemini API.");
  }
};


export const generateSceneImage = async (
    apiKey: string,
    babyImage: { base64: string; mimeType: string },
    parentImages: ParentImages,
    prompt: string,
    aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9'
): Promise<string> => {
    try {
        const ai = new GoogleGenAI({ apiKey });
        const scenePromptParts = [
            `Tạo một bức ảnh bối cảnh gia đình siêu thực, chất lượng như ảnh chụp chuyên nghiệp.`,
            `Tạo ảnh với tỉ lệ khung hình ${aspectRatio}.`,
            `Bối cảnh được mô tả là: "${prompt}".`,
            `YÊU CẦU QUAN TRỌNG NHẤT: Phải giữ nguyên 100% đặc điểm nhận dạng của từng người dựa trên các hình ảnh được cung cấp. Khuôn mặt của họ là bất biến.`,
            `Em bé trong ảnh phải giống hệt em bé trong ảnh tham chiếu (DNA Lock).`,
        ];
        if (parentImages.father) {
            scenePromptParts.push(`Người cha phải giống hệt người cha trong ảnh tham chiếu (DNA Lock).`);
        }
        if (parentImages.mother) {
            scenePromptParts.push(`Người mẹ phải giống hệt người mẹ trong ảnh tham chiếu (DNA Lock).`);
        }
        scenePromptParts.push(`Kết hợp họ một cách tự nhiên vào trong bối cảnh. Không thay đổi khuôn mặt. Tránh các hiệu ứng giả, nhân tạo hoặc trông giống CGI.`);
        const fullPrompt = scenePromptParts.join(' ');

        const parts: Part[] = [];
        parts.push({ inlineData: { data: babyImage.base64, mimeType: babyImage.mimeType } });
        if (parentImages.father) {
            parts.push({ inlineData: { data: parentImages.father.base64, mimeType: parentImages.father.mimeType } });
        }
        if (parentImages.mother) {
            parts.push({ inlineData: { data: parentImages.mother.base64, mimeType: parentImages.mother.mimeType } });
        }
        parts.push({ text: fullPrompt });
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: parts,
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData?.data) {
                return part.inlineData.data;
            }
        }

        throw new Error("No image data found in the API response for scene generation.");

    } catch (error) {
        console.error("Error calling Gemini API for scene generation:", error);
        throw new Error("Failed to generate scene from Gemini API.");
    }
};
