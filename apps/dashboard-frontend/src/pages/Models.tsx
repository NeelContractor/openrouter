import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Loader2, Search, ExternalLink, Layers, Terminal, Copy, CheckCircle2, Key } from "lucide-react";
import { useState } from "react";

const COMPANY_COLORS: Record<string, string> = {
    Google: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    Anthropic: "bg-orange-500/10 border-orange-500/20 text-orange-400",
    OpenAI: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    Meta: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
    Mistral: "bg-purple-500/10 border-purple-500/20 text-purple-400",
};

function getCompanyStyle(name: string) {
    return COMPANY_COLORS[name] ?? "bg-card/60 border-border/40 text-muted-foreground";
}

type Model = {
    id: string;
    name: string;
    slug: string;
    company: { id: string; name: string; website: string };
};

function CurlDialog({
    model,
    apiKeys,
    open,
    onOpenChange,
}: {
    model: Model | null;
    apiKeys: { id: string; apiKey: string; name: string; disabled: boolean }[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [selectedKeyId, setSelectedKeyId] = useState<string>("YOUR_API_KEY");
    const [copiedBlock, setCopiedBlock] = useState<string | null>(null);

    if (!model) return null;

    const activeKeys = apiKeys.filter((k) => !k.disabled);
    const selectedKey =
        selectedKeyId === "YOUR_API_KEY"
            ? "YOUR_API_KEY"
            : activeKeys.find((k) => k.id === selectedKeyId)?.apiKey ?? "YOUR_API_KEY";

    const curlCommand = `curl -X POST http://localhost:4000/api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${selectedKey}" \\
  -d '{
    "model": "${model.slug}",
    "messages": [
      {
        "role": "user",
        "content": "Hello! What can you do?"
      }
    ]
  }'`;

    const copy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedBlock(id);
        setTimeout(() => setCopiedBlock(null), 2000);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl w-full bg-card border-border/50 dark flex flex-col max-h-[90vh] p-0 gap-0">
                {/* Fixed header */}
                <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/40 shrink-0">
                    <DialogTitle className="flex items-center gap-2.5 text-white">
                        <Terminal className="size-4 text-white" />
                        Test {model.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                        Copy the curl command below and paste it into your terminal or Postman.
                    </DialogDescription>
                </DialogHeader>

                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
                    {/* Key selector */}
                    <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                            <Key className="size-3" />
                            Select API Key
                        </p>
                        {activeKeys.length === 0 ? (
                            <div className="text-xs text-muted-foreground border border-border/40 rounded-lg px-3 py-2.5 bg-card/30">
                                No active API keys — create one on the API Keys page.
                            </div>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => setSelectedKeyId("YOUR_API_KEY")}
                                    className={`text-xs px-3 py-1.5 rounded-md border transition-all ${
                                        selectedKeyId === "YOUR_API_KEY"
                                            ? "bg-primary/10 border-primary/30 text-primary"
                                            : "border-border/40 text-muted-foreground hover:border-border/70 bg-card/20"
                                    }`}
                                >
                                    Placeholder
                                </button>
                                {activeKeys.map((key) => (
                                    <button
                                        key={key.id}
                                        onClick={() => setSelectedKeyId(key.id)}
                                        className={`text-xs px-3 py-1.5 rounded-md border transition-all ${
                                            selectedKeyId === key.id
                                                ? "bg-primary/10 border-primary/30 text-primary"
                                                : "border-border/40 text-muted-foreground hover:border-border/70 bg-card/20"
                                        }`}
                                    >
                                        {key.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Model slug */}
                    <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">Model Slug</p>
                        <div className="flex items-center justify-between rounded-lg border border-border/40 bg-background/50 px-3 py-2">
                            <code className="text-xs font-mono text-foreground">{model.slug}</code>
                            <button
                                onClick={() => copy(model.slug, "slug")}
                                className="text-muted-foreground/60 hover:text-muted-foreground transition-colors ml-3 shrink-0"
                            >
                                {copiedBlock === "slug" ? (
                                    <CheckCircle2 className="size-3.5 text-emerald-400" />
                                ) : (
                                    <Copy className="size-3.5" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Curl command */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground">cURL Command</p>
                            <button
                                onClick={() => copy(curlCommand, "curl")}
                                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {copiedBlock === "curl" ? (
                                    <>
                                        <CheckCircle2 className="size-3.5 text-emerald-400" />
                                        <span className="text-emerald-400">Copied!</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="size-3.5" />
                                        Copy
                                    </>
                                )}
                            </button>
                        </div>
                        <div className="rounded-xl border border-border/40 bg-background/70 overflow-hidden">
                            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-border/30 bg-card/30">
                                <span className="size-2.5 rounded-full bg-red-500/50" />
                                <span className="size-2.5 rounded-full bg-yellow-500/50" />
                                <span className="size-2.5 rounded-full bg-green-500/50" />
                                <span className="ml-2 text-xs text-muted-foreground font-mono">terminal</span>
                            </div>
                            <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-foreground/90 whitespace-pre">
                                <span className="text-muted-foreground select-none">$ </span>
                                {curlCommand}
                            </pre>
                        </div>
                    </div>

                    {/* Postman tip */}
                    <div className="rounded-lg border border-border/30 bg-card/20 px-4 py-3 space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">Postman Import</p>
                        <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                            <li>Open Postman → click <strong className="text-foreground">Import</strong></li>
                            <li>Choose <strong className="text-foreground">Raw text</strong> and paste the curl above</li>
                            <li>Hit <strong className="text-foreground">Continue</strong> → <strong className="text-foreground">Import</strong></li>
                            <li>The request will be pre-filled — just click <strong className="text-foreground">Send</strong></li>
                        </ol>
                    </div>

                    {/* Expected response */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground">Expected Response Shape</p>
                            <button
                                onClick={() => copy(`{\n  "completions": {\n    "choices": [{\n      "message": {\n        "content": "Hello! I can help you with..."\n      }\n    }]\n  },\n  "inputTokensConsumed": 12,\n  "outputTokensConsumed": 48\n}`, "response")}
                                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {copiedBlock === "response" ? (
                                    <CheckCircle2 className="size-3.5 text-emerald-400" />
                                ) : (
                                    <Copy className="size-3.5" />
                                )}
                            </button>
                        </div>
                        <div className="rounded-xl border border-border/40 bg-background/70 overflow-hidden">
                            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-border/30 bg-card/30">
                                <span className="size-2.5 rounded-full bg-red-500/50" />
                                <span className="size-2.5 rounded-full bg-yellow-500/50" />
                                <span className="size-2.5 rounded-full bg-green-500/50" />
                                <span className="ml-2 text-xs text-muted-foreground font-mono">response.json</span>
                            </div>
                            <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto">
                                <span className="text-muted-foreground">{"{\n"}</span>
                                <span className="text-blue-400">{"  \"completions\""}</span>
                                <span className="text-muted-foreground">{": {\n"}</span>
                                <span className="text-blue-400">{"    \"choices\""}</span>
                                <span className="text-muted-foreground">{": [{\n"}</span>
                                <span className="text-blue-400">{"      \"message\""}</span>
                                <span className="text-muted-foreground">{": {\n"}</span>
                                <span className="text-blue-400">{"        \"content\""}</span>
                                <span className="text-muted-foreground">{": "}</span>
                                <span className="text-emerald-400">{"\"Hello! I can help you with...\""}</span>
                                <span className="text-muted-foreground">{"\n      }\n    }]\n  },\n"}</span>
                                <span className="text-blue-400">{"  \"inputTokensConsumed\""}</span>
                                <span className="text-muted-foreground">{": "}</span>
                                <span className="text-orange-400">{"12"}</span>
                                <span className="text-muted-foreground">{",\n"}</span>
                                <span className="text-blue-400">{"  \"outputTokensConsumed\""}</span>
                                <span className="text-muted-foreground">{": "}</span>
                                <span className="text-orange-400">{"48"}</span>
                                <span className="text-muted-foreground">{"\n}"}</span>
                            </pre>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function ModelCard({
    model,
    companyStyle,
    onTest,
}: {
    model: Model;
    companyStyle: string;
    onTest: (model: Model) => void;
}) {
    const elysiaClient = useElysiaClient();
    const [copied, setCopied] = useState(false);

    const providersQuery = useQuery({
        queryKey: ["model-providers", model.id],
        queryFn: async () => {
            const response = await elysiaClient.models({ id: model.id }).providers.get();
            if (response.error) return null;
            return response.data;
        },
    });

    const providers = providersQuery.data?.providers ?? [];

    const copySlug = () => {
        navigator.clipboard.writeText(model.slug);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="rounded-xl border border-border/40 bg-card/20 p-4 hover:border-border/60 hover:bg-card/30 transition-all group flex flex-col">
            <div className="flex items-start justify-between mb-3">
                <div className={`size-7 rounded-md border flex items-center justify-center text-xs font-bold shrink-0 ${companyStyle}`}>
                    {model.company.name.charAt(0)}
                </div>
                {providers.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                        {providers.length} provider{providers.length !== 1 ? "s" : ""}
                    </span>
                )}
            </div>

            <p className="text-sm text-white font-semibold mb-1 leading-snug">{model.name}</p>

            <button
                onClick={copySlug}
                className="text-xs font-mono text-muted-foreground/60 hover:text-muted-foreground transition-colors truncate block w-full text-left mb-3"
                title="Click to copy slug"
            >
                {copied ? <span className="text-emerald-400">Copied!</span> : model.slug}
            </button>

            {providers.length > 0 && (
                <div className="pt-3 border-t border-border/30 space-y-1.5 mb-3">
                    {providers.slice(0, 2).map((p) => (
                        <div key={p.id} className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{p.providerName}</span>
                            <span className="tabular-nums text-muted-foreground/60">
                                {p.inputTokenCost}↑ {p.outputTokenCost}↓
                            </span>
                        </div>
                    ))}
                </div>
            )}

            <Button
                size="sm"
                variant="outline"
                className="w-full h-8 text-white text-xs mt-auto group-hover:opacity-100 transition-opacity border-border/40 hover:border-primary/40 hover:text-primary/50"
                onClick={() => onTest(model)}
            >
                <Terminal className="size-3.5" />
                Test with cURL
            </Button>
        </div>
    );
}

export function Models() {
    const elysiaClient = useElysiaClient();
    const [search, setSearch] = useState("");
    const [testModel, setTestModel] = useState<Model | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const modelsQuery = useQuery({
        queryKey: ["models"],
        queryFn: async () => {
            const response = await elysiaClient.models.get();
            if (response.error) throw new Error("Failed to fetch models");
            return response.data;
        },
    });

    const providersQuery = useQuery({
        queryKey: ["providers"],
        queryFn: async () => {
            const response = await elysiaClient.models.providers.get();
            if (response.error) return null;
            return response.data;
        },
    });

    const apiKeysQuery = useQuery({
        queryKey: ["api-keys"],
        queryFn: async () => {
            const response = await elysiaClient["api-keys"].get();
            if (response.error) return null;
            return response.data;
        },
    });

    const models = modelsQuery.data?.models ?? [];
    const apiKeys = apiKeysQuery.data?.apiKeys ?? [];

    const filtered = models.filter(
        (m) =>
            m.name.toLowerCase().includes(search.toLowerCase()) ||
            m.company.name.toLowerCase().includes(search.toLowerCase()) ||
            m.slug.toLowerCase().includes(search.toLowerCase())
    );

    const grouped = filtered.reduce<Record<string, typeof filtered>>((acc, model) => {
        const company = model.company.name;
        if (!acc[company]) acc[company] = [];
        acc[company].push(model);
        return acc;
    }, {});

    const handleTest = (model: Model) => {
        setTestModel(model);
        setDialogOpen(true);
    };

    return (
        <DashboardLayout>
            <div className="space-y-8">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl text-white font-bold tracking-tight">Models</h1>
                        <p className="text-muted-foreground text-xs mt-0.5">
                            {models.length} model{models.length !== 1 ? "s" : ""} available across{" "}
                            {providersQuery.data?.providers?.length ?? "—"} providers.
                        </p>
                    </div>
                </div>

                <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground/60" />
                    <Input
                        placeholder="Search models or companies..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 h-9 text-white bg-card/20 border-border/40"
                    />
                </div>

                {modelsQuery.isLoading ? (
                    <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm py-20">
                        <Loader2 className="size-4 animate-spin" />
                        Loading models...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20">
                        <Layers className="size-10 text-muted-foreground/20 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">
                            {search ? "No models match your search." : "No models available yet."}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {Object.entries(grouped).map(([company, companyModels]) => (
                            <div key={company}>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`size-7 rounded-lg border flex items-center justify-center text-xs font-bold ${getCompanyStyle(company)}`}>
                                        {company.charAt(0)}
                                    </div>
                                    <h2 className="text-sm text-white font-semibold">{company}</h2>
                                    <span className="text-xs text-muted-foreground">
                                        {companyModels.length} model{companyModels.length !== 1 ? "s" : ""}
                                    </span>
                                    <a
                                        href={companyModels[0]?.company.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-muted-foreground/40 hover:text-muted-foreground transition-colors ml-auto"
                                    >
                                        <ExternalLink className="size-3.5" />
                                    </a>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {companyModels.map((model) => (
                                        <ModelCard
                                            key={model.id}
                                            model={model}
                                            companyStyle={getCompanyStyle(company)}
                                            onTest={handleTest}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <CurlDialog
                model={testModel}
                apiKeys={apiKeys}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            />
        </DashboardLayout>
    );
}