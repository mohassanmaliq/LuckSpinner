import React from "react";
import { Nav } from "./Nav";
import { useLocation } from "wouter";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isAuthPage = location.startsWith("/sign-in") || location.startsWith("/sign-up");

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans selection:bg-primary selection:text-primary-foreground relative">
      <Nav />
      <main className={`flex-1 flex flex-col ${!isAuthPage ? 'container mx-auto max-w-5xl p-4 md:p-6' : ''}`}>
        {children}
      </main>
      
      {!isAuthPage && (
        <footer className="border-t border-border mt-auto py-8">
          <div className="container mx-auto max-w-5xl px-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-muted-foreground font-medium text-sm">
              <span className="font-display">Draw Desk</span>
              <span>&copy; {new Date().getFullYear()}</span>
            </div>
            <div className="text-xs text-muted-foreground flex gap-4">
              <span>Fair & Transparent</span>
              <span>Powered by Trust</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}