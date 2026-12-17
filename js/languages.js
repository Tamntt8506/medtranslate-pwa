export const LANGUAGES = [
  // Nhóm ngôn ngữ phổ biến nhất tại Việt Nam & Y tế quốc tế
  { code: 'vi', bcp47: 'vi-VN', nameVi: 'Tiếng Việt', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', flag: '🇻🇳', rtl: false, promptHint: 'Nhấn micro để nói...' },
  { code: 'en', bcp47: 'en-US', nameVi: 'Tiếng Anh', nativeName: 'English', englishName: 'English', flag: '🇺🇸', rtl: false, promptHint: 'Tap mic to speak...' },
  { code: 'zh-CN', bcp47: 'zh-CN', nameVi: 'Tiếng Trung (Giản thể)', nativeName: '中文 (简体)', englishName: 'Chinese (Simplified)', flag: '🇨🇳', rtl: false, promptHint: '点击麦克风开始说话...' },
  { code: 'zh-TW', bcp47: 'zh-TW', nameVi: 'Tiếng Trung (Phồn thể)', nativeName: '中文 (繁體)', englishName: 'Chinese (Traditional)', flag: '🇹🇼', rtl: false, promptHint: '點擊麥克風開始說話...' },
  { code: 'ja', bcp47: 'ja-JP', nameVi: 'Tiếng Nhật', nativeName: '日本語', englishName: 'Japanese', flag: '🇯🇵', rtl: false, promptHint: 'マイクを押して話してください...' },
  { code: 'ko', bcp47: 'ko-KR', nameVi: 'Tiếng Hàn', nativeName: '한국어', englishName: 'Korean', flag: '🇰🇷', rtl: false, promptHint: '마이크를 눌러 말하세요...' },
  { code: 'fr', bcp47: 'fr-FR', nameVi: 'Tiếng Pháp', nativeName: 'Français', englishName: 'French', flag: '🇫🇷', rtl: false, promptHint: 'Appuyez sur le micro pour parler...' },
  { code: 'de', bcp47: 'de-DE', nameVi: 'Tiếng Đức', nativeName: 'Deutsch', englishName: 'German', flag: '🇩🇪', rtl: false, promptHint: 'Zum Sprechen auf das Mikrofon tippen...' },
  { code: 'es', bcp47: 'es-ES', nameVi: 'Tiếng Tây Ban Nha', nativeName: 'Español', englishName: 'Spanish', flag: '🇪🇸', rtl: false, promptHint: 'Toca el micrófono para hablar...' },
  { code: 'ru', bcp47: 'ru-RU', nameVi: 'Tiếng Nga', nativeName: 'Русский', englishName: 'Russian', flag: '🇷🇺', rtl: false, promptHint: 'Нажмите на микрофон, чтобы говорить...' },

  // Đông Nam Á & Châu Á
  { code: 'th', bcp47: 'th-TH', nameVi: 'Tiếng Thái', nativeName: 'ไทย', englishName: 'Thai', flag: '🇹🇭', rtl: false, promptHint: 'แตะไมโครโฟนเพื่อพูด...' },
  { code: 'km', bcp47: 'km-KH', nameVi: 'Tiếng Khmer (Campuchia)', nativeName: 'ភាសាខ្មែរ', englishName: 'Khmer', flag: '🇰🇭', rtl: false, promptHint: 'ចុចមីក្រូហ្វូនដើម្បីនិយាយ...' },
  { code: 'lo', bcp47: 'lo-LA', nameVi: 'Tiếng Lào', nativeName: 'ລາວ', englishName: 'Lao', flag: '🇱🇦', rtl: false, promptHint: 'ກົດໄມໂຄຣໂຟນເພື່ອເວົ້າ...' },
  { code: 'id', bcp47: 'id-ID', nameVi: 'Tiếng Indonesia', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', flag: '🇮🇩', rtl: false, promptHint: 'Ketuk mikrofon untuk berbicara...' },
  { code: 'ms', bcp47: 'ms-MY', nameVi: 'Tiếng Mã Lai (Malaysia)', nativeName: 'Bahasa Melayu', englishName: 'Malay', flag: '🇲🇾', rtl: false, promptHint: 'Ketik mikrofon untuk bercakap...' },
  { code: 'tl', bcp47: 'fil-PH', nameVi: 'Tiếng Philippines (Tagalog)', nativeName: 'Filipino / Tagalog', englishName: 'Filipino (Tagalog)', flag: '🇵🇭', rtl: false, promptHint: 'Pindutin ang mikropono upang magsalita...' },
  { code: 'my', bcp47: 'my-MM', nameVi: 'Tiếng Myanmar (Miến Điện)', nativeName: 'မြန်မာဘာသာ', englishName: 'Burmese (Myanmar)', flag: '🇲🇲', rtl: false, promptHint: 'စကားပြောရန် မိုက်ခရိုဖုန်းကို နှိပ်ပါ...' },
  { code: 'hi', bcp47: 'hi-IN', nameVi: 'Tiếng Hindi (Ấn Độ)', nativeName: 'हिन्दी', englishName: 'Hindi', flag: '🇮🇳', rtl: false, promptHint: 'बोलने के लिए माइक दबाएं...' },
  { code: 'bn', bcp47: 'bn-BD', nameVi: 'Tiếng Bengal (Bangladesh)', nativeName: 'বাংলা', englishName: 'Bengali', flag: '🇧🇩', rtl: false, promptHint: 'কথা বলতে মাইক চাপুন...' },
  { code: 'ta', bcp47: 'ta-IN', nameVi: 'Tiếng Tamil', nativeName: 'தமிழ்', englishName: 'Tamil', flag: '🇮🇳', rtl: false, promptHint: 'பேச மைக்கைத் தட்டவும்...' },
  { code: 'te', bcp47: 'te-IN', nameVi: 'Tiếng Telugu', nativeName: 'తెలుగు', englishName: 'Telugu', flag: '🇮🇳', rtl: false, promptHint: 'మాట్లాడటానికి మైక్ నొక్కండి...' },
  { code: 'ur', bcp47: 'ur-PK', nameVi: 'Tiếng Urdu (Pakistan)', nativeName: 'اردو', englishName: 'Urdu', flag: '🇵🇰', rtl: true, promptHint: 'بولنے کے لیے مائیک دبائیں...' },
  { code: 'ne', bcp47: 'ne-NP', nameVi: 'Tiếng Nepal', nativeName: 'नेपाली', englishName: 'Nepali', flag: '🇳🇵', rtl: false, promptHint: 'बोल्नको लागि माइक थिच्नुहोस्...' },
  { code: 'si', bcp47: 'si-LK', nameVi: 'Tiếng Sinhala (Sri Lanka)', nativeName: 'සිංහල', englishName: 'Sinhala', flag: '🇱🇰', rtl: false, promptHint: 'කතා කිරීමට මයික්‍රෆෝනය ඔබන්න...' },
  { code: 'mn', bcp47: 'mn-MN', nameVi: 'Tiếng Mông Cổ', nativeName: 'Монгол', englishName: 'Mongolian', flag: '🇲🇳', rtl: false, promptHint: 'Ярихын тулд микрофон дээр дарна уу...' },
  { code: 'kk', bcp47: 'kk-KZ', nameVi: 'Tiếng Kazakhstan', nativeName: 'Қазақ тілі', englishName: 'Kazakh', flag: '🇰🇿', rtl: false, promptHint: 'Сөйлеу үшін микрофонды басыңыз...' },
  { code: 'uz', bcp47: 'uz-UZ', nameVi: 'Tiếng Uzbekistan', nativeName: 'Oʻzbekcha', englishName: 'Uzbek', flag: '🇺🇿', rtl: false, promptHint: 'Gapirish uchun mikrofonni bosing...' },
  { code: 'az', bcp47: 'az-AZ', nameVi: 'Tiếng Azerbaijan', nativeName: 'Azərbaycan dili', englishName: 'Azerbaijani', flag: '🇦🇿', rtl: false, promptHint: 'Danışmaq üçün mikrofona toxunun...' },
  { code: 'ka', bcp47: 'ka-GE', nameVi: 'Tiếng Gruzia (Georgia)', nativeName: 'ქართული', englishName: 'Georgian', flag: '🇬🇪', rtl: false, promptHint: 'სასაუბროდ დააჭირეთ მიკროფონს...' },

  // Trung Đông
  { code: 'ar', bcp47: 'ar-SA', nameVi: 'Tiếng Ả Rập', nativeName: 'العربية', englishName: 'Arabic', flag: '🇸🇦', rtl: true, promptHint: 'اضغط على الميكروفون للتحدث...' },
  { code: 'fa', bcp47: 'fa-IR', nameVi: 'Tiếng Ba Tư (Iran)', nativeName: 'فارسی', englishName: 'Persian (Farsi)', flag: '🇮🇷', rtl: true, promptHint: 'برای صحبت روی میکروفون بزنید...' },
  { code: 'he', bcp47: 'he-IL', nameVi: 'Tiếng Do Thái (Israel)', nativeName: 'עברית', englishName: 'Hebrew', flag: '🇮🇱', rtl: true, promptHint: 'הקש על המיקרופון כדי לדבר...' },
  { code: 'tr', bcp47: 'tr-TR', nameVi: 'Tiếng Thổ Nhĩ Kỳ', nativeName: 'Türkçe', englishName: 'Turkish', flag: '🇹🇷', rtl: false, promptHint: 'Konuşmak için mikrofona dokunun...' },

  // Châu Âu & Châu Mỹ
  { code: 'pt', bcp47: 'pt-BR', nameVi: 'Tiếng Bồ Đào Nha', nativeName: 'Português', englishName: 'Portuguese', flag: '🇧🇷', rtl: false, promptHint: 'Toque no microfone para falar...' },
  { code: 'it', bcp47: 'it-IT', nameVi: 'Tiếng Ý', nativeName: 'Italiano', englishName: 'Italian', flag: '🇮🇹', rtl: false, promptHint: 'Tocca il microfono per parlare...' },
  { code: 'nl', bcp47: 'nl-NL', nameVi: 'Tiếng Hà Lan', nativeName: 'Nederlands', englishName: 'Dutch', flag: '🇳🇱', rtl: false, promptHint: 'Tik op de microfoon om te spreken...' },
  { code: 'pl', bcp47: 'pl-PL', nameVi: 'Tiếng Ba Lan', nativeName: 'Polski', englishName: 'Polish', flag: '🇵🇱', rtl: false, promptHint: 'Dotknij mikrofonu, aby mówić...' },
  { code: 'uk', bcp47: 'uk-UA', nameVi: 'Tiếng Ukraina', nativeName: 'Українська', englishName: 'Ukrainian', flag: '🇺🇦', rtl: false, promptHint: 'Натисніть на мікрофон, щоб говорити...' },
  { code: 'cs', bcp47: 'cs-CZ', nameVi: 'Tiếng Séc', nativeName: 'Čeština', englishName: 'Czech', flag: '🇨🇿', rtl: false, promptHint: 'Klepněte na mikrofon a mluvte...' },
  { code: 'sk', bcp47: 'sk-SK', nameVi: 'Tiếng Slovakia', nativeName: 'Slovenčina', englishName: 'Slovak', flag: '🇸🇰', rtl: false, promptHint: 'Klepnite na mikrofón a hovorte...' },
  { code: 'hu', bcp47: 'hu-HU', nameVi: 'Tiếng Hungary', nativeName: 'Magyar', englishName: 'Hungarian', flag: '🇭🇺', rtl: false, promptHint: 'Koppintson a mikrofonra a beszédhez...' },
  { code: 'ro', bcp47: 'ro-RO', nameVi: 'Tiếng Romania', nativeName: 'Română', englishName: 'Romanian', flag: '🇷🇴', rtl: false, promptHint: 'Atinge microfonul pentru a vorbi...' },
  { code: 'bg', bcp47: 'bg-BG', nameVi: 'Tiếng Bulgaria', nativeName: 'Български', englishName: 'Bulgarian', flag: '🇧🇬', rtl: false, promptHint: 'Докоснете микрофона, за да говорите...' },
  { code: 'el', bcp47: 'el-GR', nameVi: 'Tiếng Hy Lạp', nativeName: 'Ελληνικά', englishName: 'Greek', flag: '🇬🇷', rtl: false, promptHint: 'Πατήστε το μικρόφωνο για να μιλήσετε...' },
  { code: 'sv', bcp47: 'sv-SE', nameVi: 'Tiếng Thụy Điển', nativeName: 'Svenska', englishName: 'Swedish', flag: '🇸🇪', rtl: false, promptHint: 'Tryck på mikrofonen för att tala...' },
  { code: 'no', bcp47: 'nb-NO', nameVi: 'Tiếng Na Uy', nativeName: 'Norsk', englishName: 'Norwegian', flag: '🇳🇴', rtl: false, promptHint: 'Trykk på mikrofonen for å snakke...' },
  { code: 'da', bcp47: 'da-DK', nameVi: 'Tiếng Đan Mạch', nativeName: 'Dansk', englishName: 'Danish', flag: '🇩🇰', rtl: false, promptHint: 'Tryk på mikrofonen for at tale...' },
  { code: 'fi', bcp47: 'fi-FI', nameVi: 'Tiếng Phần Lan', nativeName: 'Suomi', englishName: 'Finnish', flag: '🇫🇮', rtl: false, promptHint: 'Napauta mikrofonia puhuaksesi...' },
  { code: 'hr', bcp47: 'hr-HR', nameVi: 'Tiếng Croatia', nativeName: 'Hrvatski', englishName: 'Croatian', flag: '🇭🇷', rtl: false, promptHint: 'Dodirnite mikrofon za govor...' },
  { code: 'sr', bcp47: 'sr-RS', nameVi: 'Tiếng Serbia', nativeName: 'Српски', englishName: 'Serbian', flag: '🇷🇸', rtl: false, promptHint: 'Додирните микрофон да бисте говорили...' },
  { code: 'sl', bcp47: 'sl-SI', nameVi: 'Tiếng Slovenia', nativeName: 'Slovenščina', englishName: 'Slovenian', flag: '🇸🇮', rtl: false, promptHint: 'Tapnite mikrofon za govor...' },
  { code: 'lt', bcp47: 'lt-LT', nameVi: 'Tiếng Litva', nativeName: 'Lietuvių', englishName: 'Lithuanian', flag: '🇱🇹', rtl: false, promptHint: 'Palieskite mikrofoną, kad kalbėtumėte...' },
  { code: 'lv', bcp47: 'lv-LV', nameVi: 'Tiếng Latvia', nativeName: 'Latviešu', englishName: 'Latvian', flag: '🇱🇻', rtl: false, promptHint: 'Pieskarieties mikrofonam, lai runātu...' },
  { code: 'et', bcp47: 'et-EE', nameVi: 'Tiếng Estonia', nativeName: 'Eesti', englishName: 'Estonian', flag: '🇪🇪', rtl: false, promptHint: 'Puudutage rääkimiseks mikrofoni...' },
  { code: 'ca', bcp47: 'ca-ES', nameVi: 'Tiếng Catalan', nativeName: 'Català', englishName: 'Catalan', flag: '🇪🇸', rtl: false, promptHint: 'Toca el micròfon per parlar...' },

  // Châu Phi
  { code: 'sw', bcp47: 'sw-KE', nameVi: 'Tiếng Swahili (Đông Phi)', nativeName: 'Kiswahili', englishName: 'Swahili', flag: '🇰🇪', rtl: false, promptHint: 'Gusa maikrofoni ili uzungumze...' },
  { code: 'am', bcp47: 'am-ET', nameVi: 'Tiếng Amharic (Ethiopia)', nativeName: 'አማርኛ', englishName: 'Amharic', flag: '🇪🇹', rtl: false, promptHint: 'ለመናገር ማይክሮፎኑን ይንኩ...' },
  { code: 'af', bcp47: 'af-ZA', nameVi: 'Tiếng Afrikaans (Nam Phi)', nativeName: 'Afrikaans', englishName: 'Afrikaans', flag: '🇿🇦', rtl: false, promptHint: 'Tik die mikrofoon om te praat...' }
];

export function getLanguageByCode(code) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}
