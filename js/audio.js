/**
 * Cross-platform Audio Recorder (iPhone Safari + Android Chrome) & Text-to-Speech Engine
 */

function pickSupportedMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/mp4',
    'audio/aac',
    'audio/ogg;codecs=opus',
    'audio/ogg'
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    } catch {
      // Ignore browser quirk
    }
  }
  return '';
}

function sanitizeGeminiMimeType(rawMimeType) {
  const base = (rawMimeType || '').split(';')[0].trim().toLowerCase();
  const allowed = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/aac', 'audio/flac'];
  if (allowed.includes(base)) return base;
  // Fallback for iOS Safari when recorder.mimeType is empty
  if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
    return 'audio/mp4';
  }
  return 'audio/webm';
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không thể đọc dữ liệu âm thanh đã ghi.'));
    reader.readAsDataURL(blob);
  });
}

export class VoiceRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.stream = null;
    this.chunks = [];
    this.startTime = 0;
    this.audioContext = null;
    this.analyser = null;
    this.levelFrameId = null;
    this.maxDurationTimer = null;
    this.isRecording = false;
    this._stopPromiseResolve = null;
    this._stopPromiseReject = null;
  }

  async start({ onLevel, onAutoStop, maxSeconds = 60 } = {}) {
    if (this.isRecording) {
      await this.cancel();
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error(
        'Trình duyệt không hỗ trợ ghi âm hoặc trang chưa chạy trên HTTPS / localhost. Vui lòng mở qua HTTPS để dùng micro trên điện thoại.'
      );
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        throw new Error('Bạn chưa cấp quyền Micro. Vui lòng bật quyền Micro cho trình duyệt trong Cài đặt điện thoại.');
      }
      if (err.name === 'NotFoundError') {
        throw new Error('Không tìm thấy thiết bị Micro trên máy này.');
      }
      throw new Error(`Không thể mở Micro: ${err.message || err.name}`);
    }

    const chosenMime = pickSupportedMimeType();
    const options = chosenMime ? { mimeType: chosenMime } : undefined;

    try {
      this.mediaRecorder = options ? new MediaRecorder(this.stream, options) : new MediaRecorder(this.stream);
    } catch {
      this.mediaRecorder = new MediaRecorder(this.stream);
    }

    this.chunks = [];
    this.startTime = Date.now();
    this.isRecording = true;

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    this.mediaRecorder.onerror = () => {
      const reject = this._stopPromiseReject;
      this._cleanup();
      if (reject) reject(new Error('Gặp lỗi trong quá trình ghi âm.'));
    };

    this.mediaRecorder.onstop = async () => {
      const durationMs = Date.now() - this.startTime;
      const rawMime = this.mediaRecorder?.mimeType || chosenMime || '';
      const cleanMime = sanitizeGeminiMimeType(rawMime);
      const chunksCopy = this.chunks.slice();
      const resolve = this._stopPromiseResolve;
      const reject = this._stopPromiseReject;

      this._cleanup();

      if (!resolve) return;

      if (durationMs < 400 || chunksCopy.length === 0) {
        reject(new Error('Đoạn ghi âm quá ngắn. Hãy nhấn micro, nói rõ câu rồi nhấn dừng.'));
        return;
      }

      try {
        const blob = new Blob(chunksCopy, { type: cleanMime });
        if (blob.size < 400) {
          reject(new Error('Không thu được âm thanh. Vui lòng kiểm tra micro và nói lại.'));
          return;
        }
        const base64 = await blobToBase64(blob);
        resolve({ base64, mimeType: cleanMime, durationMs });
      } catch (err) {
        reject(err);
      }
    };

    // Start live audio level visualization if available
    if (typeof onLevel === 'function') {
      this._startLevelMeter(onLevel);
    }

    // Use small timeslice on non-iOS for reliability; standard start() on iOS Safari avoids fragmentation issues
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      this.mediaRecorder.start();
    } else {
      this.mediaRecorder.start(250);
    }

    this.maxDurationTimer = setTimeout(() => {
      if (this.isRecording && typeof onAutoStop === 'function') {
        onAutoStop();
      }
    }, maxSeconds * 1000);
  }

  stop() {
    if (!this.isRecording || !this.mediaRecorder) {
      return Promise.reject(new Error('Không có phiên ghi âm nào đang chạy.'));
    }

    return new Promise((resolve, reject) => {
      this._stopPromiseResolve = resolve;
      this._stopPromiseReject = reject;
      try {
        if (this.mediaRecorder.state !== 'inactive') {
          this.mediaRecorder.stop();
        } else {
          this._cleanup();
          reject(new Error('Phiên ghi âm đã kết thúc.'));
        }
      } catch (err) {
        this._cleanup();
        reject(err);
      }
    });
  }

  async cancel() {
    this._stopPromiseResolve = null;
    this._stopPromiseReject = null;
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.onstop = null;
        this.mediaRecorder.stop();
      } catch {
        // Ignore
      }
    }
    this._cleanup();
  }

  _startLevelMeter(onLevel) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.audioContext = new AudioCtx();
      const source = this.audioContext.createMediaStreamSource(this.stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);
      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      const tick = () => {
        if (!this.isRecording || !this.analyser) return;
        this.analyser.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const v = (dataArray[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / dataArray.length);
        onLevel(Math.min(1, rms * 4.5));
        this.levelFrameId = requestAnimationFrame(tick);
      };
      this.levelFrameId = requestAnimationFrame(tick);
    } catch {
      // Visualizer is optional; recording continues cleanly
    }
  }

  _cleanup() {
    this.isRecording = false;
    if (this.maxDurationTimer) {
      clearTimeout(this.maxDurationTimer);
      this.maxDurationTimer = null;
    }
    if (this.levelFrameId) {
      cancelAnimationFrame(this.levelFrameId);
      this.levelFrameId = null;
    }
    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch {
        // Ignore
      }
      this.audioContext = null;
      this.analyser = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore
        }
      });
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.chunks = [];
    this._stopPromiseResolve = null;
    this._stopPromiseReject = null;
  }
}

function getCapacitorTTSPlugin() {
  if (typeof window === 'undefined') return null;
  if (window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.TextToSpeech) {
    return window.Capacitor.Plugins.TextToSpeech;
  }
  return null;
}

export class SpeechPlayer {
  constructor() {
    this.voices = [];
    this.supported = typeof window !== 'undefined' && ('speechSynthesis' in window || Boolean(getCapacitorTTSPlugin()));
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this._loadVoices();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = () => this._loadVoices();
      }
    }
  }

  _loadVoices() {
    try {
      this.voices = window.speechSynthesis.getVoices() || [];
    } catch {
      this.voices = [];
    }
  }

  stop() {
    const capTTS = getCapacitorTTSPlugin();
    if (capTTS) {
      capTTS.stop().catch(() => {});
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  speak(text, bcp47, { rate = 0.95, onStart, onEnd } = {}) {
    if (!text) {
      if (onEnd) onEnd();
      return;
    }

    const capTTS = getCapacitorTTSPlugin();
    if (capTTS) {
      this.stop();
      if (onStart) onStart();
      capTTS
        .speak({
          text,
          lang: bcp47 || 'en-US',
          rate: Number(rate) || 0.95,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient'
        })
        .catch(() => {})
        .finally(() => {
          if (onEnd) onEnd();
        });
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    this.stop();

    if (this.voices.length === 0) {
      this._loadVoices();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    // Select best matching voice (exact BCP-47 first, then base language)
    const lowerTarget = bcp47.toLowerCase();
    const baseLang = lowerTarget.split('-')[0];
    const exactVoice =
      this.voices.find((v) => v.lang.toLowerCase() === lowerTarget && v.localService) ||
      this.voices.find((v) => v.lang.toLowerCase() === lowerTarget) ||
      this.voices.find((v) => v.lang.toLowerCase().startsWith(baseLang + '-')) ||
      this.voices.find((v) => v.lang.toLowerCase() === baseLang);

    if (exactVoice) {
      utterance.voice = exactVoice;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };
    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      if (onEnd) onEnd();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      if (onEnd) onEnd();
    }
  }
}
