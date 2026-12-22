import { LANGUAGES, getLanguageByCode } from './languages.js';
import { MEDICAL_PHRASES } from './phrases.js';
import {
  GEMINI_MODELS,
  translateAudioWithGemini,
  translateTextWithGemini,
  testGeminiConnection
} from './gemini.js';
import { translateTextInstant, BrowserSpeechRecognizer } from './instant.js';
import { VoiceRecorder, SpeechPlayer } from './audio.js';

const STORAGE_KEY = 'medtranslate_settings_v1';
const HISTORY_KEY = 'medtranslate_history_v1';

const DEFAULT_SETTINGS = {
  engine: 'instant', // 'instant' (no key needed) | 'gemini' (API key for max clinical precision)
  apiKey: '',
  model: 'gemini-2.5-flash',
  langBottom: 'vi',
  langTop: 'en',
  medicalMode: true,
  flipTop: true,
  autoSpeak: true,
  speechRate: 0.95,
  showBackTranslation: true
};

// ==================== STATE ====================
const state = {
  settings: loadSettings(),
  history: loadHistory(),
  activeMicSide: null, // 'top' | 'bottom' | null
  processingSide: null, // 'top' | 'bottom' | null
  recordingSeconds: 0,
  recordingTimer: null,
  langPickerTarget: null, // 'top' | 'bottom'
  typeTargetSide: null, // 'top' | 'bottom'
  paneData: {
    top: null, // { primary, secondary, backTranslation, alert, terms, langCode }
    bottom: null
  },
  deferredInstallPrompt: null
};

const recorder = new VoiceRecorder();
const speechRecognizer = new BrowserSpeechRecognizer();
const speaker = new SpeechPlayer();

// ==================== DOM REFS ====================
const el = {
  paneTop: document.getElementById('paneTop'),
  paneBottom: document.getElementById('paneBottom'),
  langBtnTop: document.getElementById('langBtnTop'),
  langBtnBottom: document.getElementById('langBtnBottom'),
  flagTop: document.getElementById('flagTop'),
  flagBottom: document.getElementById('flagBottom'),
  langNameTop: document.getElementById('langNameTop'),
  langNameBottom: document.getElementById('langNameBottom'),
  statusTop: document.getElementById('statusTop'),
  statusBottom: document.getElementById('statusBottom'),
  speakBtnTop: document.getElementById('speakBtnTop'),
  speakBtnBottom: document.getElementById('speakBtnBottom'),
  typeBtnTop: document.getElementById('typeBtnTop'),
  typeBtnBottom: document.getElementById('typeBtnBottom'),
  contentTop: document.getElementById('contentTop'),
  contentBottom: document.getElementById('contentBottom'),
  emptyTop: document.getElementById('emptyTop'),
  emptyBottom: document.getElementById('emptyBottom'),
  textBlockTop: document.getElementById('textBlockTop'),
  textBlockBottom: document.getElementById('textBlockBottom'),
  primaryTop: document.getElementById('primaryTop'),
  primaryBottom: document.getElementById('primaryBottom'),
  secondaryTop: document.getElementById('secondaryTop'),
  secondaryBottom: document.getElementById('secondaryBottom'),
  backTransTop: document.getElementById('backTransTop'),
  backTransBottom: document.getElementById('backTransBottom'),
  alertTop: document.getElementById('alertTop'),
  alertBottom: document.getElementById('alertBottom'),
  termsTop: document.getElementById('termsTop'),
  termsBottom: document.getElementById('termsBottom'),
  micBtnTop: document.getElementById('micBtnTop'),
  micBtnBottom: document.getElementById('micBtnBottom'),
  ringTop: document.getElementById('ringTop'),
  ringBottom: document.getElementById('ringBottom'),
  micCaptionTop: document.getElementById('micCaptionTop'),
  micCaptionBottom: document.getElementById('micCaptionBottom'),

  medicalToggleBtn: document.getElementById('medicalToggleBtn'),
  medicalModeLabel: document.getElementById('medicalModeLabel'),
  flipToggleBtn: document.getElementById('flipToggleBtn'),
  swapLangBtn: document.getElementById('swapLangBtn'),
  phrasesBtn: document.getElementById('phrasesBtn'),
  settingsBtn: document.getElementById('settingsBtn'),
  apiAlertDot: document.getElementById('apiAlertDot'),

  toast: document.getElementById('toast'),

  // Language modal
  langModal: document.getElementById('langModal'),
  langModalTitle: document.getElementById('langModalTitle'),
  langSearchInput: document.getElementById('langSearchInput'),
  langList: document.getElementById('langList'),

  // Type modal
  typeModal: document.getElementById('typeModal'),
  typeDirectionHint: document.getElementById('typeDirectionHint'),
  typeTextarea: document.getElementById('typeTextarea'),
  submitTypeBtn: document.getElementById('submitTypeBtn'),

  // Phrases & history modal
  phrasesModal: document.getElementById('phrasesModal'),
  tabPhrases: document.getElementById('tabPhrases'),
  tabHistory: document.getElementById('tabHistory'),
  historyCount: document.getElementById('historyCount'),
  phrasesTabPanel: document.getElementById('phrasesTabPanel'),
  historyTabPanel: document.getElementById('historyTabPanel'),
  phrasesList: document.getElementById('phrasesList'),
  historyList: document.getElementById('historyList'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn'),

  // Settings modal
  settingsModal: document.getElementById('settingsModal'),
  engineSelect: document.getElementById('engineSelect'),
  engineDescHint: document.getElementById('engineDescHint'),
  geminiConfigBox: document.getElementById('geminiConfigBox'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  toggleKeyVisBtn: document.getElementById('toggleKeyVisBtn'),
  testApiBtn: document.getElementById('testApiBtn'),
  apiTestStatus: document.getElementById('apiTestStatus'),
  modelSelect: document.getElementById('modelSelect'),
  autoSpeakToggle: document.getElementById('autoSpeakToggle'),
  speechRateSelect: document.getElementById('speechRateSelect'),
  backTransToggle: document.getElementById('backTransToggle'),
  pwaInstallBtn: document.getElementById('pwaInstallBtn'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn')
};

// ==================== STORAGE HELPERS ====================
function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
  } catch {
    // Storage quota or private mode
  }
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, 40)));
  } catch {
    // Ignore
  }
}

// ==================== TOAST ====================
let toastTimeout = null;
function showToast(message, durationMs = 3200) {
  el.toast.textContent = message;
  el.toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    el.toast.classList.add('hidden');
  }, durationMs);
}

// ==================== RENDER UI ====================
function renderToolbarAndLanguages() {
  const topLang = getLanguageByCode(state.settings.langTop);
  const bottomLang = getLanguageByCode(state.settings.langBottom);

  el.flagTop.textContent = topLang.flag;
  el.langNameTop.textContent = topLang.nativeName;
  el.emptyTop.textContent = topLang.promptHint;

  el.flagBottom.textContent = bottomLang.flag;
  el.langNameBottom.textContent = bottomLang.nativeName;
  el.emptyBottom.textContent = bottomLang.promptHint;

  // Flip orientation
  el.paneTop.classList.toggle('flipped', Boolean(state.settings.flipTop));
  el.flipToggleBtn.classList.toggle('active', Boolean(state.settings.flipTop));

  // Medical mode pill
  el.medicalToggleBtn.classList.toggle('active', Boolean(state.settings.medicalMode));
  el.medicalModeLabel.textContent = state.settings.medicalMode ? 'Chuẩn Y Khoa' : 'Thông thường';

  // Alert dot on settings ONLY if user explicitly chose Gemini mode without a key
  const needsKey = state.settings.engine === 'gemini' && !state.settings.apiKey.trim();
  el.apiAlertDot.classList.toggle('hidden', !needsKey);

  // Update history count badge
  el.historyCount.textContent = String(state.history.length);
}

function renderPane(side) {
  const isTop = side === 'top';
  const data = state.paneData[side];
  const contentEl = isTop ? el.contentTop : el.contentBottom;
  const emptyEl = isTop ? el.emptyTop : el.emptyBottom;
  const blockEl = isTop ? el.textBlockTop : el.textBlockBottom;
  const primaryEl = isTop ? el.primaryTop : el.primaryBottom;
  const secondaryEl = isTop ? el.secondaryTop : el.secondaryBottom;
  const backEl = isTop ? el.backTransTop : el.backTransBottom;
  const alertEl = isTop ? el.alertTop : el.alertBottom;
  const termsEl = isTop ? el.termsTop : el.termsBottom;
  const speakBtn = isTop ? el.speakBtnTop : el.speakBtnBottom;

  if (!data) {
    contentEl.classList.remove('has-text');
    emptyEl.classList.remove('hidden');
    blockEl.classList.add('hidden');
    speakBtn.disabled = true;
    return;
  }

  const lang = getLanguageByCode(data.langCode);
  contentEl.classList.add('has-text');
  emptyEl.classList.add('hidden');
  blockEl.classList.remove('hidden');

  primaryEl.textContent = data.primary || '';
  primaryEl.classList.toggle('rtl', Boolean(lang.rtl));

  secondaryEl.textContent = data.secondary || '';
  secondaryEl.classList.toggle('hidden', !data.secondary);

  if (data.backTranslation && state.settings.showBackTranslation) {
    backEl.textContent = `✓ Kiểm chứng nghĩa: ${data.backTranslation}`;
    backEl.classList.remove('hidden');
  } else {
    backEl.classList.add('hidden');
  }

  if (data.alert) {
    alertEl.textContent = `⚠️ ${data.alert}`;
    alertEl.classList.remove('hidden');
  } else {
    alertEl.classList.add('hidden');
  }

  termsEl.innerHTML = '';
  if (Array.isArray(data.terms) && data.terms.length > 0 && state.settings.medicalMode) {
    data.terms.slice(0, 4).forEach((t) => {
      const chip = document.createElement('span');
      chip.className = 'term-chip';
      const strong = document.createElement('strong');
      strong.textContent = t.sourceTerm;
      chip.appendChild(strong);
      chip.appendChild(document.createTextNode(` → ${t.targetTerm}`));
      if (t.note) {
        chip.appendChild(document.createTextNode(` (${t.note})`));
      }
      termsEl.appendChild(chip);
    });
    termsEl.classList.remove('hidden');
  } else {
    termsEl.classList.add('hidden');
  }

  speakBtn.disabled = !data.primary;
  contentEl.scrollTop = 0;
}

function updateMicButtonsUI() {
  ['top', 'bottom'].forEach((side) => {
    const isTop = side === 'top';
    const btn = isTop ? el.micBtnTop : el.micBtnBottom;
    const ring = isTop ? el.ringTop : el.ringBottom;
    const status = isTop ? el.statusTop : el.statusBottom;
    const caption = isTop ? el.micCaptionTop : el.micCaptionBottom;
    const micIcon = btn.querySelector('.mic-icon');
    const stopIcon = btn.querySelector('.stop-icon');

    const isRec = state.activeMicSide === side;
    const isProc = state.processingSide === side;
    const otherBusy =
      (state.activeMicSide && state.activeMicSide !== side) ||
      (state.processingSide && state.processingSide !== side);

    btn.classList.toggle('recording', isRec);
    btn.classList.toggle('processing', isProc);
    btn.disabled = Boolean(otherBusy || isProc);

    micIcon.classList.toggle('hidden', isRec);
    stopIcon.classList.toggle('hidden', !isRec);

    ring.classList.toggle('active', isRec);
    if (!isRec) {
      ring.style.transform = 'scale(1)';
    }

    status.classList.toggle('recording', isRec);
    if (isRec) {
      const mm = String(Math.floor(state.recordingSeconds / 60)).padStart(2, '0');
      const ss = String(state.recordingSeconds % 60).padStart(2, '0');
      status.textContent = `● Đang nghe ${mm}:${ss}`;
      caption.textContent = isTop ? 'Tap to stop' : 'Nhấn để dừng & dịch';
    } else if (isProc) {
      status.textContent = 'Đang dịch chuẩn xác...';
      caption.textContent = isTop ? 'Translating...' : 'Đang xử lý...';
    } else {
      status.textContent = '';
      const lang = getLanguageByCode(isTop ? state.settings.langTop : state.settings.langBottom);
      caption.textContent = lang.code === 'vi' ? 'Nhấn để nói' : 'Tap to speak';
    }
  });
}

// ==================== MICROPHONE & TRANSLATION FLOW ====================
function isGeminiEngine() {
  return state.settings.engine === 'gemini';
}

function requireEngineReadyOrOpenSettings() {
  if (!isGeminiEngine()) return true;
  if (state.settings.apiKey && state.settings.apiKey.trim()) {
    return true;
  }
  showToast('Bạn đang chọn Gemini AI. Vui lòng nhập Gemini API Key hoặc đổi sang chế độ "Dùng ngay — Miễn phí" trong Cài đặt.', 4000);
  openSettingsModal();
  return false;
}

async function handleMicClick(side) {
  // If currently recording this side -> stop & translate
  if (state.activeMicSide === side) {
    if (isGeminiEngine()) {
      await stopAndTranslateRecording(side);
    } else {
      await stopAndTranslateInstantSpeech(side);
    }
    return;
  }

  // If busy processing -> ignore
  if (state.processingSide) return;

  // Ensure engine is ready
  if (!requireEngineReadyOrOpenSettings()) return;

  // Stop any playing TTS before listening
  speaker.stop();

  if (!isGeminiEngine()) {
    await startInstantSpeechRecognition(side);
    return;
  }

  const ringEl = side === 'top' ? el.ringTop : el.ringBottom;

  try {
    state.activeMicSide = side;
    state.recordingSeconds = 0;
    updateMicButtonsUI();

    await recorder.start({
      maxSeconds: 60,
      onLevel: (lvl) => {
        const scale = 1 + lvl * 0.42;
        ringEl.style.transform = `scale(${scale.toFixed(3)})`;
      },
      onAutoStop: () => {
        if (state.activeMicSide === side) {
          stopAndTranslateRecording(side);
        }
      }
    });

    clearInterval(state.recordingTimer);
    state.recordingTimer = setInterval(() => {
      state.recordingSeconds += 1;
      updateMicButtonsUI();
    }, 1000);
  } catch (err) {
    clearInterval(state.recordingTimer);
    state.activeMicSide = null;
    updateMicButtonsUI();
    showToast(err.message || 'Không thể bắt đầu ghi âm.', 4200);
  }
}

async function startInstantSpeechRecognition(side) {
  const sourceLang = getLanguageByCode(side === 'top' ? state.settings.langTop : state.settings.langBottom);
  const ringEl = side === 'top' ? el.ringTop : el.ringBottom;

  try {
    state.activeMicSide = side;
    state.recordingSeconds = 0;
    updateMicButtonsUI();
    ringEl.style.transform = 'scale(1.18)';

    await speechRecognizer.start({
      bcp47: sourceLang.bcp47,
      onInterim: (liveText) => {
        if (!liveText) return;
        state.paneData[side] = {
          primary: liveText,
          secondary: 'Đang nhận diện giọng nói...',
          backTranslation: '',
          alert: '',
          terms: [],
          langCode: sourceLang.code
        };
        renderPane(side);
      },
      onAutoEnd: (finalText, errMsg) => {
        clearInterval(state.recordingTimer);
        state.activeMicSide = null;
        updateMicButtonsUI();
        if (errMsg) {
          showToast(errMsg, 4000);
          return;
        }
        if (finalText) {
          runTextTranslation(side, finalText);
        } else {
          showToast('Chưa nghe rõ giọng nói. Vui lòng nhấn micro và nói lại.', 3000);
        }
      }
    });

    clearInterval(state.recordingTimer);
    state.recordingTimer = setInterval(() => {
      state.recordingSeconds += 1;
      updateMicButtonsUI();
    }, 1000);
  } catch (err) {
    clearInterval(state.recordingTimer);
    state.activeMicSide = null;
    updateMicButtonsUI();
    showToast(err.message || 'Không thể bật nhận diện giọng nói.', 4200);
  }
}

async function stopAndTranslateInstantSpeech(side) {
  clearInterval(state.recordingTimer);
  state.activeMicSide = null;
  updateMicButtonsUI();

  try {
    const spokenText = await speechRecognizer.stop();
    if (!spokenText || !spokenText.trim()) {
      showToast('Chưa nghe rõ giọng nói. Vui lòng nói rõ hơn rồi nhấn dừng.', 3200);
      return;
    }
    await runTextTranslation(side, spokenText);
  } catch (err) {
    showToast(err.message || 'Lỗi nhận diện giọng nói.', 3600);
  }
}

async function stopAndTranslateRecording(side) {
  clearInterval(state.recordingTimer);
  state.activeMicSide = null;
  state.processingSide = side;
  updateMicButtonsUI();

  let audioResult;
  try {
    audioResult = await recorder.stop();
  } catch (err) {
    state.processingSide = null;
    updateMicButtonsUI();
    showToast(err.message || 'Không thu được âm thanh.', 3500);
    return;
  }

  const targetSide = side === 'top' ? 'bottom' : 'top';
  const sourceLang = getLanguageByCode(side === 'top' ? state.settings.langTop : state.settings.langBottom);
  const targetLang = getLanguageByCode(targetSide === 'top' ? state.settings.langTop : state.settings.langBottom);

  try {
    const result = await translateAudioWithGemini({
      apiKey: state.settings.apiKey,
      model: state.settings.model,
      audioBase64: audioResult.base64,
      mimeType: audioResult.mimeType,
      sourceLang,
      targetLang,
      medicalMode: state.settings.medicalMode,
      recentHistory: state.history
    });

    applyTranslationResult({ side, targetSide, sourceLang, targetLang, result });
  } catch (err) {
    if (err.message === 'NO_API_KEY') {
      openSettingsModal();
    } else {
      showToast(err.message || 'Lỗi dịch thuật. Vui lòng thử lại.', 4500);
    }
  } finally {
    state.processingSide = null;
    updateMicButtonsUI();
  }
}

async function runTextTranslation(side, rawText) {
  const text = (rawText || '').trim();
  if (!text) return;
  if (!requireEngineReadyOrOpenSettings()) return;
  if (state.activeMicSide || state.processingSide) return;

  speaker.stop();
  state.processingSide = side;
  updateMicButtonsUI();

  const targetSide = side === 'top' ? 'bottom' : 'top';
  const sourceLang = getLanguageByCode(side === 'top' ? state.settings.langTop : state.settings.langBottom);
  const targetLang = getLanguageByCode(targetSide === 'top' ? state.settings.langTop : state.settings.langBottom);

  try {
    let result;
    if (isGeminiEngine()) {
      result = await translateTextWithGemini({
        apiKey: state.settings.apiKey,
        model: state.settings.model,
        text,
        sourceLang,
        targetLang,
        medicalMode: state.settings.medicalMode,
        recentHistory: state.history
      });
    } else {
      result = await translateTextInstant({
        text,
        sourceLang,
        targetLang,
        medicalMode: state.settings.medicalMode,
        includeBackTranslation: state.settings.showBackTranslation
      });
    }

    applyTranslationResult({ side, targetSide, sourceLang, targetLang, result });
  } catch (err) {
    if (err.message === 'NO_API_KEY') {
      openSettingsModal();
    } else {
      showToast(err.message || 'Lỗi dịch văn bản. Vui lòng thử lại.', 4500);
    }
  } finally {
    state.processingSide = null;
    updateMicButtonsUI();
  }
}

function applyTranslationResult({ side, targetSide, sourceLang, targetLang, result }) {
  if (!result.sourceText && !result.translatedText) {
    showToast(result.clinicalAlert || 'Không nghe rõ giọng nói. Vui lòng nói rõ hơn và thử lại.', 4000);
    return;
  }

  let alertMessage = result.clinicalAlert || '';
  if (!alertMessage && result.confidence === 'low') {
    alertMessage = 'Độ tin cậy thấp — vui lòng xác nhận lại câu nói để đảm bảo chính xác.';
  }

  // Speaker side sees what they said + literal back-translation for accuracy verification + medical terms
  state.paneData[side] = {
    primary: result.sourceText,
    secondary: `→ ${targetLang.flag} ${result.translatedText}`,
    backTranslation: result.backTranslation,
    alert: alertMessage,
    terms: result.medicalTerms,
    langCode: sourceLang.code
  };

  // Listener side (target) sees the big clean translated text ready to read immediately
  state.paneData[targetSide] = {
    primary: result.translatedText,
    secondary: `${sourceLang.flag} ${result.sourceText}`,
    backTranslation: '',
    alert: result.confidence === 'low' ? alertMessage : '',
    terms: result.medicalTerms,
    langCode: targetLang.code
  };

  renderPane(side);
  renderPane(targetSide);

  // Save to local conversation history
  state.history.unshift({
    id: Date.now(),
    timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    sourceLangCode: sourceLang.code,
    targetLangCode: targetLang.code,
    sourceFlag: sourceLang.flag,
    targetFlag: targetLang.flag,
    sourceText: result.sourceText,
    translatedText: result.translatedText,
    medicalMode: state.settings.medicalMode
  });
  saveHistory();
  el.historyCount.textContent = String(state.history.length);

  // Auto-speak translated output if enabled
  if (state.settings.autoSpeak && result.translatedText) {
    speakSide(targetSide);
  }
}

function speakSide(side) {
  const data = state.paneData[side];
  if (!data || !data.primary) return;

  const lang = getLanguageByCode(data.langCode);
  const btn = side === 'top' ? el.speakBtnTop : el.speakBtnBottom;
  const otherBtn = side === 'top' ? el.speakBtnBottom : el.speakBtnTop;

  otherBtn.classList.remove('speaking');
  speaker.speak(data.primary, lang.bcp47, {
    rate: Number(state.settings.speechRate) || 0.95,
    onStart: () => btn.classList.add('speaking'),
    onEnd: () => btn.classList.remove('speaking')
  });
}

// ==================== MODALS ====================
function openModal(modalEl) {
  modalEl.classList.remove('hidden');
}

function closeModal(modalEl) {
  modalEl.classList.add('hidden');
}

function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

// Language Picker
function openLanguageModal(side) {
  state.langPickerTarget = side;
  el.langModalTitle.textContent =
    side === 'top'
      ? `Chọn ngôn ngữ — Phía trên (${LANGUAGES.length})`
      : `Chọn ngôn ngữ — Phía dưới (${LANGUAGES.length})`;
  el.langSearchInput.value = '';
  renderLanguageList('');
  openModal(el.langModal);
}

function renderLanguageList(query) {
  const q = normalizeSearchText(query.trim());
  const currentCode =
    state.langPickerTarget === 'top' ? state.settings.langTop : state.settings.langBottom;

  const filtered = LANGUAGES.filter(
    (l) =>
      !q ||
      normalizeSearchText(l.nameVi).includes(q) ||
      normalizeSearchText(l.nativeName).includes(q) ||
      normalizeSearchText(l.englishName).includes(q) ||
      normalizeSearchText(l.code).includes(q)
  );

  el.langList.innerHTML = '';
  filtered.forEach((lang) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lang-option${lang.code === currentCode ? ' selected' : ''}`;
    btn.innerHTML = `
      <span class="lang-opt-left">
        <span class="lang-opt-flag">${lang.flag}</span>
        <span>
          <div class="lang-opt-native">${lang.nativeName}</div>
          <div class="lang-opt-vi">${lang.nameVi}</div>
        </span>
      </span>
      <span class="lang-opt-check">${lang.code === currentCode ? '✓' : ''}</span>
    `;
    btn.addEventListener('click', () => {
      if (state.langPickerTarget === 'top') {
        state.settings.langTop = lang.code;
      } else {
        state.settings.langBottom = lang.code;
      }
      saveSettings();
      renderToolbarAndLanguages();
      updateMicButtonsUI();
      closeModal(el.langModal);
    });
    el.langList.appendChild(btn);
  });
}

// Text Input Modal
function openTypeModal(side) {
  state.typeTargetSide = side;
  const srcLang = getLanguageByCode(side === 'top' ? state.settings.langTop : state.settings.langBottom);
  const dstLang = getLanguageByCode(side === 'top' ? state.settings.langBottom : state.settings.langTop);
  el.typeDirectionHint.textContent = `Dịch từ ${srcLang.flag} ${srcLang.nameVi} → ${dstLang.flag} ${dstLang.nameVi}`;
  el.typeTextarea.value = '';
  openModal(el.typeModal);
  setTimeout(() => el.typeTextarea.focus(), 100);
}

// Phrases & History Modal
function renderPhrasesList() {
  el.phrasesList.innerHTML = '';
  MEDICAL_PHRASES.forEach((group) => {
    const title = document.createElement('div');
    title.className = 'phrase-cat';
    title.textContent = group.category;
    el.phrasesList.appendChild(title);

    group.items.forEach((phrase) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'phrase-item';
      btn.textContent = phrase;
      btn.addEventListener('click', () => {
        closeModal(el.phrasesModal);
        runTextTranslation('bottom', phrase);
      });
      el.phrasesList.appendChild(btn);
    });
  });
}

function renderHistoryList() {
  el.historyList.innerHTML = '';
  if (state.history.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'field-hint';
    empty.style.textAlign = 'center';
    empty.style.padding = '28px 0';
    empty.textContent = 'Chưa có lượt hội thoại nào.';
    el.historyList.appendChild(empty);
    return;
  }

  state.history.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'history-card';
    card.innerHTML = `
      <div class="history-meta">
        <span>${item.sourceFlag} → ${item.targetFlag} ${item.medicalMode ? '• Chuẩn Y khoa' : ''}</span>
        <span>${item.timestamp}</span>
      </div>
      <div class="history-src"></div>
      <div class="history-dst"></div>
    `;
    card.querySelector('.history-src').textContent = item.sourceText;
    card.querySelector('.history-dst').textContent = item.translatedText;
    card.addEventListener('click', () => {
      const targetLang = getLanguageByCode(item.targetLangCode);
      speaker.speak(item.translatedText, targetLang.bcp47, {
        rate: Number(state.settings.speechRate) || 0.95
      });
    });
    el.historyList.appendChild(card);
  });
}

function openPhrasesModal(defaultTab = 'phrases') {
  renderPhrasesList();
  renderHistoryList();
  setPhrasesTab(defaultTab);
  openModal(el.phrasesModal);
}

function setPhrasesTab(tab) {
  const isPhrases = tab === 'phrases';
  el.tabPhrases.classList.toggle('active', isPhrases);
  el.tabHistory.classList.toggle('active', !isPhrases);
  el.phrasesTabPanel.classList.toggle('hidden', !isPhrases);
  el.historyTabPanel.classList.toggle('hidden', isPhrases);
}

// Settings Modal
function populateModelSelect() {
  el.modelSelect.innerHTML = '';
  GEMINI_MODELS.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.label;
    el.modelSelect.appendChild(opt);
  });
}

function updateSettingsEngineVisibility(engineVal) {
  const showGemini = engineVal === 'gemini';
  el.geminiConfigBox.classList.toggle('hidden', !showGemini);
  el.engineDescHint.textContent = showGemini
    ? 'Nghe trực tiếp âm thanh qua Gemini AI — tối ưu cao nhất cho tên thuốc, liều lượng và thuật ngữ lâm sàng phức tạp.'
    : 'Dùng được ngay không cần nhập API Key. Có sẵn kiểm chứng dịch ngược và nhận diện thuật ngữ y khoa.';
}

function openSettingsModal() {
  el.engineSelect.value = state.settings.engine || 'instant';
  updateSettingsEngineVisibility(el.engineSelect.value);
  el.apiKeyInput.value = state.settings.apiKey;
  el.apiKeyInput.type = 'password';
  el.toggleKeyVisBtn.textContent = 'Hiện';
  el.modelSelect.value = state.settings.model;
  el.autoSpeakToggle.checked = Boolean(state.settings.autoSpeak);
  el.speechRateSelect.value = String(state.settings.speechRate);
  el.backTransToggle.checked = Boolean(state.settings.showBackTranslation);
  el.apiTestStatus.classList.add('hidden');
  openModal(el.settingsModal);
}

// ==================== EVENT LISTENERS ====================
function bindEvents() {
  // Dedicated microphones on each side
  el.micBtnTop.addEventListener('click', () => handleMicClick('top'));
  el.micBtnBottom.addEventListener('click', () => handleMicClick('bottom'));

  // Dedicated language selectors on each side
  el.langBtnTop.addEventListener('click', () => openLanguageModal('top'));
  el.langBtnBottom.addEventListener('click', () => openLanguageModal('bottom'));

  // Audio playback buttons
  el.speakBtnTop.addEventListener('click', () => speakSide('top'));
  el.speakBtnBottom.addEventListener('click', () => speakSide('bottom'));

  // Keyboard text input buttons
  el.typeBtnTop.addEventListener('click', () => openTypeModal('top'));
  el.typeBtnBottom.addEventListener('click', () => openTypeModal('bottom'));

  // Center control bar
  el.medicalToggleBtn.addEventListener('click', () => {
    state.settings.medicalMode = !state.settings.medicalMode;
    saveSettings();
    renderToolbarAndLanguages();
    renderPane('top');
    renderPane('bottom');
    showToast(
      state.settings.medicalMode
        ? 'Đã bật chế độ Thuật ngữ Chuẩn Y Khoa'
        : 'Đã chuyển sang chế độ Giao tiếp thông thường',
      2200
    );
  });

  el.flipToggleBtn.addEventListener('click', () => {
    state.settings.flipTop = !state.settings.flipTop;
    saveSettings();
    renderToolbarAndLanguages();
    showToast(
      state.settings.flipTop
        ? 'Chế độ đối diện (Nửa trên xoay 180°)'
        : 'Chế độ cùng chiều (Trên - Dưới)',
      1800
    );
  });

  el.swapLangBtn.addEventListener('click', () => {
    const tmp = state.settings.langTop;
    state.settings.langTop = state.settings.langBottom;
    state.settings.langBottom = tmp;
    saveSettings();
    renderToolbarAndLanguages();
    updateMicButtonsUI();
  });

  el.phrasesBtn.addEventListener('click', () => openPhrasesModal('phrases'));
  el.settingsBtn.addEventListener('click', openSettingsModal);

  // Close modals
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close');
      const modal = document.getElementById(targetId);
      if (modal) closeModal(modal);
    });
  });

  [el.langModal, el.typeModal, el.phrasesModal, el.settingsModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  // Search languages
  el.langSearchInput.addEventListener('input', (e) => {
    renderLanguageList(e.target.value);
  });

  // Submit text translation
  el.submitTypeBtn.addEventListener('click', () => {
    const val = el.typeTextarea.value.trim();
    if (!val) return;
    const side = state.typeTargetSide || 'bottom';
    closeModal(el.typeModal);
    runTextTranslation(side, val);
  });

  // Phrases / History tabs
  el.tabPhrases.addEventListener('click', () => setPhrasesTab('phrases'));
  el.tabHistory.addEventListener('click', () => {
    renderHistoryList();
    setPhrasesTab('history');
  });

  el.clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    saveHistory();
    renderHistoryList();
    el.historyCount.textContent = '0';
    showToast('Đã xóa lịch sử hội thoại.', 1800);
  });

  // Settings actions
  el.engineSelect.addEventListener('change', (e) => {
    updateSettingsEngineVisibility(e.target.value);
  });

  el.toggleKeyVisBtn.addEventListener('click', () => {
    const isHidden = el.apiKeyInput.type === 'password';
    el.apiKeyInput.type = isHidden ? 'text' : 'password';
    el.toggleKeyVisBtn.textContent = isHidden ? 'Ẩn' : 'Hiện';
  });

  el.testApiBtn.addEventListener('click', async () => {
    const key = el.apiKeyInput.value.trim();
    const model = el.modelSelect.value;
    el.apiTestStatus.className = 'api-test-status';
    el.apiTestStatus.textContent = 'Đang kiểm tra kết nối Gemini API...';
    el.apiTestStatus.classList.remove('hidden');
    el.testApiBtn.disabled = true;

    try {
      await testGeminiConnection(key, model);
      el.apiTestStatus.className = 'api-test-status ok';
      el.apiTestStatus.textContent = '✓ Kết nối Gemini API thành công! Sẵn sàng dịch chuẩn y khoa.';
    } catch (err) {
      el.apiTestStatus.className = 'api-test-status err';
      el.apiTestStatus.textContent = `✕ ${err.message}`;
    } finally {
      el.testApiBtn.disabled = false;
    }
  });

  el.saveSettingsBtn.addEventListener('click', () => {
    state.settings.engine = el.engineSelect.value || 'instant';
    state.settings.apiKey = el.apiKeyInput.value.trim();
    state.settings.model = el.modelSelect.value;
    state.settings.autoSpeak = el.autoSpeakToggle.checked;
    state.settings.speechRate = Number(el.speechRateSelect.value) || 0.95;
    state.settings.showBackTranslation = el.backTransToggle.checked;
    saveSettings();
    renderToolbarAndLanguages();
    renderPane('top');
    renderPane('bottom');
    closeModal(el.settingsModal);
    showToast('Đã lưu cài đặt.', 1800);
  });

  // PWA Install Prompt (Android Chrome)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    el.pwaInstallBtn.classList.remove('hidden');
  });

  el.pwaInstallBtn.addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    el.pwaInstallBtn.classList.add('hidden');
  });
}

// ==================== PWA SERVICE WORKER ====================
function registerServiceWorker() {
  if (window.Capacitor?.isNativePlatform?.()) return;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Service worker registration skipped on unsupported contexts
      });
    });
  }
}

// ==================== SCREEN WAKE LOCK (KEEP AWAKE DURING CONSULTATION) ====================
let wakeLockSentinel = null;
async function requestScreenWakeLock() {
  if (!('wakeLock' in navigator)) return;
  try {
    if (document.visibilityState === 'visible' && !wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    }
  } catch {
    // Ignore if unsupported or battery saver blocks wake lock
  }
}

function setupWakeLock() {
  if (!('wakeLock' in navigator)) return;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      requestScreenWakeLock();
    }
  });
  // Request on first user interaction as well (some mobile browsers require a gesture)
  window.addEventListener('pointerdown', requestScreenWakeLock, { once: true });
  requestScreenWakeLock();
}

// ==================== INIT ====================
function init() {
  populateModelSelect();
  bindEvents();
  renderToolbarAndLanguages();
  renderPane('top');
  renderPane('bottom');
  updateMicButtonsUI();
  registerServiceWorker();
  setupWakeLock();
}

init();
