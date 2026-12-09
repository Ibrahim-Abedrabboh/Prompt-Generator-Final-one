import { Route, Switch, useLocation } from "wouter";
import { useEffect, lazy, Suspense } from "react";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { authClient } from "./lib/auth";

const Landing = lazy(() => import("./pages/landing"));
const Index = lazy(() => import("./pages/index"));
const AuthPage = lazy(() => import("./pages/auth"));
const Pricing = lazy(() => import("./pages/pricing"));
const Admin = lazy(() => import("./pages/admin"));

function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#1c1612" }}>
      <div className="text-sm" style={{ color: "#a89888" }}>Loading…</div>
    </div>
  );
}

/* Gate: redirect to /auth if not logged in */
function AppRoute() {
  const { data: session, isPending } = authClient.useSession();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!isPending && !session?.user) {
      navigate("/auth");
    }
  }, [session, isPending, navigate]);

  if (isPending) return <Loading />;
  if (!session?.user) return null;

  return <Index />;
}

function NotFound() {
  const [, navigate] = useLocation();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "#1c1612", color: "#f5efe6" }}>
      <h1 className="text-2xl mb-4">Page not found</h1>
      <button onClick={() => navigate("/")} className="px-4 py-2 rounded" style={{ background: "#c17a5c" }}>Go home</button>
    </div>
  );
}

function App() {
  return (
    <Provider>
      <Suspense fallback={<Loading />}>
        <Switch>
          <Route path="/" component={Landing} />
          <Route path="/app" component={AppRoute} />
          <Route path="/auth" component={AuthPage} />
          <Route path="/pricing" component={Pricing} />
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
      {import.meta.env.DEV && <AgentFeedback />}
      {import.meta.env.DEV && <RunableBadge />}
    </Provider>
  );
}

export default App;
