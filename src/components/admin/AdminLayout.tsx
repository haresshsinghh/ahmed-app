"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Receipt,
  Star,
  Ticket,
  Gift,
  ClipboardList,
  BarChart3,
  Menu,
  X,
  LogOut,
  Smartphone,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useSession } from "next-auth/react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/transactions", label: "New Transaction", icon: Receipt },
  { href: "/admin/points", label: "Points", icon: Star },
  { href: "/admin/scratch", label: "Scratch Cards", icon: Ticket },
  { href: "/admin/gifts", label: "Gifts", icon: Gift },
  { href: "/admin/redemptions", label: "Redemptions", icon: ClipboardList },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
];

function NavItem({
  href,
  label,
  icon: Icon,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + "/");

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? "bg-white/20 text-white"
          : "text-white/70 hover:bg-white/10 hover:text-white"
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </Link>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-gradient-to-b from-purple-700 to-blue-700 shadow-xl transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-8">
            <Link href="/admin/dashboard" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-sm">QuickFix</div>
                <div className="text-white/70 text-xs">Loyalty Panel</div>
              </div>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white">
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                onClick={() => setSidebarOpen(false)}
              />
            ))}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="bg-white/10 rounded-xl p-3 mb-3">
            <div className="flex items-center gap-2">
              <Smartphone size={16} className="text-white/80" />
              <span className="text-white/90 text-xs font-medium truncate">{(session?.user as any)?.name || "Shop Admin"}</span>
            </div>
            <p className="text-white/50 text-xs mt-1">{(session?.user as any)?.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-2 text-white/70 hover:text-white text-sm px-3 py-2 w-full"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 sm:px-8 h-16">
            <div className="flex items-center gap-4">
              <Button onClick={() => setSidebarOpen(true)} variant="ghost" size="icon" className="lg:hidden">
                <Menu size={20} />
              </Button>
              <h1 className="text-lg font-semibold text-gray-900">
                {navItems.find(item => pathname === item.href || pathname.startsWith(item.href + "/"))?.label || "Dashboard"}
              </h1>
            </div>
            <div className="text-sm text-gray-500">
              {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
