import type { App } from "app";
import "./index.css";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router";
import { Signin } from "./pages/Signin";
import { Signup } from "./pages/Signup";
import { Dashboard } from "./pages/Dashboard";
import { Credits } from "./pages/Credits";
import { ApiKeys } from "./pages/ApiKeys";
import { Landing } from "./pages/Landing";
import { Models } from "./pages/Models";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { ElysiaClientContextProvider, useElysiaClient } from "./providers/Eden";
import { treaty } from "@elysiajs/eden";
import { Loader2 } from "lucide-react";

const client = treaty<App>("localhost:3000", {
  fetch: {
    credentials: "include",
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

// Checks /auth/profile — if it returns 401 the cookie is gone/expired
function ProtectedRoutes() {
  const elysiaClient = useElysiaClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["auth-check"], // different key so it doesn't share cache with dashboard
    queryFn: async () => {
        const response = await elysiaClient.auth.profile.get();
        if (response.error) throw new Error("Unauthorized");
        return response.data;
    },
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });

  if (isLoading) {
    return (
      <div className="dark min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !data) {
    return <Navigate to="/signin" replace />;
  }

  return <Outlet />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ElysiaClientContextProvider value={client}>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/signin" element={<Signin />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoutes />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/credits" element={<Credits />} />
              <Route path="/api-keys" element={<ApiKeys />} />
              <Route path="/models" element={<Models />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ElysiaClientContextProvider>
    </QueryClientProvider>
  );
}

export default App;