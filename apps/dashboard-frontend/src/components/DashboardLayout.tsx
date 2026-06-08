import { Link, useLocation, useNavigate } from "react-router";
import { cn } from "@/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import {
    LayoutDashboard,
    Key,
    Coins,
    Zap,
    LogOut,
    Layers,
    ChevronRight,
} from "lucide-react";

const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "API Keys", href: "/api-keys", icon: Key },
    { label: "Credits", href: "/credits", icon: Coins },
    { label: "Models", href: "/models", icon: Layers },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
    const location = useLocation();
    const navigate = useNavigate();
    const elysiaClient = useElysiaClient();
    const queryClient = useQueryClient();

    const profileQuery = useQuery({
        queryKey: ["user-profile"],
        queryFn: async () => {
            const response = await elysiaClient.auth.profile.get();
            if (response.error) return null;
            return response.data;
        },
    });


    const handleSignOut = async () => {
        await elysiaClient.auth["sign-out"].post(); // clears the cookie server-side
        queryClient.clear();
        navigate("/signin");
    };

    // const handleSignOut = () => {
    //     // Clear the auth cookie by navigating to a sign-out endpoint or just redirect
    //     // Since auth is cookie-based, just navigate away — the cookie expires on its own
    //     // For a real sign out, you'd call an endpoint; for now navigate to signin
    //     navigate("/signin");
    // };

    const credits = profileQuery.data?.credits;

    return (
        <div className="dark min-h-screen bg-background flex">
            {/* Sidebar */}
            <aside className="w-60 border-r border-border/40 flex flex-col bg-card/20 shrink-0">
                {/* Brand */}
                <div className="px-5 h-14 flex items-center gap-2.5 border-b border-border/40">
                    <div className="flex items-center justify-center size-7 rounded-md bg-primary/10 border border-primary/20">
                        <Zap className="size-3 text-primary" />
                    </div>
                    <span className="text-sm font-semibold tracking-tight text-foreground">
                        OpenRouter
                    </span>
                </div>

                {/* Credits pill */}
                {credits !== undefined && credits !== null && (
                    <div className="px-4 pt-4">
                        <Link
                            to="/credits"
                            className="flex items-center justify-between rounded-lg border border-border/40 bg-card/40 px-3 py-2 hover:border-border/70 hover:bg-card/60 transition-all group"
                        >
                            <div className="flex items-center gap-2">
                                <Coins className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                                <span className="text-xs text-muted-foreground">Credits</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <span className="text-xs font-semibold tabular-nums text-foreground">
                                    {credits.toLocaleString()}
                                </span>
                                <ChevronRight className="size-3 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                            </div>
                        </Link>
                    </div>
                )}

                {/* Navigation */}
                <nav className="flex-1 px-3 py-3 space-y-0.5 mt-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
                                )}
                            >
                                <item.icon className={cn("size-4", isActive ? "text-primary" : "")} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="px-3 py-3 border-t border-border/40">
                    <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-all"
                    >
                        <LogOut className="size-4" />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto">
                {/* Top bar */}
                <div className="h-14 border-b border-border/40 flex items-center px-8 justify-between sticky top-0 bg-background/80 backdrop-blur-sm z-10">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Dashboard</span>
                        {location.pathname !== "/dashboard" && (
                            <>
                                <ChevronRight className="size-3" />
                                <span className="text-foreground capitalize">
                                    {location.pathname.replace("/", "").replace("-", " ")}
                                </span>
                            </>
                        )}
                    </div>
                    {profileQuery.isLoading ? null : (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="size-1.5 rounded-full bg-emerald-400" />
                            <span>Connected</span>
                        </div>
                    )}
                </div>

                <div className="max-w-5xl mx-auto px-8 py-8">
                    {children}
                </div>
            </main>
        </div>
    );
}