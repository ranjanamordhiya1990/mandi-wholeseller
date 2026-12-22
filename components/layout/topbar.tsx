"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { labels } from "@/lib/i18n";

type TopbarProps = {
  name?: string | null;
  shopName?: string | null;
};

export function Topbar({ name, shopName }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 hidden h-16 items-center justify-between border-b bg-white/90 px-6 backdrop-blur lg:flex">
      <div>
        <p className="text-sm text-slate-500">{labels.welcome}</p>
        <p className="font-semibold text-slate-900">
          {name}
          {shopName ? ` · ${shopName}` : ""}
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => signOut({ callbackUrl: "/login" })}
      >
        <LogOut className="mr-2 h-4 w-4" />
        {labels.logout}
      </Button>
    </header>
  );
}
