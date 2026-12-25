
import { designs } from "@/lib/experience";
export function DesignArt({ id, color = "#713449" }: { id: string; color?: string }) {
  const d = designs.find(x => x.id === id) ?? designs[0];
  return <svg viewBox="0 0 240 210" role="img" aria-label={d.name}>
    <path d="M70 20 L99 12 Q120 36 141 12 L170 20 226 65 199 104 170 85 177 193 Q120 204 63 193 L70 85 41 104 14 65Z" fill={color} stroke="#30251f55" strokeWidth="2" />
    <g transform="translate(120 105)" fill="none" stroke={d.ink} strokeWidth="3" strokeLinecap="round">
      {d.shape === 0 && <><circle r="15" />{Array.from({length:12},(_,i)=><path key={i} d="M0 -21 V-29" transform={"rotate("+i*30+")"} />)}</>}
      {d.shape === 1 && Array.from({length:5},(_,i)=><path key={i} d={"M-29 "+(i*10-20)+" Q-15 "+(i*10-29)+" 0 "+(i*10-20)+" T29 "+(i*10-20)} />)}
      {d.shape === 2 && Array.from({length:6},(_,i)=><path key={i} d={"M"+(-27+i*9)+" -26 l-10 52"} />)}
      {d.shape === 3 && <><circle r="22"/><ellipse rx="34" ry="10" transform="rotate(-30)" /><circle r="5" fill={d.ink}/></>}
      {d.shape === 4 && Array.from({length:4},(_,i)=><ellipse key={i} rx="8" ry="20" cy="-12" transform={"rotate("+i*90+")"} />)}
      {d.shape === 5 && Array.from({length:5},(_,i)=><path key={i} d={"M"+(-24+i*12)+" -24 v48 M-24 "+(-24+i*12)+" h48"} />)}
    </g>
  </svg>;
}
