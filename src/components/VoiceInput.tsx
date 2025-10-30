import React, { useState, useEffect } from 'react';
import { smartParse } from '../utils/nlp';
import './VoiceInput.css';

interface VoiceInputProps {
  onResult: (text: string) => void;
  onParsed?: (parsed: any) => void;
}

const VoiceInput: React.FC<VoiceInputProps> = ({ onResult, onParsed }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    // 检查浏览器是否支持语音识别
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('您的浏览器不支持语音识别功能');
      return;
    }

    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.lang = 'zh-CN';
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = true;

    recognitionInstance.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        setTranscript(finalTranscript);
        onResult(finalTranscript);

        // 尝试解析自然语言
        const parsed = smartParse(finalTranscript);
        if (parsed && onParsed) {
          onParsed(parsed);
        }
      } else {
        setTranscript(interimTranscript);
      }
    };

    recognitionInstance.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setError(`语音识别错误: ${event.error}`);
      setIsListening(false);
    };

    recognitionInstance.onend = () => {
      setIsListening(false);
    };

    setRecognition(recognitionInstance);

    return () => {
      if (recognitionInstance) {
        recognitionInstance.stop();
      }
    };
  }, [onResult, onParsed]);

  const startListening = () => {
    if (!recognition) return;

    setTranscript('');
    setError(null);
    setIsListening(true);

    try {
      recognition.start();
    } catch (err) {
      console.error('Failed to start recognition:', err);
      setError('无法启动语音识别');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
    }
    setIsListening(false);
  };

  if (error && error.includes('不支持')) {
    return (
      <div className="voice-input-error">
        <p>{error}</p>
        <small>建议使用 Chrome、Edge 或 Safari 浏览器</small>
      </div>
    );
  }

  return (
    <div className="voice-input">
      <button
        className={`voice-button ${isListening ? 'listening' : ''}`}
        onClick={isListening ? stopListening : startListening}
        title={isListening ? '点击停止' : '点击开始语音输入'}
      >
        {isListening ? (
          <>
            <span className="voice-icon recording">🎤</span>
            <span className="voice-text">正在听...</span>
          </>
        ) : (
          <>
            <span className="voice-icon">🎤</span>
            <span className="voice-text">语音输入</span>
          </>
        )}
      </button>

      {transcript && (
        <div className="transcript">
          <p className="transcript-label">识别结果：</p>
          <p className="transcript-text">{transcript}</p>
        </div>
      )}

      {error && !error.includes('不支持') && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default VoiceInput;
