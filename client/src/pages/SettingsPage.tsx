import { FormEvent, useEffect, useState } from "react";
import { apiFetch } from "../lib/api";
import { AlertRules, NotificationSettings, Profile } from "../types";
import { AppShell } from "../components/AppShell";

interface SettingsResponse {
  notificationSettings: NotificationSettings;
  profile: Profile;
}

interface RulesResponse {
  rules: AlertRules;
}

export function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [notif, setNotif] = useState<NotificationSettings | null>(null);
  const [rules, setRules] = useState<AlertRules | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingRules, setSavingRules] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([apiFetch<SettingsResponse>("/api/settings"), apiFetch<RulesResponse>("/api/alerts/rules")])
      .then(([settingsRes, rulesRes]) => {
        setProfile(settingsRes.profile);
        setNotif(settingsRes.notificationSettings);
        setRules(rulesRes.rules);
      })
      .finally(() => setLoading(false));
  }, []);

  function flashMessage(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(null), 2500);
  }

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    if (!profile || !notif) return;
    setSavingProfile(true);
    try {
      const res = await apiFetch<SettingsResponse>("/api/settings", {
        method: "PATCH",
        body: JSON.stringify({ profile, notificationSettings: notif }),
      });
      setProfile(res.profile);
      setNotif(res.notificationSettings);
      flashMessage("保存しました。");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleRulesSubmit(e: FormEvent) {
    e.preventDefault();
    if (!rules) return;
    setSavingRules(true);
    try {
      const res = await apiFetch<RulesResponse>("/api/alerts/rules", {
        method: "PATCH",
        body: JSON.stringify(rules),
      });
      setRules(res.rules);
      flashMessage("検知ルールを保存しました。");
    } finally {
      setSavingRules(false);
    }
  }

  if (loading || !profile || !notif || !rules) {
    return (
      <AppShell>
        <section className="mt-6">
          <p className="text-sm text-muted">読み込み中...</p>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="mt-6 max-w-2xl space-y-6 mb-10">
        <h1 className="text-xl font-bold text-ink">設定</h1>

        {message && (
          <div className="bg-emerald-50 text-emerald-700 text-sm px-4 py-2 rounded-lg border border-emerald-200">
            {message}
          </div>
        )}

        <form onSubmit={handleRulesSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h2 className="text-sm font-semibold text-ink">検知ルール</h2>

          <div>
            <label className="text-xs text-muted block mb-1">
              金額の異常判定しきい値（zスコア）: {rules.amountZScoreThreshold.toFixed(1)}
            </label>
            <input
              type="range"
              min={1}
              max={5}
              step={0.1}
              value={rules.amountZScoreThreshold}
              onChange={(e) => setRules({ ...rules, amountZScoreThreshold: Number(e.target.value) })}
              className="w-full accent-primary"
            />
            <p className="text-xs text-muted mt-1">値が小さいほど、より多くの購入が「異常」として検知されやすくなります。</p>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <p className="text-sm text-ink font-medium">深夜時間帯の検知</p>
              <p className="text-xs text-muted">普段と異なる時間帯の購入を検知します。</p>
            </div>
            <input
              type="checkbox"
              checked={rules.nightHourEnabled}
              onChange={(e) => setRules({ ...rules, nightHourEnabled: e.target.checked })}
              className="w-4 h-4 accent-primary"
            />
          </div>

          {rules.nightHourEnabled && (
            <div className="grid grid-cols-2 gap-3 pl-2">
              <div>
                <label className="text-xs text-muted block mb-1">開始時刻</label>
                <select
                  value={rules.nightHourStart}
                  onChange={(e) => setRules({ ...rules, nightHourStart: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {h}時
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">終了時刻</label>
                <select
                  value={rules.nightHourEnd}
                  onChange={(e) => setRules({ ...rules, nightHourEnd: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {h}時
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <p className="text-sm text-ink font-medium">新規カテゴリの検知</p>
              <p className="text-xs text-muted">初めて利用するカテゴリの購入を検知します。</p>
            </div>
            <input
              type="checkbox"
              checked={rules.newCategoryEnabled}
              onChange={(e) => setRules({ ...rules, newCategoryEnabled: e.target.checked })}
              className="w-4 h-4 accent-primary"
            />
          </div>

          <button
            type="submit"
            disabled={savingRules}
            className="text-sm px-4 py-2 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
          >
            {savingRules ? "保存中..." : "検知ルールを保存"}
          </button>
        </form>

        <form onSubmit={handleProfileSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h2 className="text-sm font-semibold text-ink">プロフィール・通知</h2>

          <div>
            <label className="text-xs text-muted block mb-1">氏名</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted block mb-1">メールアドレス</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <p className="text-sm text-ink font-medium">メールアラート</p>
              <p className="text-xs text-muted">異常を検知した際にメールで通知します（デモ環境では送信されません）。</p>
            </div>
            <input
              type="checkbox"
              checked={notif.emailAlert}
              onChange={(e) => setNotif({ ...notif, emailAlert: e.target.checked })}
              className="w-4 h-4 accent-primary"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ink font-medium">重大なアラートのみ通知</p>
              <p className="text-xs text-muted">重大度が「重大」のアラートのみ通知します。</p>
            </div>
            <input
              type="checkbox"
              checked={notif.highSeverityOnly}
              onChange={(e) => setNotif({ ...notif, highSeverityOnly: e.target.checked })}
              className="w-4 h-4 accent-primary"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="text-sm px-4 py-2 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
          >
            {savingProfile ? "保存中..." : "プロフィールを保存"}
          </button>
        </form>
      </section>
    </AppShell>
  );
}
