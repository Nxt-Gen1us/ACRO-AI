import { useState, useEffect } from "react";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";

const DiagnosticPage = () => {
  const [results, setResults] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runDiagnostics = async () => {
      const checks: any = {};

      // Check Node.js API
      try {
        const res = await fetch("http://localhost:3001/api/health");
        const data = await res.json();
        checks.nodeApi = { status: "ok", data };
      } catch (e: any) {
        checks.nodeApi = { status: "error", error: e.message };
      }

      // Check FastAPI
      try {
        const res = await fetch("http://localhost:8000/api/v1/health");
        const data = await res.json();
        checks.fastApi = { status: "ok", data };
      } catch (e: any) {
        checks.fastApi = { status: "error", error: e.message };
      }

      // Check Candidates endpoint
      try {
        const res = await fetch("http://localhost:3001/api/candidates");
        const data = await res.json();
        checks.candidates = { status: "ok", count: data.length, data: data.slice(0, 3) };
      } catch (e: any) {
        checks.candidates = { status: "error", error: e.message };
      }

      // Check Jobs endpoint
      try {
        const res = await fetch("http://localhost:3001/api/jobs");
        const data = await res.json();
        checks.jobs = { status: "ok", count: data.length, data: data.slice(0, 3) };
      } catch (e: any) {
        checks.jobs = { status: "error", error: e.message };
      }

      // Check Matches endpoint
      try {
        const res = await fetch("http://localhost:3001/api/matches");
        const data = await res.json();
        checks.matches = { status: "ok", count: data.length, data: data.slice(0, 3) };
      } catch (e: any) {
        checks.matches = { status: "error", error: e.message };
      }

      setResults(checks);
      setLoading(false);
    };

    runDiagnostics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Running diagnostics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-display font-black text-4xl uppercase tracking-tight text-foreground mb-8">
          SYSTEM <span className="text-primary">DIAGNOSTICS</span>
        </h1>

        <div className="space-y-4">
          {Object.entries(results).map(([key, value]: [string, any]) => (
            <div key={key} className="border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                {value.status === "ok" ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
                <h2 className="font-display font-bold text-lg uppercase tracking-tight text-foreground">
                  {key.replace(/([A-Z])/g, " $1").toUpperCase()}
                </h2>
              </div>

              {value.status === "ok" ? (
                <div>
                  {value.count !== undefined && (
                    <p className="text-foreground text-sm mb-2">
                      Found: <span className="text-primary font-bold">{value.count}</span> items
                    </p>
                  )}
                  <pre className="bg-secondary p-4 text-xs text-foreground overflow-x-auto">
                    {JSON.stringify(value.data, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="bg-red-500/10 border border-red-500/30 p-4">
                  <p className="text-red-400 text-sm">{value.error}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 border border-yellow-500/30 bg-yellow-500/5 p-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-yellow-400" />
            <span className="label-caps text-yellow-400 text-[11px]">Troubleshooting</span>
          </div>
          <ul className="text-foreground text-sm space-y-2">
            <li>• If Node.js API fails: Run <code className="bg-secondary px-2 py-1">node server/index.js</code></li>
            <li>• If FastAPI fails: Run <code className="bg-secondary px-2 py-1">cd ai-backend && python -m uvicorn main:app --reload --port 8000</code></li>
            <li>• If Candidates is 0: Upload resumes via /orchestrated</li>
            <li>• If Jobs is 0: Run <code className="bg-secondary px-2 py-1">psql -d talentmatch -f server/seed.sql</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DiagnosticPage;
