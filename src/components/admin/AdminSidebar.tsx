"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Receipt,
  Ticket,
  Gift,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  Store,
  Menu,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useState } from "react";
import { useSession } from "next-auth/react";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/admin/clients",
    label: "Clients",
    icon: Building2,
    superAdminOnly: true,
  },
  {
    href: "/admin/customers",
    label: "Customers",
    icon: Users,
    shopAdminOnly: true,
  },
  { href: "/admin/transactions", label: "New Transaction", icon: Receipt },
  { href: "/admin/scratch", label: "Scratch Cards", icon: Ticket },
  { href: "/admin/gifts", label: "Gifts & Rewards", icon: Gift },
  { href: "/admin/redemptions", label: "Gift Requests", icon: ClipboardList },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavLink({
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
      className={cn(
        "relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
        isActive
          ? "bg-[#F1EBFF] text-[#7047EB] font-semibold"
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
      )}
    >
      {isActive && (
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#7047EB]" />
      )}
      <Icon className={cn("w-5 h-5 transition-colors", isActive ? "text-[#7047EB]" : "text-gray-400")} />
      <span className={cn("transition-colors", isActive ? "text-[#7047EB]" : "")}>{label}</span>
    </Link>
  );
}

export default function AdminSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const isSuperAdmin = session?.user?.role === "super_admin";

  const visibleNavItems = navItems.filter((item) => {
    if (item.superAdminOnly && !isSuperAdmin) return false;
    if (item.shopAdminOnly && isSuperAdmin) return false;
    return true;
  });

  const handleLogout = () => {
    localStorage.removeItem("admin_session");
    window.location.href = "/login";
  };

  const navLinks = (
    <nav className="flex-1 px-3 py-4 space-y-0.5">
      {visibleNavItems.map((item) => (
        <NavLink
          key={item.href}
          href={item.href}
          label={item.label}
          icon={item.icon}
          onClick={() => setMobileOpen(false)}
        />
      ))}
    </nav>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo Area */}
      <Link
        href="/admin/dashboard"
        className="flex items-center gap-3 px-5 py-5 hover:opacity-90 transition-opacity"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7047EB] to-[#3B82F6] flex items-center justify-center flex-shrink-0">
          <Store className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-gray-900 font-bold text-xl leading-tight">Guppshup</h1>
          <p className="text-gray-400 text-[11px] leading-tight">Loyalty Manager</p>
        </div>
      </Link>

      {/* Navigation */}
      {navLinks}

      {/* Logout */}
      <div className="p-3 mt-auto">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all w-full"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7047EB] to-[#3B82F6] flex items-center justify-center">
            <Store className="w-4 h-4 text-white" />
          </div>
          <span className="text-gray-900 font-bold text-lg">Guppshup</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-72 bg-white border-gray-100">
          {sidebarContent}
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white z-40 border-r border-gray-100 shadow-sm">
        {sidebarContent}
      </aside>
    </>
  );
}
