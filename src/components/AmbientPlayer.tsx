
"use client";
import { translate, type Locale } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
const tracks = [
  { name: "Lagune calme", notes: [220, 261.63, 329.63, 392], tempo: 1.05 },
  { name: "Aube à Abidjan", notes: [196, 246.94, 293.66, 349.23], tempo: .8 },
  { name: "Studio de nuit", notes: [174.61, 207.65, 261.63, 311.13], tempo: 1.3 }
];
export function AmbientPlayer({ locale }: { locale: Locale }) {
  const t=(s:string)=>translate(locale,s);
  const [track, setTrack] = useState(0), [playing, setPlaying] = useState(false), [volume, setVolume] = useState(35);
  const audio = useRef<AudioContext | null>(null), gain = useRef<GainNode | null>(null);
  useEffect(() => {
    if (!playing) return;
    const ctx = new AudioContext(); audio.current = ctx;
    const master = ctx.createGain(); gain.current = master; master.gain.value = volume / 100 * .23; master.connect(ctx.destination);
    const song = tracks[track]; let step = 0;
    function note() {
      const now = ctx.currentTime;
      const freq = song.notes[[0,2,1,3,2,1,2,0][step++ % 8]];
      const osc = ctx.createOscillator(), env = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = freq;
      env.gain.setValueAtTime(.001, now); env.gain.exponentialRampToValueAtTime(.45, now + .12);
      env.gain.exponentialRampToValueAtTime(.001, now + song.tempo * 1.7);
      osc.connect(env); env.connect(master); osc.start(now); osc.stop(now + song.tempo * 1.8);
      osc.onended = () => { osc.disconnect(); env.disconnect(); };
    }
    void ctx.resume(); note(); const timer = window.setInterval(note, song.tempo * 1000);
    return () => { clearInterval(timer); void ctx.close(); audio.current = null; gain.current = null; };
    // Volume is updated separately to keep the track playing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, track]);
  useEffect(() => { if (gain.current) gain.current.gain.value = volume / 100 * .23; }, [volume]);
  return <div className="ambient-player"><strong>{t("Ambiance sonore")}</strong>
    <select aria-label={t("Piste musicale")} value={track} onChange={e=>setTrack(Number(e.target.value))}>{tracks.map((t,i)=><option key={t.name} value={i}>{t.name}</option>)}</select>
    <button className="outline-button" onClick={()=>setPlaying(p=>!p)}>{t(playing ? "Pause" : "Écouter")}</button>
    <label>Volume <input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={e=>setVolume(Number(e.target.value))}/></label>
  </div>;
}
