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
  LogOut,
  Smartphone,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useState } from "react";

const navItems = [
  { href: "/admin/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/transactions", label: "New Repair", icon: Receipt },
  { href: "/admin/scratch", label: "Scratch Cards", icon: Ticket },
  { href: "/admin/gifts", label: "Gifts", icon: Gift },
  { href: "/admin/redemptions", label: "Redemptions", icon: ClipboardList },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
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
        "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all",
        isActive
          ? "bg-white text-purple-700 shadow-md"
          : "text-white/80 hover:bg-white/10 hover:text-white"
      )}
    >
      <Icon className="w-5 h-5" />
      {label}
    </Link>
  );
}

export default function AdminSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("admin_session");
    window.location.href = "/login";
  };

  const navLinks = (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {navItems.map((item) => (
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

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-700 to-blue-700 shadow-lg">
        <div className="flex items-center gap-2">
          <Smartphone className="w-6 h-6 text-white" />
          <span className="text-white font-bold text-lg">QuickFix</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="text-white hover:bg-white/10 p-2 rounded-lg"
        >
          <Menu className="w-6 h-6" />
        </button>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="p-0 w-72 bg-gradient-to-b from-purple-700 to-blue-700 border-none">
            <div className="flex flex-col h-full px-3 py-4">
              <div className="flex items-center gap-3 px-3 mb-6">
                <Smartphone className="w-8 h-8 text-white" />
                <span className="text-white font-bold text-xl">QuickFix</span>
              </div>
              {navLinks}
              <Button
                onClick={handleLogout}
                variant="ghost"
                className="mx-3 mt-auto text-white hover:bg-white/10 justify-start gap-3"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-gradient-to-b from-purple-700 to-blue-700 z-40 shadow-xl">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <Smartphone className="w-8 h-8 text-white" />
          <div>
            <h1 className="text-white font-bold text-xl leading-tight">QuickFix</h1>
            <p className="text-white/60 text-xs">Loyalty Admin</p>
          </div>
        </div>
        {navLinks}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-white/80 hover:bg-white/10 hover:text-white transition-all w-full"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
