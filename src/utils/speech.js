/**
 * Speech synthesis helper for Chinese (zh-CN) pronunciation.
 * Safely no-ops in environments where window.speechSynthesis is unavailable.
 */

function getSpeechSynthesis() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  return window.speechSynthesis;
}

export function stopSpeaking() {
  const synth = getSpeechSynthesis();
  if (!synth) return;
  try {
    synth.cancel();
  } catch {
    // Ignore errors from browsers with restricted speechSynthesis state
  }
}

export function speakChinese(text, options = {}) {
  const synth = getSpeechSynthesis();
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    return;
  }

  const cleanText = typeof text === 'string' ? text.trim() : '';
  if (!cleanText) {
    return;
  }

  try {
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'zh-CN';
    utterance.rate = options.rate ?? 0.9;
    if (typeof options.pitch === 'number') {
      utterance.pitch = options.pitch;
    }
    if (typeof options.volume === 'number') {
      utterance.volume = options.volume;
    }

    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const zhVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'zh-cn') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    if (typeof options.onStart === 'function') {
      utterance.onstart = options.onStart;
    }
    if (typeof options.onEnd === 'function') {
      utterance.onend = options.onEnd;
    }
    if (typeof options.onError === 'function') {
      utterance.onerror = options.onError;
    }

    synth.speak(utterance);
  } catch {
    // Ignore synthesis failures gracefully
  }
}
