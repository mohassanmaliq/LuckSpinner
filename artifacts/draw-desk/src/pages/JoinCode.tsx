import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetDrawByCode, 
  useCreateEntry,
  useGetMyEntry,
  getGetDrawByCodeQueryKey,
  getGetMyEntryQueryKey
} from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Ticket, Users, Trophy, AlertCircle, ArrowLeft, PartyPopper } from "lucide-react";
import { cnTicketCutout, cnTicketEdge, formatTimeRemaining } from "@/lib/utils";

export default function JoinCode() {
  const { code } = useParams<{ code: string }>();
  const [, setLocation] = useLocation();
  const { user } = useUser();
  const queryClient = useQueryClient();

  const [isEntering, setIsEntering] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const { data: draw, isLoading: isDrawLoading, error: drawError } = useGetDrawByCode(code || "", {
    query: { 
      enabled: !!code, 
      queryKey: getGetDrawByCodeQueryKey(code || ""),
      retry: false
    }
  });

  const { data: myEntryRes, isLoading: isEntryLoading, refetch: refetchEntry } = useGetMyEntry(draw?.id || 0, {
    query: {
      enabled: !!draw?.id,
      queryKey: getGetMyEntryQueryKey(draw?.id || 0)
    }
  });

  const createEntry = useCreateEntry();

  const handleEnter = () => {
    if (!draw) return;
    setIsEntering(true);
    setErrorMsg(null);
    
    createEntry.mutate(
      { id: draw.id },
      {
        onSuccess: () => {
          setIsEntering(false);
          refetchEntry();
          // Update the draw count locally to show instant feedback
          queryClient.setQueryData(getGetDrawByCodeQueryKey(code!), (old: any) => {
            if (!old) return old;
            return { ...old, entryCount: old.entryCount + 1 };
          });
        },
        onError: (err: any) => {
          setIsEntering(false);
          setErrorMsg(err?.error || "Failed to enter draw");
        }
      }
    );
  };

  if (isDrawLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="w-full max-w-lg space-y-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </div>
    );
  }

  if (drawError || !draw) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className={`p-10 border border-border bg-white space-y-6 w-full max-w-md ${cnTicketCutout()}`}>
          <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
          <div>
            <h2 className="text-2xl font-bold font-display">Draw Not Found</h2>
            <p className="text-muted-foreground mt-2">The code "{code}" does not match any existing draw.</p>
          </div>
          <Button onClick={() => setLocation("/join")} variant="outline" className="w-full">
            <ArrowLeft className="w-4 h-4 mr-2" /> Try Another Code
          </Button>
        </div>
      </div>
    );
  }

  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!draw?.deadlineAt || draw.status !== 'open') {
      setTimeLeft(null);
      return;
    }

    const target = new Date(draw.deadlineAt).getTime();
    
    const tick = () => {
      const now = new Date().getTime();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft(0);
        // Refresh draw state when deadline hits
        if (draw.status === 'open') {
           queryClient.invalidateQueries({ queryKey: getGetDrawByCodeQueryKey(code!) });
        }
      } else {
        setTimeLeft(diff);
      }
    };
    
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [draw?.deadlineAt, draw?.status, code, queryClient]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const hasEntered = !!myEntryRes?.entry;
  const isWinner = draw.status === 'completed' && draw.winnerId === myEntryRes?.entry?.id;
  const isSomeoneElseWinner = draw.status === 'completed' && !isWinner;

  return (
    <div className="flex flex-col items-center py-12 px-4 animate-in fade-in duration-500">
      
      {draw.status === 'completed' && isWinner && (
        <div 
          className="w-full max-w-lg mb-8 animate-in slide-in-from-bottom-8 duration-700"
        >
          <div 
            className="text-white p-6 rounded-lg text-center shadow-lg relative overflow-hidden"
            style={{ backgroundColor: draw.accentColor || 'hsl(var(--primary))' }}
          >
            <div className="absolute top-0 right-0 -mr-4 -mt-4 opacity-20">
              <Trophy className="w-32 h-32" />
            </div>
            <PartyPopper className="w-12 h-12 mx-auto mb-4 text-white" />
            <h2 className="text-3xl font-display font-bold mb-2 relative z-10">You Won!</h2>
            <p className="text-white/90 font-medium relative z-10">Congratulations, you are the winner of {draw.prizeName}!</p>
          </div>
        </div>
      )}

      {draw.status === 'completed' && isSomeoneElseWinner && (
        <div className="w-full max-w-lg mb-8 bg-muted border border-border p-6 rounded-lg text-center">
          <h2 className="text-xl font-bold font-display mb-2">Draw Completed</h2>
          <p className="text-muted-foreground mb-4">The winner has been drawn.</p>
          {draw.winnerName && (
            <div className="inline-block px-4 py-2 bg-background border border-border rounded-md">
              <span className="text-xs uppercase tracking-widest text-muted-foreground block mb-1">Winner</span>
              <span className="font-bold text-foreground">{draw.winnerName}</span>
            </div>
          )}
        </div>
      )}

      <div className={`w-full max-w-lg bg-white border border-border relative ${cnTicketCutout()}`}>
        
        {/* Header */}
        <div className="p-8 border-b-2 border-dashed border-border/50 text-center space-y-4">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Host: {draw.hostName}</p>
          {draw.logoUrl && (
            <img src={draw.logoUrl} alt="Draw Logo" className="mx-auto h-16 w-16 object-contain rounded-md" />
          )}
          <h1 className="text-3xl font-bold font-display">{draw.title}</h1>
        </div>
        
        {/* Details */}
        <div className="p-8 space-y-8 bg-background/50">
          <div className="text-center">
            <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Grand Prize</p>
            <p className="text-2xl font-bold" style={{ color: draw.accentColor || 'hsl(var(--primary))' }}>{draw.prizeName}</p>
          </div>

          {draw.description && (
            <p className="text-center text-muted-foreground text-sm">{draw.description}</p>
          )}

          <div className="grid grid-cols-2 gap-4 text-center border-t border-border pt-6">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Status</p>
              <p className={`font-medium ${draw.status === 'open' ? 'text-success' : 'text-destructive'}`}>
                {draw.status.charAt(0).toUpperCase() + draw.status.slice(1)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Entries</p>
              <p className="font-bold font-mono text-lg">{draw.entryCount}</p>
            </div>
            
            {draw.deadlineAt && draw.status === 'open' && (
              <div className="col-span-2 pt-4 border-t border-border mt-2">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Time Remaining</p>
                <p className="font-bold font-mono text-xl" style={{ color: draw.accentColor || 'hsl(var(--primary))' }}>
                  {timeLeft !== null && timeLeft > 0 ? formatTime(timeLeft) : 'Draw Closed'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Action Area */}
        <div className="p-8 border-t border-border bg-muted/20 text-center">
          {draw.status === 'closed' ? (
            <Button disabled variant="outline" className="w-full h-14 text-lg">
              Draw Closed
            </Button>
          ) : draw.status === 'completed' ? (
             <Button variant="outline" className="w-full h-14 text-lg" onClick={() => setLocation("/dashboard")}>
               Back to Dashboard
             </Button>
          ) : timeLeft !== null && timeLeft <= 0 ? (
             <Button disabled variant="outline" className="w-full h-14 text-lg">
               Draw Deadline Reached
             </Button>
          ) : hasEntered ? (
            <div className="space-y-4">
              <div className="bg-success/10 border border-success/30 text-success p-4 rounded text-sm font-medium flex items-center justify-center gap-2">
                <Ticket className="w-5 h-5" />
                You are entered in this draw
              </div>
              {myEntryRes?.entry && (
                <p className="text-xs text-muted-foreground">Your entry ticket: <span className="font-mono font-bold text-foreground">#{myEntryRes.entry.entryNumber}</span></p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <Button 
                onClick={handleEnter} 
                disabled={isEntering || isEntryLoading} 
                className={`w-full h-14 text-lg font-bold shadow-md ${cnTicketEdge()}`}
                style={{ 
                  backgroundColor: draw.accentColor || 'hsl(var(--primary))',
                  color: '#FAF9F6'
                }}
              >
                {isEntering ? "Entering..." : "Enter Draw"}
              </Button>
              {errorMsg && <p className="text-destructive text-sm font-medium">{errorMsg}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}