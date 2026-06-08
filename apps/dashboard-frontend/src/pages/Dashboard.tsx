import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";
import {
    Key,
    Coins,
    ArrowRight,
    Loader2,
    Layers,
    TrendingUp,
    Clock,
    Plus,
} from "lucide-react";

function StatCard({
    label,
    value,
    sub,
    icon: Icon,
    accent,
}: {
    label: string;
    value: string | number;
    sub?: string;
    icon: React.ElementType;
    accent?: boolean;
}) {
    return (
        <Card className={`border-border/40 ${accent ? "bg-primary/5 border-primary/20" : "bg-card/30"}`}>
            <CardContent className="pt-5 pb-5">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground mb-2">{label}</p>
                        <p className="text-2xl font-bold tracking-tight tabular-nums">{value}</p>
                        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
                    </div>
                    <div className={`size-8 rounded-lg flex items-center justify-center ${accent ? "bg-primary/10 border border-primary/20" : "bg-card/60 border border-border/40"}`}>
                        <Icon className={`size-4 ${accent ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function Dashboard() {
    const elysiaClient = useElysiaClient();

    const apiKeysQuery = useQuery({
        queryKey: ["api-keys"],
        queryFn: async () => {
            const response = await elysiaClient["api-keys"].get();
            if (response.error) throw new Error("Failed to fetch API keys");
            return response.data;
        },
    });

    const modelsQuery = useQuery({
        queryKey: ["models"],
        queryFn: async () => {
            const response = await elysiaClient.models.get();
            if (response.error) throw new Error("Failed to fetch models");
            return response.data;
        },
    });

    const profileQuery = useQuery({
        queryKey: ["user-profile"],
        queryFn: async () => {
            const response = await elysiaClient.auth.profile.get();
            if (response.error) return null;
            return response.data;
        },
    });

    const apiKeys = apiKeysQuery.data?.apiKeys ?? [];
    const activeKeys = apiKeys.filter((k) => !k.disabled);
    const totalCreditsUsed = apiKeys.reduce((sum, k) => sum + (k.creditsConsumed ?? 0), 0);
    const modelCount = modelsQuery.data?.models?.length ?? 0;
    const credits = profileQuery.data?.credits ?? 0;
    const isLoading = apiKeysQuery.isLoading || profileQuery.isLoading;

    // Most recently used key
    const lastUsedKey = [...apiKeys]
        .filter((k) => k.lastUsed)
        .sort((a, b) => new Date(b.lastUsed!).getTime() - new Date(a.lastUsed!).getTime())[0];

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl text-white font-bold tracking-tight">Overview</h1>
                        <p className="text-muted-foreground text-xs mt-0.5">
                            Your account at a glance.
                        </p>
                    </div>
                    <Button size="sm" variant="outline" className="text-muted-foreground" asChild>
                        <Link to="/api-keys">
                            <Plus className="size-3.5" />
                            New API Key
                        </Link>
                    </Button>
                </div>

                {/* Stats */}
                {isLoading ? (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm py-12 justify-center">
                        <Loader2 className="size-4 animate-spin" />
                        <span>Loading your data...</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <StatCard
                            label="Credits Remaining"
                            value={credits.toLocaleString()}
                            sub="available to spend"
                            icon={Coins}
                            accent
                        />
                        <StatCard
                            label="Credits Used"
                            value={totalCreditsUsed.toLocaleString()}
                            sub="across all keys"
                            icon={TrendingUp}
                        />
                        <StatCard
                            label="Active Keys"
                            value={activeKeys.length}
                            sub={`${apiKeys.length} total`}
                            icon={Key}
                        />
                        <StatCard
                            label="Models Available"
                            value={modelCount}
                            sub="from all providers"
                            icon={Layers}
                        />
                    </div>
                )}

                {/* Two column layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* API Keys table — wider */}
                    <div className="lg:col-span-2 space-y-3">
                        <div className="flex text-white items-center justify-between">
                            <h2 className="text-sm font-semibold">API Keys</h2>
                            <Button variant="ghost" size="sm" asChild className="text-xs h-7">
                                <Link to="/api-keys">
                                    View all
                                    <ArrowRight className="size-3" />
                                </Link>
                            </Button>
                        </div>

                        {apiKeys.length === 0 ? (
                            <Card className="border-border/30 border-dashed bg-card/10">
                                <CardContent className="py-10 text-center">
                                    <Key className="size-8 text-muted-foreground/20 mx-auto mb-3" />
                                    <p className="text-sm text-muted-foreground">No API keys yet</p>
                                    <Button size="sm" variant="outline" asChild className="mt-4">
                                        <Link to="/api-keys">
                                            <Plus className="size-3.5" />
                                            Create your first key
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="rounded-xl border border-border/40 bg-card/20 overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border/40">
                                            <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Name</th>
                                            <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Status</th>
                                            <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">Used</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {apiKeys.slice(0, 6).map((key) => (
                                            <tr key={key.id} className="border-b border-border/20 last:border-0">
                                                <td className="px-4 py-3">
                                                    <p className="font-medium text-sm">{key.name}</p>
                                                    <p className="text-xs text-muted-foreground font-mono mt-0.5">
                                                        {key.apiKey.slice(0, 10)}•••
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${key.disabled ? "text-muted-foreground" : "text-emerald-400"}`}>
                                                        <span className={`size-1.5 rounded-full ${key.disabled ? "bg-muted-foreground/50" : "bg-emerald-400"}`} />
                                                        {key.disabled ? "Disabled" : "Active"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground text-right tabular-nums text-sm">
                                                    {(key.creditsConsumed ?? 0).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Right column */}
                    <div className="space-y-4">
                        {/* Quick actions */}
                        <div className="space-y-3 text-muted-foreground">
                            <h2 className="text-sm font-semibold">Quick Actions</h2>
                            <Link
                                to="/credits"
                                className="flex items-center justify-between rounded-xl border border-border/40 bg-card/20 px-4 py-3.5 hover:border-border/70 hover:bg-card/40 transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-lg bg-card/60 border border-border/40 flex items-center justify-center">
                                        <Coins className="size-4 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Add Credits</p>
                                        <p className="text-xs text-muted-foreground">Top up balance</p>
                                    </div>
                                </div>
                                <ArrowRight className="size-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                            </Link>

                            <Link
                                to="/models"
                                className="flex items-center justify-between rounded-xl border border-border/40 bg-card/20 px-4 py-3.5 hover:border-border/70 hover:bg-card/40 transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-lg bg-card/60 border border-border/40 flex items-center justify-center">
                                        <Layers className="size-4 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Browse Models</p>
                                        <p className="text-xs text-muted-foreground">{modelCount} available</p>
                                    </div>
                                </div>
                                <ArrowRight className="size-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                            </Link>
                        </div>

                        {/* Last activity */}
                        {lastUsedKey && (
                            <div className="space-y-3">
                                <h2 className="text-sm font-semibold">Last Activity</h2>
                                <div className="rounded-xl border border-border/40 bg-card/20 px-4 py-3.5">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <Clock className="size-3.5 text-muted-foreground" />
                                        <p className="text-xs text-muted-foreground">Most recently used key</p>
                                    </div>
                                    <p className="text-sm font-medium">{lastUsedKey.name}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {lastUsedKey.lastUsed
                                            ? new Date(lastUsedKey.lastUsed).toLocaleString()
                                            : "Never"}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}