/**
 * Gemini API Medical Translation & Multimodal Speech Engine
 * Uses structured JSON schema output + low temperature (0.1) for clinical precision.
 */

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export const GEMINI_MODELS = [
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash (Khuyên dùng - Nhanh & chính xác cao)'
  },
  {
    id: 'gemini-2.5-pro',
    label: 'Gemini 2.5 Pro (Độ chính xác y khoa tối đa)'
  }
];

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    sourceText: {
      type: 'STRING',
      description: 'Exact verbatim transcription of the spoken audio or input text in the source language, correcting obvious ASR homophones using medical context.'
    },
    translatedText: {
      type: 'STRING',
      description: 'High-accuracy translation in the target language.'
    },
    backTranslation: {
      type: 'STRING',
      description: 'Literal, faithful back-translation of translatedText back into the source language so the speaker can verify clinical meaning accuracy.'
    },
    medicalTerms: {
      type: 'ARRAY',
      description: 'Key clinical/medical terms identified in the utterance (max 4 items). Empty array if none.',
      items: {
        type: 'OBJECT',
        properties: {
          sourceTerm: { type: 'STRING' },
          targetTerm: { type: 'STRING' },
          note: {
            type: 'STRING',
            description: 'Short standardization note (e.g., ICD-10/INN generic name or brief plain clarification in source language).'
          }
        },
        required: ['sourceTerm', 'targetTerm', 'note']
      }
    },
    confidence: {
      type: 'STRING',
      enum: ['high', 'medium', 'low'],
      description: 'Overall confidence in transcription and translation accuracy.'
    },
    clinicalAlert: {
      type: 'STRING',
      description: 'Optional brief safety alert in the source language ONLY if audio was unclear/inaudible, an ambiguous drug dosage/allergy needs verbal confirmation, or an emergency red-flag symptom was mentioned. Empty string if no alert.'
    }
  },
  required: ['sourceText', 'translatedText', 'backTranslation', 'medicalTerms', 'confidence', 'clinicalAlert']
};

function buildSystemInstruction(medicalMode) {
  if (medicalMode) {
    return [
      'You are an accredited senior clinical medical interpreter (WHO / ICD-10 / SNOMED-CT / INN pharmacology standards).',
      'Your sole job is ultra-accurate bidirectional speech/text interpretation between clinicians and patients.',
      'STRICT CLINICAL SAFETY RULES:',
      '1. Use standardized, clinically exact medical terminology appropriate for healthcare communication (e.g., standard Vietnamese Ministry of Health medical terms when translating to Vietnamese, standard clinical English when translating to English).',
      '2. NEVER alter, round, omit, or guess numbers, dosages (mg, mcg, mL, IU, mmol/L, mmHg), drug names (preserve INN generic / brand names accurately), routes of administration (PO, IV, IM, SC), frequencies, laterality (left/right/bilateral), or symptom durations.',
      '3. NEVER add medical advice, diagnoses, or commentary into translatedText. Translate ONLY what the speaker actually communicated, preserving tone and intent.',
      '4. When transcribing audio, listen carefully for medical terms, drug names, and accents. If audio is silent, purely background noise, or unintelligible, set sourceText to "" and confidence to "low" and explain clearly in clinicalAlert.',
      '5. Provide an honest literal backTranslation into the source language so the speaker can confirm zero distortion.',
      '6. Extract up to 4 notable medical terms into medicalTerms if clinical vocabulary is present.'
    ].join('\n');
  }

  return [
    'You are a professional high-accuracy human interpreter for real-time bilingual conversation.',
    '1. Transcribe the input verbatim in the source language and translate accurately, naturally, and faithfully into the target language.',
    '2. Preserve all numbers, names, dates, and exact intent without adding or removing information.',
    '3. If audio is silent or unintelligible, set sourceText to "" and confidence to "low" and note it briefly in clinicalAlert.',
    '4. Provide a concise backTranslation in the source language so the speaker can verify accuracy. Leave medicalTerms empty unless clear technical terms appear.'
  ].join('\n');
}

function formatContextBlock(recentHistory) {
  if (!recentHistory || recentHistory.length === 0) return '';
  const slice = recentHistory.slice(0, 3).reverse();
  const lines = slice.map(
    (item, idx) =>
      `[Turn ${idx + 1}] (${item.sourceLangCode} -> ${item.targetLangCode}) "${item.sourceText}" => "${item.translatedText}"`
  );
  return `\nRecent conversation context (use ONLY to disambiguate pronouns or follow-ups, do NOT re-translate previous turns):\n${lines.join('\n')}\n`;
}

async function callGemini({ apiKey, model, systemInstruction, userParts }) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('NO_API_KEY');
  }

  const endpoint = `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const body = {
    systemInstruction: {
      parts: [{ text: systemInstruction }]
    },
    contents: [
      {
        role: 'user',
        parts: userParts
      }
    ],
    generationConfig: {
      temperature: 0.1,
      topP: 0.8,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA
    }
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45000);

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Quá thời gian phản hồi (45 giây). Vui lòng kiểm tra kết nối mạng và thử lại.');
    }
    throw new Error('Không thể kết nối tới Gemini API. Vui lòng kiểm tra kết nối Internet.');
  }
  clearTimeout(timeoutId);

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const msg = data?.error?.message || `Lỗi máy chủ (${response.status})`;
    if (response.status === 400 && msg.toLowerCase().includes('api key')) {
      throw new Error('API Key không hợp lệ. Vui lòng kiểm tra lại trong phần Cài đặt.');
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error('API Key không có quyền truy cập hoặc không hợp lệ. Vui lòng kiểm tra lại.');
    }
    if (response.status === 429) {
      throw new Error('Đã vượt quá giới hạn lượt gọi Gemini API (Rate limit). Vui lòng đợi vài giây rồi thử lại.');
    }
    throw new Error(`Lỗi Gemini API: ${msg}`);
  }

  const candidate = data?.candidates?.[0];
  const rawText = candidate?.content?.parts?.map((p) => p.text || '').join('').trim();

  if (!rawText) {
    const finishReason = candidate?.finishReason || 'UNKNOWN';
    throw new Error(`Không nhận được kết quả dịch (Lý do: ${finishReason}). Vui lòng thử lại.`);
  }

  try {
    const parsed = JSON.parse(rawText);
    return {
      sourceText: (parsed.sourceText || '').trim(),
      translatedText: (parsed.translatedText || '').trim(),
      backTranslation: (parsed.backTranslation || '').trim(),
      medicalTerms: Array.isArray(parsed.medicalTerms) ? parsed.medicalTerms : [],
      confidence: parsed.confidence || 'high',
      clinicalAlert: (parsed.clinicalAlert || '').trim()
    };
  } catch {
    // Graceful fallback if JSON somehow wrapped in fences
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      sourceText: (parsed.sourceText || '').trim(),
      translatedText: (parsed.translatedText || '').trim(),
      backTranslation: (parsed.backTranslation || '').trim(),
      medicalTerms: Array.isArray(parsed.medicalTerms) ? parsed.medicalTerms : [],
      confidence: parsed.confidence || 'high',
      clinicalAlert: (parsed.clinicalAlert || '').trim()
    };
  }
}

export async function translateAudioWithGemini({
  apiKey,
  model = 'gemini-2.5-flash',
  audioBase64,
  mimeType,
  sourceLang,
  targetLang,
  medicalMode = true,
  recentHistory = []
}) {
  const systemInstruction = buildSystemInstruction(medicalMode);
  const contextText = formatContextBlock(recentHistory);

  const instructionText = [
    `Listen to the attached audio recording.`,
    `Expected speaker language: ${sourceLang.englishName} (${sourceLang.nativeName}, BCP-47: ${sourceLang.bcp47}).`,
    `Target translation language: ${targetLang.englishName} (${targetLang.nativeName}, BCP-47: ${targetLang.bcp47}).`,
    `Mode: ${medicalMode ? 'STRICT STANDARD MEDICAL TERMINOLOGY' : 'GENERAL CONVERSATION'}.`,
    contextText,
    `Transcribe the audio accurately in ${sourceLang.englishName}, translate it with maximum precision into ${targetLang.englishName}, and return the required JSON object.`
  ].join('\n');

  return callGemini({
    apiKey,
    model,
    systemInstruction,
    userParts: [
      {
        inlineData: {
          mimeType,
          data: audioBase64
        }
      },
      { text: instructionText }
    ]
  });
}

export async function translateTextWithGemini({
  apiKey,
  model = 'gemini-2.5-flash',
  text,
  sourceLang,
  targetLang,
  medicalMode = true,
  recentHistory = []
}) {
  const systemInstruction = buildSystemInstruction(medicalMode);
  const contextText = formatContextBlock(recentHistory);

  const prompt = [
    `Source language: ${sourceLang.englishName} (${sourceLang.nativeName}, BCP-47: ${sourceLang.bcp47}).`,
    `Target language: ${targetLang.englishName} (${targetLang.nativeName}, BCP-47: ${targetLang.bcp47}).`,
    `Mode: ${medicalMode ? 'STRICT STANDARD MEDICAL TERMINOLOGY' : 'GENERAL CONVERSATION'}.`,
    contextText,
    `Text to translate:`,
    `"""${text}"""`,
    `Return the required JSON object.`
  ].join('\n');

  return callGemini({
    apiKey,
    model,
    systemInstruction,
    userParts: [{ text: prompt }]
  });
}

export async function testGeminiConnection(apiKey, model = 'gemini-2.5-flash') {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Vui lòng nhập Gemini API Key trước khi kiểm tra.');
  }

  const endpoint = `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
      generationConfig: { maxOutputTokens: 8 }
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Kết nối thất bại (HTTP ${response.status})`);
  }

  return true;
}
