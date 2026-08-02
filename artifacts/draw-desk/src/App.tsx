import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";

import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import DrawNew from "@/pages/DrawNew";
import DrawDetail from "@/pages/DrawDetail";
import DrawReveal from "@/pages/DrawReveal";
import Join from "@/pages/Join";
import JoinCode from "@/pages/JoinCode";

const queryClient = new QueryClient();

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || "/" : path;
}

if (!clerkPubKey) throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY');

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(41, 46%, 48%)", // #B8923F
    colorForeground: "hsl(224, 22%, 14%)", // #1B1F2A
    colorMutedForeground: "hsl(224, 10%, 45%)", 
    colorDanger: "hsl(6, 54%, 43%)", // #A83E32
    colorBackground: "hsl(0, 0%, 100%)", // white card background
    colorInput: "hsl(40, 18%, 87%)",
    colorInputForeground: "hsl(224, 22%, 14%)",
    colorNeutral: "hsl(40, 18%, 87%)",
    fontFamily: "Inter, sans-serif",
    borderRadius: "0.25rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-md w-[440px] max-w-full overflow-hidden shadow-sm border border-[hsl(40,18%,87%)] ticket-cutout ticket-cutout-shadow",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-display text-2xl font-bold tracking-tight text-[hsl(224,22%,14%)]",
    headerSubtitle: "text-[hsl(224,10%,45%)]",
    socialButtonsBlockButtonText: "font-medium text-[hsl(224,22%,14%)]",
    formFieldLabel: "text-sm font-medium text-[hsl(224,22%,14%)]",
    footerActionLink: "text-[hsl(41,46%,48%)] font-semibold hover:underline",
    footerActionText: "text-[hsl(224,10%,45%)]",
    dividerText: "text-[hsl(224,10%,45%)]",
    identityPreviewEditButton: "text-[hsl(41,46%,48%)]",
    formFieldSuccessText: "text-[hsl(171,56%,28%)]",
    alertText: "text-[hsl(6,54%,43%)]",
    logoBox: "h-12 flex justify-center",
    logoImage: "h-10",
    socialButtonsBlockButton: "border-[hsl(40,18%,87%)] bg-transparent hover:bg-black/5",
    formButtonPrimary: "bg-[hsl(41,46%,48%)] text-white hover:bg-[hsl(41,46%,42%)]",
    formFieldInput: "border-[hsl(40,18%,87%)] bg-transparent focus:ring-2 focus:ring-[hsl(41,46%,48%)] text-[hsl(224,22%,14%)]",
    footerAction: "bg-transparent",
    dividerLine: "bg-[hsl(40,18%,87%)]",
    alert: "bg-red-50 border border-[hsl(6,54%,43%)]",
    otpCodeFieldInput: "border-[hsl(40,18%,87%)] bg-transparent focus:ring-2 focus:ring-[hsl(41,46%,48%)] text-[hsl(224,22%,14%)]",
    formFieldRow: "mb-4",
    main: "px-6 pb-6",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener((e: any) => {
      const user = e.user;
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Home />
      </Show>
    </>
  );
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType<any> }) {
  return (
    <>
      <Show when="signed-in">
        <Component />
      </Show>
      <Show when="signed-out">
        <Redirect to="/sign-in" />
      </Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome to Draw Desk",
            subtitle: "Sign in to access your draws",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Get started today",
          },
        },
      }}
      routerPush={(to: string) => setLocation(stripBase(to))}
      routerReplace={(to: string) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkQueryClientCacheInvalidator />
          <Layout>
            <Switch>
              <Route path="/" component={HomeRedirect} />
              <Route path="/sign-in/*?" component={SignInPage} />
              <Route path="/sign-up/*?" component={SignUpPage} />
              
              <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
              <Route path="/draws/new"><ProtectedRoute component={DrawNew} /></Route>
              <Route path="/draws/:id"><ProtectedRoute component={DrawDetail} /></Route>
              <Route path="/draws/:id/reveal"><ProtectedRoute component={DrawReveal} /></Route>
              
              <Route path="/join"><ProtectedRoute component={Join} /></Route>
              <Route path="/join/:code"><ProtectedRoute component={JoinCode} /></Route>
              
              <Route component={() => (
                <div className="flex h-[50vh] flex-col items-center justify-center space-y-4 text-center">
                  <h1 className="text-4xl font-bold font-display text-primary">404</h1>
                  <p className="text-muted-foreground">The page you're looking for doesn't exist.</p>
                </div>
              )} />
            </Switch>
          </Layout>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;