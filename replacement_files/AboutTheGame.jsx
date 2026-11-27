import React from 'react';

import GameIcon from "./GameIcon.jsx";

export default function AboutTheGame({ onBack }) {
  return (
    <main className="w-full max-w-4xl mx-auto flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div><p className="text-xs tracking-[.25em] text-primary font-heading">ELEMENT SIX</p><h1 className="text-3xl font-heading tracking-widest text-accent">THE CHRONICLES</h1><p className="text-xs text-muted-foreground">A platform-fighting game built around an original cast and world.</p></div>
        <button onClick={onBack} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground font-heading text-sm"><GameIcon icon="info" size={14}/> BACK</button>
      </header>
      <section className="rounded-2xl border border-border bg-card p-5 md:p-7 space-y-5">
        <div className="border-l-2 border-primary pl-4"><h2 className="font-heading text-xl text-foreground">Fight. Build. Explore.</h2><p className="text-sm leading-relaxed text-muted-foreground mt-2">The Chronicles is an original platform fighter featuring a large roster of elemental heroes, villains, guardians, and legacy fighters. Battle across stages, master character abilities, and explore additional modes beyond standard fights.</p></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <article className="rounded-xl bg-secondary/40 p-4"><h3 className="font-heading text-primary mb-2">BATTLE</h3><p className="text-sm text-muted-foreground">Choose fighters and rulesets for quick battles, custom matches, tournaments, team play, ranked challenges, and other fight formats.</p></article>
          <article className="rounded-xl bg-secondary/40 p-4"><h3 className="font-heading text-primary mb-2">SPORTS</h3><p className="text-sm text-muted-foreground">Take part in sport-style games including soccer and volleyball, alongside other available sports activities.</p></article>
          <article className="rounded-xl bg-secondary/40 p-4"><h3 className="font-heading text-primary mb-2">CREATE & TRAIN</h3><p className="text-sm text-muted-foreground">Build custom stages, create characters, and practice combos and movement in dedicated training experiences.</p></article>
          <article className="rounded-xl bg-secondary/40 p-4"><h3 className="font-heading text-primary mb-2">WORLD & COMMUNITY</h3><p className="text-sm text-muted-foreground">Explore story content, customize your fighters, and use online, LAN, and community features where available.</p></article>
        </div>
        <div><h3 className="font-heading text-primary mb-2">DEVELOPER</h3><p className="text-sm text-foreground">Element Six</p><p className="text-xs text-muted-foreground mt-2">This page describes the game's identity and broad feature areas. Availability of online and community features depends on service connectivity and the current build.</p></div>
        <div className="border-t border-border pt-3 flex flex-wrap gap-3 text-xs"><a className="text-primary underline" href="https://www.youtube.com/@element6app" target="_blank" rel="noreferrer">Element Six on YouTube</a><a className="text-primary underline" href="https://discord.gg/az5rbaCxB" target="_blank" rel="noreferrer">Community Discord</a></div>
      </section>
    </main>
  );
}
