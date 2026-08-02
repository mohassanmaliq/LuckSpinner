import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Ticket, ArrowRight, CheckCircle2 } from "lucide-react";
import { cnTicketCutout } from "@/lib/utils";

export default function Home() {
  return (
    <div className="flex flex-col items-center max-w-4xl mx-auto py-12 md:py-24 space-y-16">
      <div className="text-center space-y-6 max-w-2xl">
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold font-display text-foreground tracking-tight">
          The proper way to run a <span className="text-primary italic font-serif pr-2">draw.</span>
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Tamper-proof raffles, beautiful ticket reveals, and simple entrant joining. 
          Run your event with the trust and polish it deserves.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/sign-up" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-base font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 ticket-edge-y shadow-md">
            Host a Draw
          </Link>
          <Link href="/join" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-base font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-white border border-border text-foreground hover:bg-black/5 h-12 px-8 ticket-edge-y shadow-sm">
            Join with Code
          </Link>
        </div>
      </div>

      <div className="relative w-full max-w-lg mx-auto">
        <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full transform -translate-y-8 z-0"></div>
        <div className={`relative z-10 p-8 border border-border flex flex-col space-y-8 ${cnTicketCutout()}`}>
          <div className="flex justify-between items-start border-b-2 border-dashed border-border pb-6">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Admit One</p>
              <h3 className="text-2xl font-bold font-display">Grand Prize Draw</h3>
            </div>
            <Ticket className="w-8 h-8 text-primary opacity-50" />
          </div>
          
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-sm text-muted-foreground">Prize</p>
                <p className="text-xl font-medium">Mechanical Keyboard</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Entries</p>
                <p className="text-xl font-medium font-mono text-primary">1,024</p>
              </div>
            </div>
            
            <div className="bg-background rounded p-4 text-center border border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Your Code</p>
              <p className="text-3xl font-mono font-bold tracking-[0.2em] text-foreground">WIN-8X2</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 text-center pt-12 border-t border-border/50">
        <div className="space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-lg">Tamper-Proof</h4>
          <p className="text-sm text-muted-foreground">
            Server-side random number generation. Hosts cannot rig or manipulate the outcome.
          </p>
        </div>
        <div className="space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
            <Ticket className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-lg">Beautiful Reveals</h4>
          <p className="text-sm text-muted-foreground">
            Build anticipation with slot-machine, spinning wheel, or dramatic instant reveals.
          </p>
        </div>
        <div className="space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
            <ArrowRight className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-lg">Frictionless Joining</h4>
          <p className="text-sm text-muted-foreground">
            Entrants join instantly using a 6-character short code. No app install required.
          </p>
        </div>
      </div>
    </div>
  );
}