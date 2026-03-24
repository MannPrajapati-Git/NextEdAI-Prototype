import React, { useEffect, useRef, useState } from 'react';
import './AiTutor.css';

const AiTutor = () => {
  const particlesRef = useRef(null);
  // State Machine: 'idle' | 'active'
  const [sessionStatus, setSessionStatus] = useState('idle');
  const [transcription, setTranscription] = useState("");
  const [conversation, setConversation] = useState([
    { role: 'ai', text: "Hello! I am NextEd AI. Tap the button to start our conversation." }
  ]);
  const chatEndRef = useRef(null);

  // Refs for logic
  const recognitionRef = useRef(null);
  const silenceTimer = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const isAiSpeakingRef = useRef(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  // --- PARTICLES & VOICE LOADING (Keep existing) ---
  useEffect(() => {
    const container = particlesRef.current;
    if (container) {
        container.innerHTML = '';
        const DOT_COUNT = 200; 
        for (let i = 0; i < DOT_COUNT; i++) {
            const dot = document.createElement('div');
            dot.className = 'particle';
            // Random positioning
            dot.style.left = `${Math.random() * 100}%`;
            dot.style.top  = `${Math.random() * 100}%`;
            const size = 2 + Math.random() * 3;
            dot.style.width = dot.style.height = `${size}px`;
            const duration = 0.7 + Math.random() * 1.8;
            dot.style.setProperty('--duration', `${duration}s`);
            dot.style.setProperty('--delay', `${Math.random() * 4}s`);
            container.appendChild(dot);
        }
    }
    
    // Cleanup for recognition and synthesis
    return () => {
        if(silenceTimer.current) clearTimeout(silenceTimer.current);
        if(recognitionRef.current) recognitionRef.current.abort();
        synthRef.current.cancel();
    };
  }, []);

  // --- VOICE LOADING ---
  useEffect(() => {
      const loadVoices = () => {
          const voices = window.speechSynthesis.getVoices();
          setAvailableVoices(voices);
          const preferred = voices.find(v => v.name.includes('Google US English') || v.name.includes('Microsoft Zira') || v.name.includes('Natural')) || voices[0];
          setSelectedVoice(preferred);
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
      
      return () => {
        window.speechSynthesis.onvoiceschanged = null; // Clean up event listener
      };
  }, []);

  // --- CORE SPEECH LOGIC ---
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window)) return;

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = true; 
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        // console.log("Mic Active");
    };

    recognition.onresult = (event) => {
        // 1. Barge-In: If AI is speaking, stop it immediately
        if (isAiSpeakingRef.current) {
            synthRef.current.cancel();
            isAiSpeakingRef.current = false;
        }

        // 2. Clear Silence Timer (Debounce)
        if (silenceTimer.current) clearTimeout(silenceTimer.current);

        let finalTranscript = "";
        let interimTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }

        setTranscription(finalTranscript || interimTranscript);

        // 3. Set Silence Timer only if we have input
        if (finalTranscript || interimTranscript) {
             const txt = finalTranscript || interimTranscript;
             if (txt.trim().length > 0) {
                 silenceTimer.current = setTimeout(() => {
                     // 1.5 seconds silence -> Send Message (Reduced from 3s)
                     handleUserMessage(txt);
                 }, 1500);
             }
        }
    };

    recognition.onerror = (event) => {
        // console.warn("Speech Error:", event.error);
        // if (event.error === 'not-allowed') {
        //     setSessionStatus('idle');
        //     alert("Microphone access denied.");
        // }
        // Ignore 'no-speech' or 'aborted' - we will auto-restart in onend
    };

    recognition.onend = () => {
        // CRITICAL FIX: Always restart if session is active
        // use a ref or check state? State inside closure might be stale.
        // But 'sessionStatus' in dependency array restarts effect? No.
        // We need to check if we SHOULD be running.
        // We'll use the 'endSession' function to set a flag or just rely on state setter?
        // Actually, accessing state in event listener:
        
        // Hack: Check if we are physically viewing the component or if logic says so.
        // Better: Use a ref for 'active' status to avoid stale closures.
    };

    recognitionRef.current = recognition;
  }, []);
  
  // Use a Ref to track active status for the event listeners to read correctly
  const activeRef = useRef(false);

  // Sync state with ref
  useEffect(() => {
      activeRef.current = sessionStatus === 'active';
      
      if (sessionStatus === 'active') {
          startMic();
      } else {
          stopMic();
      }
  }, [sessionStatus]);

  const startMic = () => {
      if (recognitionRef.current) {
          try {
              recognitionRef.current.start();
          } catch(e) { /* ignore already started */ }
          
          // Re-attach onend here to capture fresh closure or just use ref
          recognitionRef.current.onend = () => {
              if (activeRef.current) {
                  // Restart immediately
                  // console.log("Restarting Mic...");
                  try { recognitionRef.current.start(); } catch(e) {}
              }
          };
      }
  };

  const stopMic = () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      synthRef.current.cancel();
      isAiSpeakingRef.current = false;
  };

  const utteranceRef = useRef(null); // Keep reference to prevent GC

  const toggleSession = () => {
      const newStatus = sessionStatus === 'idle' ? 'active' : 'idle';
      setSessionStatus(newStatus);
      
      // AUTO-PLAY WARMUP: Unlock audio engine on first click
      if (newStatus === 'active') {
          const synth = window.speechSynthesis;
          // Create a silent utterance to 'wake up' the engine
          const warmup = new SpeechSynthesisUtterance(""); 
          warmup.volume = 0; 
          synth.speak(warmup);
      }
  };

  const handleUserMessage = (text) => {
      if (!text.trim()) return;
      
      setTranscription(""); 
      setConversation(prev => [...prev, { role: 'user', text: text }]);
      setSessionStatus('processing'); 
      
      const responseText = `I heard you say "${text}". Let's dive deeper into that topic.`;
      
      setTimeout(() => {
           speakResponse(responseText);
           streamTextResponse(responseText);
      }, 600); 
  };

  const speakResponse = (text) => {
      const synth = window.speechSynthesis;
      let voiceToUse = selectedVoice;
      
      if (!voiceToUse) {
          const voices = synth.getVoices();
          if (voices.length > 0) {
             voiceToUse = voices.find(v => v.name.includes('Google US English') || v.name.includes('Microsoft Zira') || v.name.includes('Natural')) || voices[0];
             setAvailableVoices(voices);
             setSelectedVoice(voiceToUse);
          }
      }

      // Cancel any ongoing speech
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      if (voiceToUse) utterance.voice = voiceToUse;
      
      utterance.rate = 1.1; 
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      // STORE REF TO PREVENT GC
      utteranceRef.current = utterance;
      
      setSessionStatus('speaking');
      isAiSpeakingRef.current = true;
      
      utterance.onend = () => {
          isAiSpeakingRef.current = false;
          setSessionStatus('active'); 
      };
      
      utterance.onerror = (e) => {
          console.error("Audio Error:", e);
          isAiSpeakingRef.current = false;
          setSessionStatus('active'); 
      };
      
      // Small Delay before speaking to allow cancel to process
      setTimeout(() => {
          synth.speak(utterance);
      }, 50);
  };

  const streamTextResponse = (responseText) => {
      setConversation(prev => [...prev, { role: 'ai', text: "" }]);
      let i = 0;
      const interval = setInterval(() => {
          // Barge-in check: If user started talking again, 'isAiSpeakingRef' becomes false 
          // (via logic in onResult). Wait, onResult specifically sets it false.
          // BUT: If the Audio fails to start, isAiSpeakingRef might be false.
          // We shouldn't kill text just because audio stopped/failed.
          // We should kill text if *User Interrupted*.
          // How to know user interrupted? 
          // We can check if `recognition` got a result recently? 
          // Simplest proxy: `isAiSpeakingRef` is roughly our "AI turn" flag.
          // But valid text streaming should happen even if audio is broken.
          // Let's rely on a separate ref for "Streaming Active" or just let it finish.
          // If we want barge-in to stop TEXT too:
          
          if (!activeRef.current) { 
              clearInterval(interval); 
              return; 
          }

          if (i < responseText.length) {
              setConversation(prev => {
                  const newConv = [...prev];
                  // Ensure we are updating the LAST message and it is AI
                  const lastMsg = newConv[newConv.length - 1];
                  if (lastMsg.role === 'ai') {
                      lastMsg.text = responseText.substring(0, i + 1);
                  }
                  return newConv;
              });
              i++;
          } else {
              clearInterval(interval);
          }
      }, 30);
  };

  // Scroll to bottom (Scoped to container)
  const feedRef = useRef(null);
  
  useEffect(() => {
    if (feedRef.current) {
        feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [conversation, transcription]);

  return (
    <div className="ai-tutor-container">
      <div className="noise"></div>

      {/* LEFT: Chat Interface */}
      <div className="chat-interface">
        <div className="chat-box">
          <div className="conversation-feed" ref={feedRef}>
            {conversation.map((msg, idx) => (
              <div key={idx} className={`message ${msg.role}`}>
                <span className="message-label">{msg.role === 'user' ? 'You' : 'NextEd AI'}</span>
                {msg.text}
              </div>
            ))}
            {sessionStatus === 'processing' && (
                <div className="message ai">
                   <span className="message-label">NextEd AI</span>
                   <span className="typing-dots">Thinking...</span>
                </div>
            )}
          </div>

          <div className="live-status">
            {/* Main Toggle Button */}
            <div 
                className={`mic-icon ${sessionStatus !== 'idle' ? 'active' : ''}`} 
                onClick={toggleSession}
                title={sessionStatus !== 'idle' ? "End Session" : "Start Session"}
                style={{ background: sessionStatus !== 'idle' ? '#ef4444' : 'var(--primary)' }}
            >
                {sessionStatus !== 'idle' ? (
                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/></svg>
                ) : (
                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
                )}
            </div>
            
            <div className="transcription-preview">
                {sessionStatus === 'idle' ? "Tap to Start Session" : 
                 sessionStatus === 'processing' ? "Thinking..." :
                 sessionStatus === 'speaking' ? "Speaking..." :
                 (transcription || "Listening...")}
            </div>
            
             {sessionStatus !== 'idle' && (
                <button 
                    onClick={() => setSessionStatus('idle')}
                    className="end-session-text-btn"
                    style={{
                        marginLeft: 'auto',
                        padding: '8px 16px',
                        background: '#334155',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                    }}
                >
                    End Session
                </button>
             )}
          </div>
        </div>
      </div>

      <div className="avatar-section">
        <div className="particles" ref={particlesRef} id="particles"></div>
        <div className="stage">
           <div className="core-orb"><div className="shine"></div></div>
           <div className="face"><div className="eye"></div><div className="eye"></div></div>
        </div>
      </div>
    </div>
  );
};

export default AiTutor;
