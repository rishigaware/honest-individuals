import React, { useEffect, useRef } from 'react';
import { MEDIA } from '../animations/tokens';
import { onThemeChange, tokenRgb } from '../theme/theme';

/**
 * Hero background: drifting particles joined by faint lines, pushed aside by the mouse.
 * Colors follow the theme (primary and secondary accents from src/theme/themes.css).
 * The animation loop only runs while the hero is on screen and the tab is visible (it stops
 * completely otherwise). With reduced motion it draws one still frame instead.
 */
export default function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    // The hero itself: its content sits above the canvas, so the canvas alone would only see
    // the mouse in the empty gaps between text and images.
    const host = canvas.parentElement || canvas;
    const reduceMotion = window.matchMedia(MEDIA.reduceMotion);
    let animationFrameId = 0;
    let isVisible = true;
    const readPalette = () => ({ a: tokenRgb('--primary').join(', '), b: tokenRgb('--secondary').join(', ') });
    let palette = readPalette();
    let width = (canvas.width = host.offsetWidth || window.innerWidth);
    let height = (canvas.height = host.offsetHeight || 600);

    const mouse = {
      x: null,
      y: null,
      radius: 120,
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    // Particle class
    const particleCount = Math.min(width < 768 ? 28 : 55, 60);
    const particles = [];

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.tone = Math.random() > 0.4 ? 'a' : 'b';
        this.alpha = this.tone === 'a' ? 0.45 : 0.4;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${palette[this.tone]}, ${this.alpha})`;
        ctx.fill();
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce from edges
        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;

        // Mouse interaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouse.radius) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const maxDistance = mouse.radius;
            const force = (maxDistance - distance) / maxDistance;
            const directionX = forceDirectionX * force * 2.5;
            const directionY = forceDirectionY * force * 2.5;

            this.x -= directionX;
            this.y -= directionY;
          }
        }
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    function connect() {
      const maxDistance = 115;
      for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const opacity = 1 - dist / maxDistance;
            ctx.strokeStyle = `rgba(${palette.a}, ${opacity * 0.18})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
    }

    /** One still frame (reduced motion, or after a resize while the loop is stopped). */
    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) particles[i].draw();
      connect();
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].draw();
        particles[i].update();
      }
      connect();
      animationFrameId = requestAnimationFrame(animate);
    };

    // Start the loop when it can be seen, stop it completely when it can't
    const sync = () => {
      const shouldRun = isVisible && !document.hidden && !reduceMotion.matches;
      if (shouldRun && !animationFrameId) {
        animationFrameId = requestAnimationFrame(animate);
      } else if (!shouldRun && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      if (reduceMotion.matches) drawFrame();
    };

    // Resizing clears the canvas; keep the particles spread over the new size
    const handleResize = () => {
      const newWidth = host.offsetWidth || window.innerWidth;
      const newHeight = host.offsetHeight || 600;
      if (newWidth === width && newHeight === height) return;
      particles.forEach((p) => {
        p.x *= newWidth / width;
        p.y *= newHeight / height;
      });
      width = canvas.width = newWidth;
      height = canvas.height = newHeight;
      if (!animationFrameId) drawFrame();
    };

    const observer = new IntersectionObserver((entries) => {
      isVisible = entries[entries.length - 1].isIntersecting;
      sync();
    });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);

    host.addEventListener('mousemove', handleMouseMove);
    host.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', sync);
    reduceMotion.addEventListener('change', sync);
    const stopThemeWatch = onThemeChange(() => {
      palette = readPalette();
      if (!animationFrameId) drawFrame();
    });
    sync();

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      resizeObserver.disconnect();
      host.removeEventListener('mousemove', handleMouseMove);
      host.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', sync);
      reduceMotion.removeEventListener('change', sync);
      stopThemeWatch();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'auto',
        zIndex: 0,
        opacity: 0.85,
      }}
    />
  );
}
