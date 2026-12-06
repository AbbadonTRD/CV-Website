import React, { useRef, useCallback } from "react";

const Tilt = ({ children, className = "", options = {} }) => {
  const ref = useRef(null);
  const { max = 25, scale = 1, speed = 400 } = options;

  const updateTransform = useCallback(
    (x, y) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (x - rect.left) / rect.width;
      const py = (y - rect.top) / rect.height;
      const rotateX = (max * (0.5 - py)).toFixed(2);
      const rotateY = (max * (px - 0.5)).toFixed(2);
      el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale},${scale},${scale})`;
    },
    [max, scale]
  );

  const reset = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)`;
  }, []);

  const onPointerMove = useCallback(
    (e) => updateTransform(e.clientX, e.clientY),
    [updateTransform]
  );

  return (
    <div
      ref={ref}
      className={className}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      style={{ transition: `transform ${speed}ms cubic-bezier(.03,.98,.52,.99)`, willChange: "transform" }}
    >
      {children}
    </div>
  );
};

export default Tilt;
