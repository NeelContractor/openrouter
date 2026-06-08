import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Plus,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Copy,
    Trash2,
    ToggleLeft,
    ToggleRight,
    Key,
    Eye,
    EyeOff,
} from "lucide-react";

function formatDate(date: Date | string | null | undefined) {
    if (!date) return "Never";
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
}

export function ApiKeys() {
    const elysiaClient = useElysiaClient();
    const queryClient = useQueryClient();
    const nameRef = useRef<HTMLInputElement>(null);
    const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());

    const apiKeysQuery = useQuery({
        queryKey: ["api-keys"],
        queryFn: async () => {
            const response = await elysiaClient["api-keys"].get();
            if (response.error) throw new Error("Failed to fetch API keys");
            return response.data;
        },
    });

    const createMutation = useMutation({
        mutationFn: async (name: string) => {
            const response = await elysiaClient["api-keys"].post({ name });
            if (response.error) {
                const errValue = response.error.value as { message?: string } | undefined;
                throw new Error(errValue?.message || "Failed to create API key");
            }
            return response.data;
        },
        onSuccess: (data) => {
            setNewlyCreatedKey(data?.apiKey ?? null);
            if (nameRef.current) nameRef.current.value = "";
            queryClient.invalidateQueries({ queryKey: ["api-keys"] });
        },
    });

    const toggleMutation = useMutation({
        mutationFn: async ({ id, disabled }: { id: string; disabled: boolean }) => {
            const response = await elysiaClient["api-keys"].put({ id, disabled });
            if (response.error) {
                const errValue = response.error.value as { message?: string } | undefined;
                throw new Error(errValue?.message || "Failed to update API key");
            }
            return response.data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys"] }),
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await elysiaClient["api-keys"]({ id }).delete();
            if (response.error) {
                const errValue = response.error.value as { message?: string } | undefined;
                throw new Error(errValue?.message || "Failed to delete API key");
            }
            return response.data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys"] }),
    });

    const copyToClipboard = async (text: string, id: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const toggleReveal = (id: string) => {
        setRevealedKeys((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const apiKeys = apiKeysQuery.data?.apiKeys ?? [];

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-xl text-white font-bold tracking-tight">API Keys</h1>
                    <p className="text-muted-foreground text-xs mt-0.5">
                        Create and manage API keys for accessing models.
                    </p>
                </div>

                {/* Create new key */}
                <Card className="bg-card/20 border-border/40">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">Create new key</CardTitle>
                        <CardDescription className="text-xs">
                            Give your key a descriptive name to identify it later.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            className="flex flex-col sm:flex-row gap-2.5"
                            onSubmit={(e) => {
                                e.preventDefault();
                                const name = nameRef.current?.value?.trim();
                                if (name) createMutation.mutate(name);
                            }}
                        >
                            <Input
                                ref={nameRef}
                                placeholder="e.g. Production, Development, My App"
                                className="h-9 flex-1 bg-background/50"
                                required
                            />
                            <Button type="submit" size="sm" className="h-9" disabled={createMutation.isPending}>
                                {createMutation.isPending ? (
                                    <>
                                        <Loader2 className="size-3.5 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <Plus className="size-3.5" />
                                        Create key
                                    </>
                                )}
                            </Button>
                        </form>

                        {newlyCreatedKey && (
                            <div className="mt-4 flex items-start gap-2.5 text-sm text-emerald-400 bg-emerald-500/8 border border-emerald-500/20 rounded-lg px-3.5 py-3">
                                <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium mb-1.5">Key created — copy it now!</p>
                                    <p className="text-xs text-emerald-400/70 mb-2">You won't be able to see the full key again.</p>
                                    <div className="flex items-center gap-2 bg-emerald-500/10 rounded-md px-2.5 py-1.5">
                                        <code className="text-xs font-mono flex-1 truncate text-emerald-300">
                                            {newlyCreatedKey}
                                        </code>
                                        <button
                                            onClick={() => copyToClipboard(newlyCreatedKey, "new")}
                                            className="shrink-0 text-emerald-400/70 hover:text-emerald-400 transition-colors"
                                        >
                                            {copiedId === "new" ? (
                                                <CheckCircle2 className="size-3.5" />
                                            ) : (
                                                <Copy className="size-3.5" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {createMutation.isError && (
                            <div className="mt-4 flex items-start gap-2.5 text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-lg px-3.5 py-3">
                                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                                <span>{createMutation.error?.message || "Failed to create key."}</span>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Keys list */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-muted-foreground">
                            Your keys
                            {!apiKeysQuery.isLoading && (
                                <span className="text-muted-foreground font-normal ml-1.5">
                                    ({apiKeys.length})
                                </span>
                            )}
                        </h2>
                    </div>

                    {apiKeysQuery.isLoading ? (
                        <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm py-16">
                            <Loader2 className="size-4 animate-spin" />
                            Loading keys...
                        </div>
                    ) : apiKeys.length === 0 ? (
                        <Card className="bg-card/10 border-border/30 border-dashed">
                            <CardContent className="py-16 text-center">
                                <Key className="size-10 text-muted-foreground/20 mx-auto mb-3" />
                                <p className="text-sm text-muted-foreground">No API keys yet</p>
                                <p className="text-xs text-muted-foreground/60 mt-1">
                                    Create your first key above to get started.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="rounded-xl border border-border/40 bg-card/20 overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border/40 bg-card/20">
                                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Name</th>
                                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Key</th>
                                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground hidden sm:table-cell">Last Used</th>
                                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Status</th>
                                        <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground hidden md:table-cell">Credits</th>
                                        <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {apiKeys.map((key) => (
                                        <tr key={key.id} className="border-b border-border/20 last:border-0 group hover:bg-card/30 transition-colors">
                                            <td className="px-4 py-3 text-muted-foreground/60 font-medium text-sm">{key.name}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1">
                                                    <code className="font-mono text-xs text-muted-foreground">
                                                        {revealedKeys.has(key.id)
                                                            ? key.apiKey
                                                            : `${key.apiKey.slice(0, 10)}${"•".repeat(6)}`}
                                                    </code>
                                                    <button
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground/60 hover:text-muted-foreground ml-1"
                                                        onClick={() => toggleReveal(key.id)}
                                                    >
                                                        {revealedKeys.has(key.id) ? (
                                                            <EyeOff className="size-3" />
                                                        ) : (
                                                            <Eye className="size-3" />
                                                        )}
                                                    </button>
                                                    <button
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground/60 hover:text-muted-foreground"
                                                        onClick={() => copyToClipboard(key.apiKey, key.id)}
                                                    >
                                                        {copiedId === key.id ? (
                                                            <CheckCircle2 className="size-3 text-emerald-400" />
                                                        ) : (
                                                            <Copy className="size-3" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">
                                                {formatDate(key.lastUsed)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${key.disabled ? "text-muted-foreground" : "text-emerald-400"}`}>
                                                    <span className={`size-1.5 rounded-full ${key.disabled ? "bg-muted-foreground/50" : "bg-emerald-400"}`} />
                                                    {key.disabled ? "Disabled" : "Active"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground/60 text-right tabular-nums text-sm hidden md:table-cell">
                                                {(key.creditsConsumed ?? 0).toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-0.5">
                                                    <button
                                                        className="p-1.5 rounded-md hover:bg-accent/60 transition-colors text-muted-foreground disabled:opacity-50"
                                                        onClick={() => toggleMutation.mutate({ id: key.id, disabled: !key.disabled })}
                                                        disabled={toggleMutation.isPending}
                                                        title={key.disabled ? "Enable" : "Disable"}
                                                    >
                                                        {key.disabled ? (
                                                            <ToggleLeft className="size-4" />
                                                        ) : (
                                                            <ToggleRight className="size-4 text-emerald-400" />
                                                        )}
                                                    </button>
                                                    <button
                                                        className="p-1.5 rounded-md hover:bg-destructive/10 hover:text-destructive transition-colors text-muted-foreground/50 disabled:opacity-50"
                                                        onClick={() => deleteMutation.mutate(key.id)}
                                                        disabled={deleteMutation.isPending}
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {(toggleMutation.isError || deleteMutation.isError) && (
                        <div className="flex items-start gap-2.5 text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-lg px-3.5 py-3">
                            <AlertCircle className="size-4 shrink-0 mt-0.5" />
                            <span>{toggleMutation.error?.message || deleteMutation.error?.message || "Operation failed."}</span>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}