import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetDraw, 
  useListEntries, 
  useOpenDraw, 
  useCloseDraw, 
  useRunDraw, 
  useResetDraw, 
  useDeleteDraw,
  getGetDrawQueryKey,
  getListEntriesQueryKey,
  DrawStatus
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  Ticket, 
  Users, 
  Play, 
  RotateCcw, 
  Trash2, 
  Settings2,
  Copy,
  CheckCircle2,
  AlertCircle,
  ExternalLink
} from "lucide-react";
import { 
  cnTicketCutout, 
  formatDate, 
  formatTimeRemaining,
  cnTicketEdge
} from "@/lib/utils";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function DrawDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: draw, isLoading: isDrawLoading } = useGetDraw(id, { 
    query: { enabled: !!id, queryKey: getGetDrawQueryKey(id), refetchInterval: 5000 } 
  });
  
  const { data: entries, isLoading: isEntriesLoading } = useListEntries(id, {
    query: { enabled: !!id, queryKey: getListEntriesQueryKey(id), refetchInterval: 5000 }
  });

  const openDraw = useOpenDraw();
  const closeDraw = useCloseDraw();
  const runDraw = useRunDraw();
  const resetDraw = useResetDraw();
  const deleteDraw = useDeleteDraw();

  const [copied, setCopied] = useState(false);
  
  // Timer state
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
        // Auto-run if deadline reached and we're looking at it
        if (draw.status === 'open' && !runDraw.isPending) {
          handleRunDraw();
        }
      } else {
        setTimeLeft(diff);
      }
    };
    
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [draw?.deadlineAt, draw?.status]);

  const handleCopyCode = () => {
    if (!draw) return;
    navigator.clipboard.writeText(draw.joinCode);
    setCopied(true);
    toast({ title: "Copied!", description: "Join code copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleStatus = () => {
    if (!draw) return;
    const action = draw.status === 'open' ? closeDraw : openDraw;
    
    action.mutate(
      { id },
      {
        onSuccess: (updatedDraw) => {
          queryClient.setQueryData(getGetDrawQueryKey(id), updatedDraw);
          toast({
            title: draw.status === 'open' ? "Draw Closed" : "Draw Opened",
            description: `The draw is now ${draw.status === 'open' ? 'closed to' : 'open for'} new entries.`,
          });
        },
        onError: (err: any) => {
          toast({ title: "Error", description: err?.error || "Action failed", variant: "destructive" });
        }
      }
    );
  };

  const handleRunDraw = () => {
    if (!draw) return;
    runDraw.mutate(
      { id },
      {
        onSuccess: () => {
          setLocation(`/draws/${id}/reveal`);
        },
        onError: (err: any) => {
          toast({ title: "Error running draw", description: err?.error || "Failed to pick winner", variant: "destructive" });
        }
      }
    );
  };

  const handleResetDraw = () => {
    if (!draw) return;
    resetDraw.mutate(
      { id },
      {
        onSuccess: (updatedDraw) => {
          queryClient.setQueryData(getGetDrawQueryKey(id), updatedDraw);
          queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey(id) });
          toast({ title: "Draw Reset", description: "The draw is open again and all entries are cleared." });
        },
        onError: (err: any) => {
          toast({ title: "Error", description: err?.error || "Failed to reset", variant: "destructive" });
        }
      }
    );
  };

  const handleDelete = () => {
    deleteDraw.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Draw Deleted" });
          setLocation("/dashboard");
        },
        onError: (err: any) => {
          toast({ title: "Error", description: err?.error || "Failed to delete", variant: "destructive" });
        }
      }
    );
  };

  if (isDrawLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full" />
        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="md:col-span-2 h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!draw) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-xl font-bold text-destructive">Draw not found</h2>
        <Button className="mt-4" onClick={() => setLocation("/dashboard")}>Back to Dashboard</Button>
      </div>
    );
  }

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500 max-w-5xl mx-auto">
      
      {/* Hero Card */}
      <div className={`p-8 bg-white border border-border ${cnTicketCutout()}`}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <StatusBadge status={draw.status} />
              {draw.deadlineAt && draw.status === 'open' && (
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <ClockIcon className="h-4 w-4" /> 
                  {timeLeft !== null && timeLeft > 0 ? formatTime(timeLeft) : 'Deadline reached'}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-display">{draw.title}</h1>
            <p className="text-lg text-primary font-medium">Prize: {draw.prizeName}</p>
          </div>
          
          <div className="flex flex-col items-center bg-background rounded-md p-4 border border-border min-w-[200px]">
            <span className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Join Code</span>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-mono font-bold tracking-widest">{draw.joinCode}</span>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={handleCopyCode}>
                {copied ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <Link href={`/join/${draw.joinCode}`} target="_blank" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">
              Preview Entrant View <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {draw.status === 'completed' && draw.winnerName && (
          <div className="mt-8 p-6 bg-primary/10 border border-primary/20 rounded-lg flex items-center gap-4">
            <div className="bg-primary text-primary-foreground p-3 rounded-full">
              <TrophyIcon className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-primary">Winner</p>
              <p className="text-2xl font-bold font-display text-foreground">{draw.winnerName}</p>
              <p className="text-muted-foreground">{draw.winnerEmail}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Main Content (Entries) */}
        <div className="md:col-span-2 space-y-6">
          <div className={`bg-white border border-border p-6 ${cnTicketCutout()}`}>
            <div className="flex justify-between items-end border-b-2 border-dashed border-border/50 pb-4 mb-4">
              <h2 className="text-xl font-bold font-display flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Entries
              </h2>
              <p className="font-mono text-xl font-bold text-foreground">
                {draw.entryCount}
              </p>
            </div>
            
            {isEntriesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : entries && entries.length > 0 ? (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {entries.map(entry => (
                  <div key={entry.id} className="flex justify-between items-center p-3 rounded bg-background border border-border/50 hover:border-primary/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted text-muted-foreground text-xs font-mono px-2 py-1 rounded w-10 text-center">
                        #{entry.entryNumber}
                      </div>
                      <div>
                        <p className="font-medium">{entry.userName}</p>
                        <p className="text-xs text-muted-foreground">{entry.userEmail}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatTimeRemaining(entry.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded">
                <Ticket className="h-8 w-8 mx-auto mb-2 opacity-20" />
                <p>No entries yet.</p>
                <p className="text-sm">Share the join code to get started.</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar (Actions) */}
        <div className="space-y-6">
          <div className={`bg-white border border-border p-6 ${cnTicketCutout()}`}>
            <h3 className="font-bold font-display uppercase tracking-wider text-muted-foreground mb-4">Host Actions</h3>
            
            <div className="space-y-3">
              {draw.status !== 'completed' && (
                <Button 
                  variant={draw.status === 'open' ? "outline" : "default"} 
                  className={`w-full justify-start ${draw.status === 'closed' ? cnTicketEdge() : ''}`}
                  onClick={handleToggleStatus}
                  disabled={openDraw.isPending || closeDraw.isPending}
                >
                  <Settings2 className="mr-2 h-4 w-4" />
                  {draw.status === 'open' ? 'Close to Entries' : 'Re-open to Entries'}
                </Button>
              )}

              {draw.status !== 'completed' && (
                <Button 
                  className={`w-full justify-start ${cnTicketEdge()}`}
                  onClick={handleRunDraw}
                  disabled={runDraw.isPending || draw.entryCount === 0}
                  variant={draw.status === 'open' && draw.entryCount > 0 ? 'default' : 'secondary'}
                >
                  <Play className="mr-2 h-4 w-4" />
                  Run Draw & Pick Winner
                </Button>
              )}
              
              {draw.status !== 'completed' && draw.entryCount === 0 && (
                <p className="text-xs text-muted-foreground text-center">
                  Need at least 1 entry to run draw
                </p>
              )}

              {draw.status === 'completed' && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Reset Draw
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will clear the current winner and all entries, resetting the draw back to an open state. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleResetDraw} disabled={resetDraw.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Yes, reset draw
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-border">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive justify-start">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Draw
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this draw?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete the draw and all its entries.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={deleteDraw.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
          
          {draw.description && (
             <div className={`bg-white border border-border p-6 ${cnTicketCutout()}`}>
               <h3 className="font-bold font-display uppercase tracking-wider text-muted-foreground mb-2">Description</h3>
               <p className="text-sm whitespace-pre-wrap">{draw.description}</p>
             </div>
          )}
        </div>
        
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: 'open' | 'closed' | 'completed' }) {
  const styles = {
    open: "bg-success text-success-foreground",
    closed: "bg-destructive text-destructive-foreground",
    completed: "bg-primary text-primary-foreground",
  };
  
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

// Icons
function ClockIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function TrophyIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  )
}