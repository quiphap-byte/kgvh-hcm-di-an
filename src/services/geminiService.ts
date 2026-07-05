/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface GeminiGenerateResponse {
  text: string;
}

// Local cache keys and helper functions
const KEY_AI_CACHE = 'hcm_ai_cache_v1';

function getCachedAIResponse(cacheKey: string): any {
  try {
    const raw = localStorage.getItem(KEY_AI_CACHE);
    if (!raw) return null;
    const cache = JSON.parse(raw);
    return cache[cacheKey] || null;
  } catch (e) {
    return null;
  }
}

function setCachedAIResponse(cacheKey: string, value: any) {
  try {
    const raw = localStorage.getItem(KEY_AI_CACHE);
    const cache = raw ? JSON.parse(raw) : {};
    cache[cacheKey] = value;
    localStorage.setItem(KEY_AI_CACHE, JSON.stringify(cache));
  } catch (e) {
    // If quota exceeded, clear some old cache elements or the entire cache
    try {
      localStorage.removeItem(KEY_AI_CACHE);
      const newCache = { [cacheKey]: value };
      localStorage.setItem(KEY_AI_CACHE, JSON.stringify(newCache));
    } catch (innerErr) {
      console.warn('Unable to write to localStorage:', innerErr);
    }
  }
}

export async function generateWithGemini(prompt: string, systemInstruction?: string): Promise<string> {
  const cacheKey = `gen:${btoa(unescape(encodeURIComponent(prompt + (systemInstruction || ''))))}`;
  const cached = getCachedAIResponse(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch('/api/gemini/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, systemInstruction }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error! status: ${response.status}`);
    }

    const data: GeminiGenerateResponse = await response.json();
    const result = data.text || '';
    if (result) {
      setCachedAIResponse(cacheKey, result);
    }
    return result;
  } catch (error: any) {
    console.error('generateWithGemini error:', error);
    throw error;
  }
}

/**
 * 1. Tóm tắt nội dung dài thành phiên bản ngắn dễ hiểu cho học sinh, sinh viên.
 */
export async function summarizeContent(title: string, content: string): Promise<string> {
  const systemInstruction = "Bạn là trợ lý giáo dục lịch sử tại Không gian Văn hoá Hồ Chí Minh. Nhiệm vụ của bạn là tóm tắt văn bản lịch sử được cung cấp một cách ngắn gọn, súc tích, dễ nhớ và truyền cảm hứng cho học sinh, sinh viên Việt Nam. Câu văn trong sáng, dễ học thuộc lòng, tối đa 3 câu ngắn.";
  const prompt = `Hãy tóm tắt ngắn gọn nội dung sau đây cho học sinh, sinh viên dễ hiểu:\n\nTên/Tiêu đề: ${title}\nNội dung chi tiết: ${content}`;
  
  return generateWithGemini(prompt, systemInstruction);
}

/**
 * 2. Tạo câu hỏi suy ngẫm sau mỗi nội dung.
 */
export async function generateReflectionQuestion(title: string, content: string): Promise<string> {
  const systemInstruction = "Bạn là chuyên gia nghiên cứu tư tưởng Hồ Chí Minh và giảng dạy lý luận chính trị. Nhiệm vụ của bạn là đưa ra 1 câu hỏi suy ngẫm sâu sắc, mang tính kết nối lịch sử với trách nhiệm cá nhân hoặc thanh niên ngày nay.";
  const prompt = `Từ nội dung lịch sử sau, hãy tạo ra đúng 1 câu hỏi suy ngẫm sâu sắc và truyền cảm hứng cho thế hệ trẻ học tập theo gương Bác:\n\nTiêu đề: ${title}\nNội dung: ${content}`;
  
  return generateWithGemini(prompt, systemInstruction);
}

/**
 * 3. Gợi ý nội dung thuyết minh ngắn 60 giây cho chế độ kiosk.
 */
export async function generateKioskAudioScript(title: string, content: string, extraInfo?: string): Promise<string> {
  const systemInstruction = "Bạn là phát thanh viên/thuyết minh viên giọng nói truyền cảm, ấm áp của Bảo tàng số Hồ Chí Minh. Hãy viết một bài thuyết minh ngắn gọn, súc tích có thể đọc trong vòng 60 giây (khoảng 120-150 từ) để phục vụ du khách sử dụng màn hình tương tác Kiosk.";
  const prompt = `Hãy soạn thảo một đoạn thuyết minh ngắn gọn, xúc động để đọc trong 60 giây về nội dung sau:\n\nTiêu đề: ${title}\nNội dung: ${content}${extraInfo ? `\nThông tin bổ sung: ${extraInfo}` : ''}`;
  
  return generateWithGemini(prompt, systemInstruction);
}

/**
 * 4. Tạo câu hỏi quiz tự động từ nội dung một mốc hành trình, tác phẩm hoặc sự kiện.
 * Trả về định dạng JSON nghiêm ngặt để có thể parse trực tiếp ở frontend.
 */
export async function generateQuizFromContent(
  category: 'journey' | 'works' | 'events',
  title: string,
  content: string
): Promise<{
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}> {
  const systemInstruction = "Bạn là chuyên gia ra đề thi trắc nghiệm lịch sử Việt Nam. Hãy tạo ra đúng 1 câu hỏi trắc nghiệm chất lượng cao từ nội dung được cung cấp. Phản hồi của bạn BẮT BUỘC phải là một đối tượng JSON hợp lệ duy nhất, KHÔNG chứa ký hiệu markdown ```json hay bất kỳ văn bản giải thích nào ngoài JSON.";
  
  const prompt = `Dựa trên thông tin dưới đây, hãy tạo ra 1 câu hỏi trắc nghiệm có 4 phương án lựa chọn và chỉ rõ đáp án đúng cùng lời giải thích rõ ràng.

Yêu cầu định dạng JSON chính xác như sau:
{
  "question": "Câu hỏi trắc nghiệm ở đây?",
  "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
  "correctAnswer": 0, // chỉ số của đáp án đúng (0 cho phương án thứ nhất, 1 cho thứ hai, v.v.)
  "explanation": "Lời giải thích chi tiết tại sao đáp án đó đúng dựa trên tư liệu cung cấp."
}

Tư liệu:
- Chuyên mục: ${category}
- Tên nội dung: ${title}
- Nội dung chi tiết: ${content}

Lưu ý: Chỉ trả về chuỗi JSON thô, không bọc trong thẻ code \`\`\`json.`;

  const rawText = await generateWithGemini(prompt, systemInstruction);
  
  try {
    // Clean potential markdown tags from raw text just in case
    let cleanText = rawText.trim();
    if (cleanText.startsWith('```json')) {
      cleanText = cleanText.substring(7);
    } else if (cleanText.startsWith('```')) {
      cleanText = cleanText.substring(3);
    }
    if (cleanText.endsWith('```')) {
      cleanText = cleanText.substring(0, cleanText.length - 3);
    }
    cleanText = cleanText.trim();
    
    return JSON.parse(cleanText);
  } catch (err) {
    console.error("Failed to parse AI quiz JSON. Raw response was:", rawText);
    // Return a fallback question
    return {
      question: `Sự kiện nào gắn liền với "${title}"?`,
      options: [
        `${title} được diễn ra đúng như tư liệu chính thức`,
        "Một mốc thời gian khác trong lịch sử",
        "Sự nghiệp bôn ba hải ngoại của lãnh tụ",
        "Tất cả các phương án đều đúng"
      ],
      correctAnswer: 0,
      explanation: `Dựa trên tư liệu nghiên cứu về ${title} và cuộc đời Chủ tịch Hồ Chí Minh.`
    };
  }
}
