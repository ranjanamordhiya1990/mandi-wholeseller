"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  IndianRupee,
  Package,
  Users,
  FileText,
  Wallet,
  BookOpen,
  BarChart3,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/dashboard", label: labels.dashboard, icon: LayoutDashboard },
  { href: "/prices", label: labels.prices, icon: IndianRupee },
  { href: "/products", label: labels.products, icon: Package },
  { href: "/retailers", label: labels.retailers, icon: Users },
  { href: "/bills", label: labels.bills, icon: FileText },
  { href: "/payments", label: labels.payments, icon: Wallet },
  { href: "/ledger", label: labels.ledger, icon: BookOpen },
  { href: "/reports", label: labels.reports, icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const Nav = (
    <nav className="flex flex-col gap-1 p-3">
      {navItems.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-emerald-700 text-white"
                : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="leading-tight">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-white px-4 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
        <span className="font-semibold text-emerald-800">{labels.appName}</span>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 border-r bg-white transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="hidden h-16 items-center border-b px-5 lg:flex">
          <div>
            <p className="text-lg font-bold text-emerald-800">{labels.appName}</p>
            <p className="text-xs text-slate-500">{labels.appTagline}</p>
          </div>
        </div>
        {Nav}
      </aside>
    </>
  );
}
