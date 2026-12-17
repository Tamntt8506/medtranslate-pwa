/**
 * Instant Free Translation & Browser Speech Recognition Engine (No API Key required)
 * Works out-of-the-box on Android Chrome, iPhone Safari, and Desktop browsers.
 */

// Curated high-frequency clinical glossary for medical term detection & verification
const CLINICAL_GLOSSARY = [
  { vi: 'tăng huyết áp', en: 'hypertension', note: 'ICD-10: I10' },
  { vi: 'huyết áp cao', en: 'high blood pressure / hypertension', note: 'ICD-10: I10' },
  { vi: 'hạ huyết áp', en: 'hypotension', note: 'ICD-10: I95' },
  { vi: 'đái tháo đường', en: 'diabetes mellitus', note: 'ICD-10: E11' },
  { vi: 'tiểu đường', en: 'diabetes mellitus', note: 'ICD-10: E11' },
  { vi: 'nhồi máu cơ tim', en: 'myocardial infarction', note: 'Cấp cứu tim mạch' },
  { vi: 'đột quỵ', en: 'stroke / cerebrovascular accident', note: 'Cấp cứu thần kinh' },
  { vi: 'đau ngực', en: 'chest pain', note: 'Cần sàng lọc tim mạch' },
  { vi: 'khó thở', en: 'dyspnea / shortness of breath', note: 'Hô hấp / Tim mạch' },
  { vi: 'dị ứng thuốc', en: 'drug allergy', note: 'Cảnh báo an toàn thuốc' },
  { vi: 'sốc phản vệ', en: 'anaphylaxis', note: 'Cấp cứu khẩn cấp' },
  { vi: 'viêm phổi', en: 'pneumonia', note: 'ICD-10: J18' },
  { vi: 'viêm ruột thừa', en: 'appendicitis', note: 'ICD-10: K35' },
  { vi: 'suy thận', en: 'renal failure / kidney failure', note: 'Thận - Tiết niệu' },
  { vi: 'suy tim', en: 'heart failure', note: 'ICD-10: I50' },
  { vi: 'kháng sinh', en: 'antibiotic', note: 'Nhóm thuốc điều trị nhiễm khuẩn' },
  { vi: 'giảm đau', en: 'analgesic / pain reliever', note: 'Thuốc giảm đau' },
  { vi: 'hạ sốt', en: 'antipyretic / fever reducer', note: 'Thuốc hạ sốt' },
  { vi: 'chóng mặt', en: 'dizziness / vertigo', note: 'Triệu chứng thần kinh' },
  { vi: 'buồn nôn', en: 'nausea', note: 'Triệu chứng tiêu hóa' },
  { vi: 'nôn mửa', en: 'vomiting', note: 'Triệu chứng tiêu hóa' },
  { vi: 'tiêu chảy', en: 'diarrhea', note: 'Triệu chứng tiêu hóa' },
  { vi: 'sốt cao', en: 'high fever', note: 'Dấu hiệu nhiễm trùng' },
  { vi: 'nhịp tim', en: 'heart rate / pulse', note: 'Sinh hiệu' },
  { vi: 'nồng độ oxy', en: 'oxygen saturation (SpO2)', note: 'Sinh hiệu' },
  { vi: 'xét nghiệm máu', en: 'blood test', note: 'Cận lâm sàng' },
  { vi: 'chụp x-quang', en: 'X-ray / radiograph', note: 'Chẩn đoán hình ảnh' },
  { vi: 'điện tâm đồ', en: 'electrocardiogram (ECG)', note: 'Tim mạch' },
  { vi: 'mang thai', en: 'pregnant / pregnancy', note: 'Lưu ý chống chỉ định thuốc' },
  { vi: 'phát ban', en: 'rash / skin eruption', note: 'Da liễu / Dị ứng' }
];

const RED_FLAG_PATTERNS = [
  /đau ngực|chest pain|khó thở|shortness of breath|dyspnea|sốc phản vệ|anaphylaxis|ngất|fainting|đột quỵ|stroke|nhồi máu/i
];

const DOSAGE_PATTERN = /\b\d+(?:[.,]\d+)?\s*(?:mg|mcg|ml|mL|iu|IU|g|mmol|mmHg|viên|lần|giờ|ngày|tablets?|capsules?)\b/i;

function detectMedicalTerms(sourceText, translatedText) {
  const combined = `${sourceText} ${translatedText}`.toLowerCase();
  const found = [];
  for (const entry of CLINICAL_GLOSSARY) {
    if (
      combined.includes(entry.vi.toLowerCase()) ||
      combined.includes(entry.en.split('/')[0].trim().toLowerCase())
    ) {
      found.push({
        sourceTerm: entry.vi,
        targetTerm: entry.en,
        note: entry.note
      });
      if (found.length >= 4) break;
    }
  }
  return found;
}

function mapLangCodeForGoogle(code) {
  if (code === 'zh-CN') return 'zh-CN';
  if (code === 'zh-TW') return 'zh-TW';
  return code.split('-')[0];
}

async function fetchGooglePublicTranslate(text, sl, tl) {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx` +
    `&sl=${encodeURIComponent(sl)}` +
    `&tl=${encodeURIComponent(tl)}` +
    `&dt=t&q=${encodeURIComponent(text)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      throw new Error('Unexpected response format');
    }
    const result = data[0].map((seg) => (Array.isArray(seg) ? seg[0] || '' : '')).join('').trim();
    if (!result) throw new Error('Empty translation');
    return result;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

async function fetchMyMemoryTranslate(text, sl, tl) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(tl)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.responseStatus && Number(data.responseStatus) !== 200) {
      throw new Error(data?.responseDetails || 'MyMemory error');
    }
    const translated = data?.responseData?.translatedText;
    if (!translated) throw new Error('Empty translation');
    return translated.trim();
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

async function translateRawText(text, sourceCode, targetCode) {
  const sl = mapLangCodeForGoogle(sourceCode);
  const tl = mapLangCodeForGoogle(targetCode);
  if (sl === tl) return text;

  try {
    return await fetchGooglePublicTranslate(text, sl, tl);
  } catch {
    return await fetchMyMemoryTranslate(text, sl, tl);
  }
}

export async function translateTextInstant({
  text,
  sourceLang,
  targetLang,
  medicalMode = true,
  includeBackTranslation = true
}) {
  const cleanText = (text || '').trim();
  if (!cleanText) {
    return {
      sourceText: '',
      translatedText: '',
      backTranslation: '',
      medicalTerms: [],
      confidence: 'low',
      clinicalAlert: 'Không có nội dung để dịch.'
    };
  }

  let translatedText = '';
  try {
    translatedText = await translateRawText(cleanText, sourceLang.code, targetLang.code);
  } catch {
    throw new Error('Không thể kết nối dịch tự động. Vui lòng kiểm tra kết nối Internet.');
  }

  let backTranslation = '';
  if (includeBackTranslation && translatedText && sourceLang.code !== targetLang.code) {
    try {
      backTranslation = await translateRawText(translatedText, targetLang.code, sourceLang.code);
    } catch {
      backTranslation = '';
    }
  }

  const medicalTerms = medicalMode ? detectMedicalTerms(cleanText, translatedText) : [];

  let clinicalAlert = '';
  if (medicalMode) {
    if (RED_FLAG_PATTERNS.some((rx) => rx.test(cleanText) || rx.test(translatedText))) {
      clinicalAlert = 'Phát hiện triệu chứng cảnh báo khẩn cấp — vui lòng xác nhận kỹ thông tin lâm sàng.';
    } else if (DOSAGE_PATTERN.test(cleanText)) {
      clinicalAlert = 'Có thông tin liều lượng/chỉ số — vui lòng kiểm tra lại con số bằng phần Kiểm chứng nghĩa.';
    }
  }

  return {
    sourceText: cleanText,
    translatedText,
    backTranslation,
    medicalTerms,
    confidence: 'high',
    clinicalAlert
  };
}

/**
 * Browser Native Speech Recognition wrapper (Chrome, Edge, Android Chrome, iOS Safari 14.5+)
 */
export class BrowserSpeechRecognizer {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.finalTranscript = '';
    this.interimTranscript = '';
    this._resolveStop = null;
    this._rejectStop = null;
    this._manualStop = false;
  }

  static isSupported() {
    return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  start({ bcp47, onInterim, onAutoEnd } = {}) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      throw new Error(
        'Trình duyệt này chưa hỗ trợ nhận diện giọng nói trực tiếp. Bạn có thể nhấn biểu tượng bàn phím để nhập, hoặc chọn "Gemini AI" trong Cài đặt.'
      );
    }

    this.cancel();

    this.recognition = new SpeechRec();
    this.recognition.lang = bcp47 || 'vi-VN';
    this.recognition.interimResults = true;
    this.recognition.continuous = true;
    this.recognition.maxAlternatives = 1;

    this.finalTranscript = '';
    this.interimTranscript = '';
    this.isListening = true;
    this._manualStop = false;

    this.recognition.onresult = (event) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalChunk += transcript + ' ';
        } else {
          interim += transcript;
        }
      }
      if (finalChunk) {
        this.finalTranscript += finalChunk;
      }
      this.interimTranscript = interim;
      const combined = (this.finalTranscript + this.interimTranscript).trim();
      if (typeof onInterim === 'function') {
        onInterim(combined);
      }
    };

    this.recognition.onerror = (event) => {
      const errCode = event?.error || 'unknown';
      if (errCode === 'no-speech' && !this._manualStop) {
        return;
      }
      let message = 'Lỗi nhận diện giọng nói. Vui lòng thử lại.';
      if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
        message = 'Bạn chưa cấp quyền Micro cho trình duyệt.';
      } else if (errCode === 'network') {
        message = 'Lỗi mạng khi nhận diện giọng nói. Vui lòng kiểm tra kết nối Internet.';
      } else if (errCode === 'audio-capture') {
        message = 'Không tìm thấy Micro trên thiết bị.';
      }
      const reject = this._rejectStop;
      this._cleanup();
      if (reject) {
        reject(new Error(message));
      } else if (typeof onAutoEnd === 'function') {
        onAutoEnd('', message);
      }
    };

    this.recognition.onend = () => {
      const text = (this.finalTranscript + ' ' + this.interimTranscript).trim();
      const resolve = this._resolveStop;
      const wasManual = this._manualStop;
      this._cleanup();

      if (resolve) {
        resolve(text);
      } else if (!wasManual && typeof onAutoEnd === 'function') {
        onAutoEnd(text, '');
      }
    };

    try {
      this.recognition.start();
    } catch (err) {
      this._cleanup();
      throw new Error(`Không thể bật nhận diện giọng nói: ${err.message || err.name}`);
    }
  }

  stop() {
    if (!this.isListening || !this.recognition) {
      return Promise.resolve((this.finalTranscript + ' ' + this.interimTranscript).trim());
    }
    this._manualStop = true;
    return new Promise((resolve, reject) => {
      this._resolveStop = resolve;
      this._rejectStop = reject;
      try {
        this.recognition.stop();
      } catch {
        const text = (this.finalTranscript + ' ' + this.interimTranscript).trim();
        this._cleanup();
        resolve(text);
      }
    });
  }

  cancel() {
    this._manualStop = true;
    this._resolveStop = null;
    this._rejectStop = null;
    if (this.recognition) {
      try {
        this.recognition.onend = null;
        this.recognition.onerror = null;
        this.recognition.abort();
      } catch {
        // Ignore
      }
    }
    this._cleanup();
  }

  _cleanup() {
    this.isListening = false;
    this.recognition = null;
    this._resolveStop = null;
    this._rejectStop = null;
  }
}
