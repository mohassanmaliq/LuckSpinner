import { Link, useLocation } from "wouter";
import { useGetHostDashboard } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Ticket, Users, Trophy, ChevronRight, Clock, AlertCircle } from "lucide-react";
import { cnTicketCutout, formatDate, cnTicketEdge } from "@/lib/utils";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data: stats, isLoading, isError } = useGetHostDashboard();

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
        <div className="space-y-4">
          <Skeleton className="h-8 w-32" />
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="py-12 text-center flex flex-col items-center space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive opacity-50" />
        <h2 className="text-xl font-bold font-display">Could not load dashboard</h2>
        <p className="text-muted-foreground">Please try refreshing the page.</p>
        <Button onClick={() => window.location.reload()} variant="outline">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Dashboard</h1>
          <p className="text-muted-foreground">Manage your draws and track entries.</p>
        </div>
        <Button onClick={() => setLocation("/draws/new")} className={`shadow-sm ${cnTicketEdge()}`}>
          <Plus className="mr-2 h-4 w-4" />
          New Draw
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Draws" value={stats.totalDraws.toString()} icon={<Ticket className="h-4 w-4" />} />
        <StatCard title="Total Entries" value={stats.totalEntries.toString()} icon={<Users className="h-4 w-4" />} />
        <StatCard title="Active Draws" value={stats.activeDraws.toString()} icon={<Clock className="h-4 w-4 text-success" />} />
        <StatCard title="Completed" value={stats.completedDraws.toString()} icon={<Trophy className="h-4 w-4 text-primary" />} />
      </div>

      <div className="space-y-6 pt-4">
        <h2 className="text-2xl font-bold font-display">Recent Draws</h2>
        
        {stats.recentDraws.length === 0 ? (
          <div className={`p-12 text-center flex flex-col items-center justify-center space-y-4 border border-border ${cnTicketCutout()}`}>
            <Ticket className="h-12 w-12 text-muted-foreground opacity-20" />
            <div className="space-y-1">
              <h3 className="font-bold text-lg font-display">No draws yet</h3>
              <p className="text-sm text-muted-foreground">Create your first draw to get started.</p>
            </div>
            <Button onClick={() => setLocation("/draws/new")} className="mt-4">
              <Plus className="mr-2 h-4 w-4" /> Create Draw
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {stats.recentDraws.map(draw => (
              <Link key={draw.id} href={`/draws/${draw.id}`}>
                <div className={`cursor-pointer group flex flex-col justify-between h-full p-6 border border-border transition-all hover:border-primary/50 hover:shadow-md ${cnTicketCutout()}`}>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between border-b-2 border-dashed border-border/50 pb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <StatusBadge status={draw.status} />
                          <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded text-muted-foreground">
                            {draw.joinCode}
                          </span>
                        </div>
                        <h3 className="font-bold text-lg font-display group-hover:text-primary transition-colors line-clamp-1">
                          {draw.title}
                        </h3>
                      </div>
                      <ChevronRight className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground">Prize</p>
                      <p className="font-medium line-clamp-1">{draw.prizeName}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/30">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span className="font-medium text-foreground">{draw.entryCount}</span> entries
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(draw.createdAt)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <div className={`p-6 border border-border bg-white ${cnTicketCutout()}`}>
      <div className="flex items-center justify-between text-muted-foreground mb-4">
        <h3 className="text-sm font-medium tracking-wide uppercase">{title}</h3>
        {icon}
      </div>
      <div className="text-3xl font-bold font-mono tracking-tight text-foreground">{value}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: 'open' | 'closed' | 'completed' }) {
  const styles = {
    open: "bg-success/10 text-success border-success/20",
    closed: "bg-destructive/10 text-destructive border-destructive/20",
    completed: "bg-primary/10 text-primary border-primary/20",
  };
  
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}