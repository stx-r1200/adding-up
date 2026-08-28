import Link from "next/link";

const LINKS = [
  { href: "/", label: "ダッシュボード" },
  { href: "/screener", label: "スクリーナー" },
  { href: "/notifications", label: "通知設定" },
];

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-slate-900">
          株価シグナル検知
        </Link>
        <nav className="flex gap-4 text-sm font-medium text-slate-600">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-slate-900">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
