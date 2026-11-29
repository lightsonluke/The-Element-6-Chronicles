import React, { useEffect, useRef } from 'react';

/** Pause overlay for sports modes; avoids fighter-specific control instructions. */
export default function SportsPauseMenu({ onResume, onQuit, online = false, title = 'MATCH PAUSED' }) {
  const resumeRef = useRef(null);
  useEffect(() => { requestAnimationFrame(() => resumeRef.current?.focus()); }, []);
  return (
    <div className="el6-pause-overlay-layer fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-2xl text-center">
        <h2 className="font-heading text-3xl tracking-widest text-foreground">{title}</h2>
        {online && <p className="mt-2 text-xs text-accent">ONLINE MATCH CONTINUES — YOUR LOCAL INPUT IS PAUSED</p>}
        <p className="mt-3 text-sm text-muted-foreground">Press Esc or P to resume.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button ref={resumeRef} type="button" onClick={onResume} className="rounded-lg bg-primary px-7 py-3 font-heading text-sm text-primary-foreground hover:opacity-90">RESUME</button>
          <button type="button" onClick={() => window.dispatchEvent(new Event('el6-save-clip'))} className="rounded-lg border border-accent/60 bg-accent/10 px-5 py-3 font-heading text-sm text-accent hover:bg-accent/20">SAVE CLIP</button>
          <button type="button" onClick={onQuit} className="rounded-lg bg-secondary px-7 py-3 font-heading text-sm text-secondary-foreground hover:opacity-80">QUIT</button>
        </div>
      </div>
    </div>
  );
}
