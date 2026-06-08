import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Coins,
    Plus,
    Loader2,
    CheckCircle2,
    AlertCircle,
    TrendingUp,
    TrendingDown,
    Zap,
} from "lucide-react";

export function Credits() {
    const elysiaClient = useElysiaClient();
    const queryClient = useQueryClient();

    const apiKeysQuery = useQuery({
        queryKey: ["api-keys"],
        queryFn: async () => {
            const response = await elysiaClient["api-keys"].get();
            if (response.error) throw new Error("Failed to fetch API keys");
            return response.data;
        },
    });

    const profileQuery = useQuery({
        queryKey: ["user-profile"],
        queryFn: async () => {
            const response = await elysiaClient.auth.profile.get();
            if (response.error) throw new Error("Error while fetching user details");
            return response.data;
        },
    });

    const onrampMutation = useMutation({
        mutationFn: async () => {
            const response = await elysiaClient.payments.onramp.post();
            if (response.error) {
                const errValue = response.error.value as { message?: string } | undefined;
                throw new Error(errValue?.message || "Failed to add credits");
            }
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["api-keys"] });
            queryClient.invalidateQueries({ queryKey: ["user-profile"] });
        },
    });

    const apiKeys = apiKeysQuery.data?.apiKeys ?? [];
    const totalCreditsUsed = apiKeys.reduce((sum, k) => sum + (k.creditsConsumed ?? 0), 0);

    // Use the latest balance from onramp if available, otherwise from profile
    const credits = onrampMutation.isSuccess && onrampMutation.data?.credits != null
        ? onrampMutation.data.credits
        : profileQuery.data?.credits;

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-xl text-white font-bold tracking-tight">Credits</h1>
                    <p className="text-muted-foreground text-xs mt-0.5">
                        Manage your account balance.
                    </p>
                </div>

                {/* Balance hero card */}
                <Card className="bg-primary/5 border-primary/15 overflow-hidden relative">
                    <div className="absolute right-0 top-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
                    <CardContent className="pt-6 pb-6 relative">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Current Balance</p>
                                {profileQuery.isLoading ? (
                                    <Loader2 className="size-5 animate-spin text-muted-foreground mt-2" />
                                ) : (
                                    <>
                                        <p className="text-4xl font-bold tracking-tight tabular-nums">
                                            {credits?.toLocaleString() ?? "—"}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">credits available</p>
                                    </>
                                )}
                            </div>
                            <div className="size-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <Coins className="size-6 text-primary" />
                            </div>
                        </div>

                        {onrampMutation.isSuccess && (
                            <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
                                <CheckCircle2 className="size-3.5" />
                                1,000 credits added just now
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Stats row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card className="bg-card/20 border-border/40">
                        <CardContent className="pt-5 pb-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs text-muted-foreground mb-2">Total Used</p>
                                    <p className="text-2xl font-bold tracking-tight tabular-nums">
                                        {apiKeysQuery.isLoading ? (
                                            <Loader2 className="size-4 animate-spin text-muted-foreground" />
                                        ) : (
                                            totalCreditsUsed.toLocaleString()
                                        )}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">across all API keys</p>
                                </div>
                                <div className="size-8 rounded-lg bg-card/60 border border-border/40 flex items-center justify-center">
                                    <TrendingDown className="size-4 text-muted-foreground" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card/20 border-border/40">
                        <CardContent className="pt-5 pb-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs text-muted-foreground mb-2">Per-Key Breakdown</p>
                                    {apiKeysQuery.isLoading ? (
                                        <Loader2 className="size-4 animate-spin text-muted-foreground mt-2" />
                                    ) : apiKeys.length === 0 ? (
                                        <p className="text-sm text-muted-foreground mt-2">No API keys yet</p>
                                    ) : (
                                        <div className="space-y-1.5 mt-1">
                                            {apiKeys.slice(0, 4).map((key) => (
                                                <div key={key.id} className="flex items-center justify-between text-xs">
                                                    <span className="text-muted-foreground truncate mr-4">{key.name}</span>
                                                    <span className="tabular-nums font-medium shrink-0">
                                                        {(key.creditsConsumed ?? 0).toLocaleString()}
                                                    </span>
                                                </div>
                                            ))}
                                            {apiKeys.length > 4 && (
                                                <p className="text-xs text-muted-foreground">+{apiKeys.length - 4} more</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className="size-8 rounded-lg bg-card/60 border border-border/40 flex items-center justify-center">
                                    <TrendingUp className="size-4 text-muted-foreground" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Add credits */}
                <Card className="bg-card/20 border-border/40">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">Add Credits</CardTitle>
                        <CardDescription className="text-xs">
                            Each top-up adds 1,000 credits to your account instantly.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                            <div className="flex items-center gap-3 rounded-lg border border-border/40 bg-card/30 px-4 py-3 flex-1">
                                <div className="size-8 rounded-md bg-primary/5 border border-primary/20 flex items-center justify-center">
                                    <Zap className="size-4 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">1,000 Credits</p>
                                    <p className="text-xs text-muted-foreground">Standard top-up · Free during beta</p>
                                </div>
                            </div>

                            <Button
                                size="sm"
                                className="h-10 px-5 shrink-0"
                                onClick={() => onrampMutation.mutate()}
                                disabled={onrampMutation.isPending}
                            >
                                {onrampMutation.isPending ? (
                                    <>
                                        <Loader2 className="size-3.5 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Plus className="size-3.5" />
                                        Add 1,000 credits
                                    </>
                                )}
                            </Button>
                        </div>

                        {onrampMutation.isSuccess && (
                            <div className="mt-4 flex items-center gap-2.5 text-sm text-emerald-400 bg-emerald-500/8 border border-emerald-500/20 rounded-lg px-3.5 py-3">
                                <CheckCircle2 className="size-4 shrink-0" />
                                <span>
                                    1,000 credits added! New balance: <strong>{onrampMutation.data?.credits?.toLocaleString()}</strong>
                                </span>
                            </div>
                        )}

                        {onrampMutation.isError && (
                            <div className="mt-4 flex items-center gap-2.5 text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-lg px-3.5 py-3">
                                <AlertCircle className="size-4 shrink-0" />
                                <span>{onrampMutation.error?.message || "Failed to add credits. Please try again."}</span>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}