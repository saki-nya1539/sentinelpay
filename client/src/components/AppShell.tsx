import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiFetch, clearToken } from "../lib/api";
import { Profile } from "../types";

const NAV_ITEMS = [
  { href: "/", label: "ダッシュボード" },
  { href: "/alerts", label: "アラート一覧" },
  { href: "/settings", label: "設定" },
];

interface Props {
  children: React.ReactNode;
  dataSourceBadge?: { source: "api" | "mock" };
}

export function AppShell({ children, dataSourceBadge }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    apiFetch<{ profile: Profile }>("/api/settings")
      .then((res) => setProfile(res.profile))
      .catch(() => {});
  }, []);

  async function handleLogout() {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ログアウトAPIが失敗しても、ローカルのトークンは必ずクリアする
    }
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="bg-ink text-white h-16 flex items-center px-6 justify-between">
        <div className="flex items-center gap-3">
          <span className="w-3.5 h-3.5 rounded-full bg-primary inline-block" />
          <span className="text-lg font-bold">SentinelPay</span>
          {dataSourceBadge && (
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                dataSourceBadge.source === "api"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-amber-500/20 text-amber-300"
              }`}
              title={
                dataSourceBadge.source === "api"
                  ? "実APIから取得中"
                  : "モックデータで動作中（.env.localに接続情報未設定）"
              }
            >
              {dataSourceBadge.source === "api" ? "● 実API接続中" : "● モックデータ"}
            </span>
          )}
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.href === "/" ? location.pathname === "/" : location.pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                  active ? "bg-white/15 text-white font-semibold" : "text-gray-300 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-300 hidden sm:inline">{profile?.name ?? "..."} さん</span>
          <button
            onClick={handleLogout}
            className="text-xs px-3 py-1.5 rounded-lg border border-white/20 text-gray-200 hover:bg-white/10"
          >
            ログアウト
          </button>
        </div>
      </header>

      <nav className="md:hidden flex items-center gap-1 px-4 py-2 bg-white border-b border-gray-200 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? location.pathname === "/" : location.pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`text-xs px-3 py-1.5 rounded-lg whitespace-nowrap ${
                active ? "bg-primary/10 text-primary font-semibold" : "text-muted"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="max-w-6xl mx-auto px-6">{children}</div>
    </div>
  );
}
