import React from 'react';
import GameIcon from "./GameIcon.jsx";

export default function AboutTheGame({ onBack }) {
  return (
    <div className="w-full max-w-3xl flex flex-col gap-4">
      <div className="flex justify-between items-center gap-3">
        <h2 className="text-2xl font-heading text-accent tracking-wider">ABOUT THE GAME</h2>
        <button onClick={onBack} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-heading text-sm hover:opacity-80">
          <GameIcon icon="arrow-left" size={14} /> BACK
        </button>
      </div>
      <div className="bg-card border border-border rounded-xl p-6 space-y-5">
        <header className="text-center">
          <h3 className="font-heading text-4xl text-white tracking-wider" style={{ textShadow: '0 0 20px rgba(119,68,255,0.45)' }}>THE CHRONICLES</h3>
          <p className="font-heading text-sm tracking-[0.25em] mt-2 text-accent">BY ELEMENT SIX</p>
        </header>
        <p className="text-sm text-muted-foreground font-body leading-relaxed">
          The Chronicles is a platform-fighting game set in the Element Six universe. Choose a fighter,
          learn their moves and abilities, and battle across stages with platform-based movement and knockouts.
          Build custom stages, practice combos, and explore a range of competitive, casual, and sports activities.
        </p>
        <section className="space-y-2">
          <h4 className="font-heading text-sm text-accent">WHAT YOU CAN PLAY</h4>
          <ul className="text-xs text-muted-foreground font-body space-y-1">
            <li>• Platform fights with selectable fighters, stages, and match rules</li>
            <li>• Custom battles, tournaments, and Battle Royale-style matches</li>
            <li>• Sports activities including soccer, volleyball, dodgeball, and Banger</li>
            <li>• Combo practice and character training</li>
            <li>• Story/world exploration and progression</li>
            <li>• Stage creation, custom characters, and cosmetic customization</li>
            <li>• Online play, LAN features, and community activities where available</li>
          </ul>
        </section>
        <section className="space-y-2">
          <h4 className="font-heading text-sm text-accent">DEVELOPMENT</h4>
          <p className="text-xs text-muted-foreground font-body leading-relaxed">
            The Chronicles is developed by Element Six. Game modes and online features may vary in
            availability as development and maintenance continue.
          </p>
          <p className="text-xs text-muted-foreground font-body">© Element Six</p>
        </section>
        <div className="flex flex-wrap gap-3 rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs font-body">
          <p><span className="font-heading text-accent">YouTube:</span> <a className="text-primary underline hover:text-accent" href="https://www.youtube.com/@element6app" target="_blank" rel="noreferrer">youtube.com/@element6app</a></p>
          <p><span className="font-heading text-accent">Discord:</span> <a className="text-primary underline hover:text-accent" href="https://discord.gg/az5rbaCxB" target="_blank" rel="noreferrer">discord.gg/az5rbaCxB</a></p>
        </div>
      </div>
    </div>
  );
}
