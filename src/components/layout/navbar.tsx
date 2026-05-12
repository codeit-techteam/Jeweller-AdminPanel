"use client";

import { Bell, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";

export function Navbar() {
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    clearAuth();
    toast.success("Logged out successfully");
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/85 px-6 backdrop-blur">
      <h1 className="text-sm font-medium text-slate-200">Jewellery Marketplace Admin</h1>
      <div className="flex items-center gap-3">
        <button className="rounded-md border border-slate-700 p-2 text-slate-300 hover:bg-slate-800">
          <Bell className="h-4 w-4" />
        </button>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </header>
  );
}
