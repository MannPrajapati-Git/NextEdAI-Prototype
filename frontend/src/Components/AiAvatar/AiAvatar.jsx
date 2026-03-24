import React, { useEffect, useRef } from 'react';
import './AiAvatar.css';

const AiAvatar = () => {
  const particlesRef = useRef(null);

  useEffect(() => {
    const container = particlesRef.current;
    if (!container) return;

    // Clear existing particles if any (though React usually handles DOM cleanly, this is safe)
    container.innerHTML = '';

    const DOT_COUNT = 250; 

    for (let i = 0; i < DOT_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'particle';

      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const size = 2 + Math.random() * 3;
      const duration = 0.7 + Math.random() * 1.8;
      const delay = Math.random() * 4;

      dot.style.left = `${x}%`;
      dot.style.top  = `${y}%`;
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.setProperty('--duration', `${duration}s`);
      dot.style.setProperty('--delay', `${delay}s`);

      container.appendChild(dot);
    }
  }, []);

  return (
    <div className="ai-avatar-wrapper">
      <div className="noise"></div>
      <div className="particles" ref={particlesRef}></div>

      <div className="stage">
        <div className="core-orb">
          <div className="shine"></div>
        </div>
        <div className="face">
          <div className="eye"></div>
          <div className="eye"></div>
        </div>
      </div>
    </div>
  );
};

export default AiAvatar;
