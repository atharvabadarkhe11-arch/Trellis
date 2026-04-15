import { useEffect, useRef } from "react";

function AppShell({ children, contentClassName = "" }) {
  const shellRef = useRef(null);

  useEffect(() => {
    const shell = shellRef.current;

    if (!shell || typeof window === "undefined") {
      return undefined;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    let frameId = 0;
    let nextX = 0;
    let nextY = 0;
    let nextSpotlightX = 50;
    let nextSpotlightY = 50;

    const applyParallax = () => {
      frameId = 0;
      shell.style.setProperty("--parallax-x", nextX.toFixed(4));
      shell.style.setProperty("--parallax-y", nextY.toFixed(4));
      shell.style.setProperty("--spotlight-x", `${nextSpotlightX.toFixed(2)}%`);
      shell.style.setProperty("--spotlight-y", `${nextSpotlightY.toFixed(2)}%`);
    };

    const queueParallax = () => {
      if (frameId) {
        return;
      }

      frameId = window.requestAnimationFrame(applyParallax);
    };

    const resetParallax = () => {
      nextX = 0;
      nextY = 0;
      nextSpotlightX = 50;
      nextSpotlightY = 50;
      queueParallax();
    };

    const parallaxAllowed = () => !reducedMotionQuery.matches && finePointerQuery.matches;

    const handlePointerMove = (event) => {
      if (!parallaxAllowed()) {
        resetParallax();
        return;
      }

      const bounds = shell.getBoundingClientRect();

      if (!bounds.width || !bounds.height) {
        return;
      }

      const horizontal = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const vertical = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;

      nextX = Math.max(-1, Math.min(1, horizontal));
      nextY = Math.max(-1, Math.min(1, vertical));
      nextSpotlightX = ((nextX + 1) * 50);
      nextSpotlightY = ((nextY + 1) * 50);
      queueParallax();
    };

    const handleEnvironmentChange = () => {
      if (!parallaxAllowed()) {
        resetParallax();
      }
    };

    shell.addEventListener("pointermove", handlePointerMove);
    shell.addEventListener("pointerleave", resetParallax);
    window.addEventListener("blur", resetParallax);
    reducedMotionQuery.addEventListener("change", handleEnvironmentChange);
    finePointerQuery.addEventListener("change", handleEnvironmentChange);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }

      shell.removeEventListener("pointermove", handlePointerMove);
      shell.removeEventListener("pointerleave", resetParallax);
      window.removeEventListener("blur", resetParallax);
      reducedMotionQuery.removeEventListener("change", handleEnvironmentChange);
      finePointerQuery.removeEventListener("change", handleEnvironmentChange);
      shell.style.setProperty("--parallax-x", "0");
      shell.style.setProperty("--parallax-y", "0");
      shell.style.setProperty("--spotlight-x", "50%");
      shell.style.setProperty("--spotlight-y", "50%");
    };
  }, []);

  return (
    <div ref={shellRef} className="page-shell">
      <div className="page-shell__backdrop" />
      <div className="page-shell__aurora" />
      <div className="page-shell__spotlight" />
      <div className="page-shell__mesh page-shell__mesh--one" />
      <div className="page-shell__mesh page-shell__mesh--two" />
      <div className="page-shell__spark page-shell__spark--one" />
      <div className="page-shell__spark page-shell__spark--two" />
      <div className="page-shell__glow page-shell__glow--left" />
      <div className="page-shell__glow page-shell__glow--right" />
      <main className={`page-shell__content ${contentClassName}`.trim()}>{children}</main>
    </div>
  );
}

export default AppShell;
