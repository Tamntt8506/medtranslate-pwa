export const LANGUAGES = [
  {
    code: 'vi',
    bcp47: 'vi-VN',
    nameVi: 'Tiếng Việt',
    nativeName: 'Tiếng Việt',
    englishName: 'Vietnamese',
    flag: '🇻🇳',
    rtl: false,
    promptHint: 'Nhấn micro để nói...'
  },
  {
    code: 'en',
    bcp47: 'en-US',
    nameVi: 'Tiếng Anh',
    nativeName: 'English',
    englishName: 'English',
    flag: '🇺🇸',
    rtl: false,
    promptHint: 'Tap mic to speak...'
  },
  {
    code: 'zh-CN',
    bcp47: 'zh-CN',
    nameVi: 'Tiếng Trung (Giản thể)',
    nativeName: '中文 (简体)',
    englishName: 'Chinese (Simplified)',
    flag: '🇨🇳',
    rtl: false,
    promptHint: '点击麦克风开始说话...'
  },
  {
    code: 'zh-TW',
    bcp47: 'zh-TW',
    nameVi: 'Tiếng Trung (Phồn thể)',
    nativeName: '中文 (繁體)',
    englishName: 'Chinese (Traditional)',
    flag: '🇹🇼',
    rtl: false,
    promptHint: '點擊麥克風開始說話...'
  },
  {
    code: 'ja',
    bcp47: 'ja-JP',
    nameVi: 'Tiếng Nhật',
    nativeName: '日本語',
    englishName: 'Japanese',
    flag: '🇯🇵',
    rtl: false,
    promptHint: 'マイクを押して話してください...'
  },
  {
    code: 'ko',
    bcp47: 'ko-KR',
    nameVi: 'Tiếng Hàn',
    nativeName: '한국어',
    englishName: 'Korean',
    flag: '🇰🇷',
    rtl: false,
    promptHint: '마이크를 눌러 말하세요...'
  },
  {
    code: 'fr',
    bcp47: 'fr-FR',
    nameVi: 'Tiếng Pháp',
    nativeName: 'Français',
    englishName: 'French',
    flag: '🇫🇷',
    rtl: false,
    promptHint: 'Appuyez sur le micro pour parler...'
  },
  {
    code: 'de',
    bcp47: 'de-DE',
    nameVi: 'Tiếng Đức',
    nativeName: 'Deutsch',
    englishName: 'German',
    flag: '🇩🇪',
    rtl: false,
    promptHint: 'Zum Sprechen auf das Mikrofon tippen...'
  },
  {
    code: 'es',
    bcp47: 'es-ES',
    nameVi: 'Tiếng Tây Ban Nha',
    nativeName: 'Español',
    englishName: 'Spanish',
    flag: '🇪🇸',
    rtl: false,
    promptHint: 'Toca el micrófono para hablar...'
  },
  {
    code: 'ru',
    bcp47: 'ru-RU',
    nameVi: 'Tiếng Nga',
    nativeName: 'Русский',
    englishName: 'Russian',
    flag: '🇷🇺',
    rtl: false,
    promptHint: 'Нажмите на микрофон, чтобы говорить...'
  },
  {
    code: 'th',
    bcp47: 'th-TH',
    nameVi: 'Tiếng Thái',
    nativeName: 'ไทย',
    englishName: 'Thai',
    flag: '🇹🇭',
    rtl: false,
    promptHint: 'แตะไมโครโฟนเพื่อพูด...'
  },
  {
    code: 'km',
    bcp47: 'km-KH',
    nameVi: 'Tiếng Khmer',
    nativeName: 'ភាសាខ្មែរ',
    englishName: 'Khmer',
    flag: '🇰🇭',
    rtl: false,
    promptHint: 'ចុចមីក្រូហ្វូនដើម្បីនិយាយ...'
  },
  {
    code: 'lo',
    bcp47: 'lo-LA',
    nameVi: 'Tiếng Lào',
    nativeName: 'ລາວ',
    englishName: 'Lao',
    flag: '🇱🇦',
    rtl: false,
    promptHint: 'ກົດໄມໂຄຣໂຟນເພື່ອເວົ້າ...'
  },
  {
    code: 'id',
    bcp47: 'id-ID',
    nameVi: 'Tiếng Indonesia',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    flag: '🇮🇩',
    rtl: false,
    promptHint: 'Ketuk mikrofon untuk berbicara...'
  },
  {
    code: 'ar',
    bcp47: 'ar-SA',
    nameVi: 'Tiếng Ả Rập',
    nativeName: 'العربية',
    englishName: 'Arabic',
    flag: '🇸🇦',
    rtl: true,
    promptHint: 'اضغط على الميكروفون للتحدث...'
  },
  {
    code: 'pt',
    bcp47: 'pt-BR',
    nameVi: 'Tiếng Bồ Đào Nha',
    nativeName: 'Português',
    englishName: 'Portuguese',
    flag: '🇧🇷',
    rtl: false,
    promptHint: 'Toque no microfone para falar...'
  },
  {
    code: 'it',
    bcp47: 'it-IT',
    nameVi: 'Tiếng Ý',
    nativeName: 'Italiano',
    englishName: 'Italian',
    flag: '🇮🇹',
    rtl: false,
    promptHint: 'Tocca il microfono per parlare...'
  },
  {
    code: 'hi',
    bcp47: 'hi-IN',
    nameVi: 'Tiếng Hindi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    flag: '🇮🇳',
    rtl: false,
    promptHint: 'बोलने के लिए माइक दबाएं...'
  }
];

export function getLanguageByCode(code) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}
