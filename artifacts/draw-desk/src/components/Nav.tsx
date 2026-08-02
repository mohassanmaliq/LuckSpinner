import React from "react";
import { Link, useLocation } from "wouter";
import { useUser, useClerk, Show } from "@clerk/react";
import { Button } from "./ui/button";
import { Ticket, LogOut, LayoutDashboard, LogIn, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export function Nav() {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();
  
  const isAuthPage = location.startsWith("/sign-in") || location.startsWith("/sign-up");
  if (isAuthPage) return null;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto max-w-5xl flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
          <Ticket className="h-6 w-6 text-primary" strokeWidth={2.5} />
          <span>Draw Desk</span>
        </Link>
        
        <div className="flex items-center gap-4">
          <Show when="signed-in">
            <Link href="/join" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block">
              Join a Draw
            </Link>
            <div className="h-4 w-px bg-border hidden sm:block"></div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 gap-2 pl-2 pr-2 text-muted-foreground hover:text-foreground ticket-edge-y bg-transparent hover:bg-black/5">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={user?.imageUrl} alt={user?.fullName || ""} />
                    <AvatarFallback className="bg-primary/20 text-primary text-xs">
                      {user?.firstName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{user?.firstName || "Host"}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    {user?.fullName && <p className="font-medium">{user.fullName}</p>}
                    {user?.primaryEmailAddress && (
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {user.primaryEmailAddress.emailAddress}
                      </p>
                    )}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="cursor-pointer flex w-full items-center">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    <span>Host Dashboard</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/join" className="cursor-pointer flex w-full items-center sm:hidden">
                    <Ticket className="mr-2 h-4 w-4" />
                    <span>Join a Draw</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                  onClick={() => signOut({ redirectUrl: "/" })}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </Show>
          
          <Show when="signed-out">
            <Link href="/sign-in" className="text-sm font-medium hover:text-primary hidden sm:block">
              Sign In
            </Link>
            <Link href="/sign-in" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 ticket-edge-y">
              Host a Draw
            </Link>
          </Show>
        </div>
      </div>
    </nav>
  );
}