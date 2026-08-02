import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { 
  useGetDraw, 
  useListEntries,
  getGetDrawQueryKey,
  getListEntriesQueryKey,
  Entry 
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Ticket, Trophy } from "lucide-react";
import { cnTicketCutout, cnTicketEdge } from "@/lib/utils";

// Confetti simulation using canvas
function runConfetti() {
  const canvas = document.createElement("canvas");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.position = "fixed";
  canvas.style.top = "0";
  canvas.style.left = "0";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const particles: any[] = [];
  const colors = ["#B8923F", "#8F6E2C", "#1F6F63", "#1B1F2A", "#FFFFFF"];

  for (let i = 0; i < 150; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2 + 100,
      r: Math.random() * 6 + 4,
      dx: Math.random() * 20 - 10,
      dy: Math.random() * -15 - 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.floor(Math.random() * 10) - 10,
      tiltAngleInc: (Math.random() * 0.07) + 0.05,
      tiltAngle: 0
    });
  }

  let angle = 0;
  let active = true;

  function render() {
    if (!active) return;
    requestAnimationFrame(render);
    ctx!.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.tiltAngle += p.tiltAngleInc;
      p.y += (Math.cos(angle + p.r) / 2) + p.r / 2;
      p.x += Math.sin(angle);
      p.x += p.dx;
      p.y += p.dy;
      p.dy += 0.2; // gravity

      ctx!.beginPath();
      ctx!.lineWidth = p.r;
      ctx!.strokeStyle = p.color;
      ctx!.moveTo(p.x + p.tilt + p.r, p.y);
      ctx!.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
      ctx!.stroke();
    }
  }
  
  render();
  setTimeout(() => {
    active = false;
    document.body.removeChild(canvas);
  }, 5000);
}

// Spinning Wheel Animation Component
function SpinningWheel({ entries, winner, onComplete }: { entries: Entry[], winner: Entry, onComplete: () => void }) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(true);
  
  useEffect(() => {
    // Determine winner index to land on
    const winnerIdx = entries.findIndex(e => e.id === winner.id) || 0;
    const segmentAngle = 360 / Math.max(entries.length, 1);
    
    // Target rotation: 5 full spins + land on the middle of the winner segment
    // We want the winner segment to be at the TOP (0 degrees).
    // The wheel draws starting from 0, going clockwise.
    const targetRotation = (360 * 5) + (360 - (winnerIdx * segmentAngle + segmentAngle / 2));
    
    setTimeout(() => {
      setRotation(targetRotation);
      setTimeout(() => {
        setIsSpinning(false);
        onComplete();
      }, 5000); // 5s spin duration matching CSS transition
    }, 100);
  }, []);

  return (
    <div className="relative w-80 h-80 mx-auto">
      {/* Pointer */}
      <div className="absolute top-[-15px] left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[15px] border-r-[15px] border-t-[25px] border-l-transparent border-r-transparent border-t-primary filter drop-shadow-md"></div>
      
      {/* Wheel */}
      <div 
        className="w-full h-full rounded-full border-4 border-border overflow-hidden relative shadow-lg"
        style={{ 
          transform: `rotate(${rotation}deg)`, 
          transition: isSpinning ? "transform 5s cubic-bezier(0.2, 0.8, 0.1, 1)" : "none" 
        }}
      >
        {entries.map((entry, i) => {
          const angle = (360 / entries.length);
          const rotation = i * angle;
          return (
            <div 
              key={entry.id} 
              className="absolute top-0 left-0 w-full h-full"
              style={{
                transform: `rotate(${rotation}deg)`,
                clipPath: entries.length > 2 ? `polygon(50% 50%, 50% 0, 100% 0, 100% 50%)` : 'none',
                // complex clip paths for dynamic segments would require canvas. Let's simplify with conic gradients.
              }}
            >
              {/* For simple DOM segments, absolute positioning works best with conic gradients on the parent, 
                  but names are hard to place. Let's use a simpler approach. */}
            </div>
          );
        })}
        {/* Simple Conic background fallback for wheel visual */}
        <div 
          className="absolute inset-0" 
          style={{
            background: `conic-gradient(from 0deg, ${entries.map((e, i) => {
              const start = (i * 360) / entries.length;
              const end = ((i + 1) * 360) / entries.length;
              const color = i % 2 === 0 ? 'hsl(0, 0%, 100%)' : 'hsl(45, 10%, 90%)';
              return `${color} ${start}deg ${end}deg`;
            }).join(', ')})`
          }}
        ></div>
        
        {/* Labels (approximate placement) */}
        {entries.map((entry, i) => {
          const angle = (i * 360) / entries.length + (360 / entries.length) / 2;
          return (
            <div
              key={entry.id}
              className="absolute top-0 left-1/2 w-[2px] h-1/2 origin-bottom font-medium text-xs whitespace-nowrap overflow-hidden"
              style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
            >
              <div className="pt-4 pl-1" style={{ transform: 'rotate(90deg)' }}>
                {entry.userName.substring(0, 12)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Slot Machine Animation Component
function SlotMachine({ entries, winner, onComplete }: { entries: Entry[], winner: Entry, onComplete: () => void }) {
  const [activeName, setActiveName] = useState(entries[0]?.userName || "");
  const [isDone, setIsDone] = useState(false);
  
  useEffect(() => {
    let speed = 50;
    let ticks = 0;
    const maxTicks = 40;
    
    const tick = () => {
      ticks++;
      setActiveName(entries[Math.floor(Math.random() * entries.length)].userName);
      
      if (ticks < maxTicks) {
        speed *= 1.1; // slow down
        setTimeout(tick, speed);
      } else {
        setActiveName(winner.userName);
        setIsDone(true);
        setTimeout(onComplete, 500);
      }
    };
    
    setTimeout(tick, speed);
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto bg-foreground text-background rounded-lg p-8 border-4 border-border shadow-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent"></div>
      <div className="bg-white text-foreground rounded border-[6px] border-primary p-6 text-center shadow-inner relative">
        <div className="h-16 flex items-center justify-center overflow-hidden">
          <div className={`text-3xl font-display font-bold whitespace-nowrap transition-transform duration-75 ${isDone ? 'scale-110 text-primary' : 'blur-[1px]'}`}>
            {activeName}
          </div>
        </div>
        {/* Gradient overlays to simulate curved slot */}
        <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-black/20 to-transparent pointer-events-none rounded-t"></div>
        <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-black/20 to-transparent pointer-events-none rounded-b"></div>
      </div>
    </div>
  );
}

// Card Shuffle Animation Component
function CardShuffle({ entries, winner, onComplete }: { entries: Entry[], winner: Entry, onComplete: () => void }) {
  const [phase, setPhase] = useState<'shuffling' | 'revealing'>('shuffling');
  
  useEffect(() => {
    setTimeout(() => {
      setPhase('revealing');
      setTimeout(onComplete, 1000);
    }, 3000);
  }, []);

  return (
    <div className="relative w-64 h-80 mx-auto perspective-1000">
      {phase === 'shuffling' ? (
        <div className="absolute inset-0 animate-pulse flex items-center justify-center">
           <div className={`w-full h-full bg-white border border-border shadow-xl rounded-lg flex items-center justify-center ${cnTicketEdge()}`}>
              <Ticket className="w-16 h-16 text-primary animate-spin" />
           </div>
        </div>
      ) : (
        <div className="absolute inset-0 transition-transform duration-1000 transform-style-3d scale-110">
           <div className={`w-full h-full bg-white border-2 border-primary shadow-2xl rounded-lg flex flex-col items-center justify-center p-6 ${cnTicketCutout()}`}>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-4">Winner</p>
              <h2 className="text-3xl font-bold font-display text-center leading-tight text-primary">
                {winner.userName}
              </h2>
           </div>
        </div>
      )}
    </div>
  );
}

// Instant Reveal
function InstantReveal({ winner, onComplete }: { winner: Entry, onComplete: () => void }) {
  const [count, setCount] = useState(3);
  
  useEffect(() => {
    const i = setInterval(() => {
      setCount(c => {
        if (c <= 1) {
          clearInterval(i);
          setTimeout(onComplete, 100);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(i);
  }, []);

  if (count > 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-8xl font-bold font-display text-primary animate-ping">{count}</div>
      </div>
    );
  }

  return (
    <div className="text-center space-y-4 animate-in zoom-in duration-500 py-12">
      <h2 className="text-5xl font-bold font-display">{winner.userName}</h2>
      <p className="text-xl text-muted-foreground">{winner.userEmail}</p>
    </div>
  );
}

export default function DrawReveal() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();

  const { data: draw } = useGetDraw(id, { query: { enabled: !!id, queryKey: getGetDrawQueryKey(id) } });
  const { data: entries } = useListEntries(id, { query: { enabled: !!id, queryKey: getListEntriesQueryKey(id) } });

  const [stage, setStage] = useState<'animating' | 'done'>('animating');

  if (!draw || !entries) return null;

  // We assume runDraw has already completed on the previous page and set the winner.
  // The host sees the animation, then the winner.
  // If winner is missing, fallback to generic or redirect.
  const winner = entries.find(e => e.id === draw.winnerId) || entries[0];
  if (!winner && draw.status !== 'completed') {
    return (
      <div className="text-center py-20">
        <p>Waiting for draw to run...</p>
      </div>
    );
  }

  const handleAnimationComplete = () => {
    setStage('done');
    runConfetti();
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 bg-background overflow-hidden relative">
      
      <div className="text-center space-y-2 mb-12 relative z-10">
        <h1 className="text-2xl font-bold text-muted-foreground font-display">{draw.title}</h1>
        <p className="text-primary font-medium tracking-widest uppercase">Picking Winner</p>
      </div>

      <div className="w-full max-w-2xl relative z-10 min-h-[400px] flex flex-col items-center justify-center">
        {stage === 'animating' && draw.animationStyle === 'spinning-wheel' && (
          <SpinningWheel entries={entries} winner={winner} onComplete={handleAnimationComplete} />
        )}
        {stage === 'animating' && draw.animationStyle === 'slot-machine' && (
          <SlotMachine entries={entries} winner={winner} onComplete={handleAnimationComplete} />
        )}
        {stage === 'animating' && draw.animationStyle === 'card-shuffle' && (
          <CardShuffle entries={entries} winner={winner} onComplete={handleAnimationComplete} />
        )}
        {stage === 'animating' && draw.animationStyle === 'instant-reveal' && (
          <InstantReveal winner={winner} onComplete={handleAnimationComplete} />
        )}

        {stage === 'done' && (
          <div className={`w-full bg-white border border-border p-12 text-center shadow-2xl animate-in zoom-in duration-500 ${cnTicketCutout()}`}>
            <Trophy className="w-16 h-16 text-primary mx-auto mb-6" />
            <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-2">Grand Prize Winner</p>
            <h2 className="text-5xl font-bold font-display mb-4 text-foreground">{winner.userName}</h2>
            <div className="inline-block bg-muted px-4 py-2 rounded-md font-mono text-sm border border-border">
              {winner.userEmail} &bull; Ticket #{winner.entryNumber}
            </div>
            
            <div className="mt-12 pt-8 border-t border-border">
              <Button size="lg" className={cnTicketEdge()} onClick={() => setLocation(`/draws/${id}`)}>
                Return to Dashboard
              </Button>
            </div>
          </div>
        )}
      </div>
      
    </div>
  );
}