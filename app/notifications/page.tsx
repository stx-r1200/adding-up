"use client";

import { useEffect, useState } from "react";
import { NotificationSettings } from "@/lib/types";

const EMPTY: NotificationSettings = {
  email: { enabled: false, address: "" },
  line: { enabled: false, token: "" },
  webPush: { enabled: false },
  conditions: { minScore: 50, rsiBelow: 30, requireGoldenCross: false },
};

export default function NotificationsPage() {
  const [settings, setSettings] = useState<NotificationSettings>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data) => setSettings(data))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    setSavedAt(null);
    try {
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      setSavedAt(new Date().toLocaleTimeString("ja-JP"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">読み込み中...</p>;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">通知設定</h1>
        <p className="mt-1 text-sm text-slate-500">
          アラート条件と通知先を設定します。ここでは設定の保存のみを行います（実際のメール／LINE／Web
          Push送信は別途、送信基盤の連携が必要です）。
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">アラート条件</h2>
        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between">
            <span>最小スコア（この点数以上で通知）</span>
            <input
              type="number"
              className="w-20 rounded border border-slate-300 px-2 py-1"
              value={settings.conditions.minScore}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  conditions: { ...s.conditions, minScore: Number(e.target.value) },
                }))
              }
            />
          </label>
          <label className="flex items-center justify-between">
            <span>RSI(14) がこの値以下</span>
            <input
              type="number"
              className="w-20 rounded border border-slate-300 px-2 py-1"
              value={settings.conditions.rsiBelow}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  conditions: { ...s.conditions, rsiBelow: Number(e.target.value) },
                }))
              }
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.conditions.requireGoldenCross}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  conditions: { ...s.conditions, requireGoldenCross: e.target.checked },
                }))
              }
            />
            ゴールデンクロス発生時のみ通知
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">通知先</h2>

        <ChannelBlock
          title="メール通知"
          enabled={settings.email.enabled}
          onToggle={(v) => setSettings((s) => ({ ...s, email: { ...s.email, enabled: v } }))}
        >
          <input
            type="email"
            placeholder="example@mail.com"
            className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
            value={settings.email.address}
            onChange={(e) => setSettings((s) => ({ ...s, email: { ...s.email, address: e.target.value } }))}
          />
        </ChannelBlock>

        <ChannelBlock
          title="LINE通知"
          enabled={settings.line.enabled}
          onToggle={(v) => setSettings((s) => ({ ...s, line: { ...s.line, enabled: v } }))}
        >
          <input
            type="text"
            placeholder="LINE Notify アクセストークン"
            className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
            value={settings.line.token}
            onChange={(e) => setSettings((s) => ({ ...s, line: { ...s.line, token: e.target.value } }))}
          />
        </ChannelBlock>

        <ChannelBlock
          title="Web Push通知"
          enabled={settings.webPush.enabled}
          onToggle={(v) => setSettings((s) => ({ ...s, webPush: { enabled: v } }))}
        >
          <p className="text-xs text-slate-400">ブラウザの通知許可が必要です（デモでは保存のみ）。</p>
        </ChannelBlock>
      </section>

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {saving ? "保存中..." : "設定を保存"}
        </button>
        {savedAt && <span className="text-xs text-buy">{savedAt} に保存しました</span>}
      </div>
    </div>
  );
}

function ChannelBlock({
  title,
  enabled,
  onToggle,
  children,
}: {
  title: string;
  enabled: boolean;
  onToggle: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-slate-100 p-3">
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} />
        {title}
      </label>
      {enabled && <div className="mt-2 pl-6">{children}</div>}
    </div>
  );
}
