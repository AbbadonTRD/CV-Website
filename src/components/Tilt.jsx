import React, { useRef, useCallback, useEffect } from "react";

const Tilt = ({ children, className = "", options = {} }) => {
  const ref = useRef(null);
  const touching = useRef(false);
  const { max = 25, scale = 1, speed = 400 } = options;

  const applyTilt = useCallback(
    (x, y, fast) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (x - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
      const rotateX = (max * (0.5 - py)).toFixed(2);
      const rotateY = (max * (px - 0.5)).toFixed(2);
      if (fast) el.style.transition = "transform 80ms ease-out";
      el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale},${scale},${scale})`;
    },
    [max, scale]
  );

  const reset = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = `transform ${speed}ms cubic-bezier(.03,.98,.52,.99)`;
    el.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)";
    touching.current = false;
  }, [speed]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onTouchStart = (e) => {
      touching.current = true;
      const t = e.touches[0];
      applyTilt(t.clientX, t.clientY, true);
    };
    const onTouchMove = (e) => {
      if (!touching.current) return;
      const t = e.touches[0];
      applyTilt(t.clientX, t.clientY, true);
    };
    const onTouchEnd = () => reset();

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [applyTilt, reset]);

  const onMouseMove = useCallback(
    (e) => {
      if (touching.current) return;
      const el = ref.current;
      if (el) el.style.transition = `transform ${speed}ms cubic-bezier(.03,.98,.52,.99)`;
      applyTilt(e.clientX, e.clientY, false);
    },
    [applyTilt, speed]
  );

  const onMouseLeave = useCallback(() => {
    if (!touching.current) reset();
  }, [reset]);

  return (
    <div
      ref={ref}
      className={className}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{
        transition: `transform ${speed}ms cubic-bezier(.03,.98,.52,.99)`,
        willChange: "transform",
        touchAction: "pan-y",
      }}
    >
      {children}
    </div>
  );
};

export default Tilt;
