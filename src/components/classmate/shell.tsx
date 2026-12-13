import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  CalendarCheck,
  Wallet,
  BookOpen,
  ChartNoAxesCombined,
  Crown,
  Settings,
  LogOut,
  ArrowUpRight,
  ChevronDown,
  CalendarDays,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
const navigation = [
  { name: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { name: "Students", to: "/students", icon: Users },
  { name: "Attendance", to: "/attendance", icon: CalendarCheck },
  { name: "Fees", to: "/fees", icon: Wallet },
  { name: "Academic Performance", to: "/academic", icon: BookOpen },
  { name: "Reports", to: "/reports", icon: ChartNoAxesCombined },
  { name: "Subscription", to: "/subscription", icon: Crown },
  { name: "Settings", to: "/settings", icon: Settings },
] as const;
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <GraduationCap size={23} />
      </span>
      <span>
        ClassMate<small>.</small>
      </span>
    </div>
  );
}
export function AppShell({
  children,
  name = "Teacher",
  className = "My Tuition Class",
  demo = false,
}: {
  children: ReactNode;
  name?: string;
  className?: string;
  demo?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  const active =
    pathname === "/"
      ? "Dashboard"
      : (navigation.find((n) => n.to === pathname)?.name ?? "ClassMate");
  return (
    <div className="app-shell">
      {open && <div className="menu-scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Brand />
        <div className="side-label">Workspace</div>
        <nav className="side-nav">
          {navigation.slice(0, 6).map((n) => (
            <Link
              key={n.name}
              to={n.to}
              className={`nav-item ${active === n.name ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <n.icon size={18} />
              {n.name}
            </Link>
          ))}
        </nav>
        <div className="side-label">Manage</div>
        <nav className="side-nav">
          {navigation.slice(6).map((n) => (
            <Link
              key={n.name}
              to={n.to}
              className={`nav-item ${active === n.name ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <n.icon size={18} />
              {n.name}
            </Link>
          ))}
        </nav>
        <div className="side-bottom">
          <div className="plan-callout">
            <div className="flex items-center gap-2 text-primary font-semibold text-xs">
              <Crown size={16} /> A little more room to grow
            </div>
            <p>
              Explore a plan that fits your
              <br />
              growing tuition class.
            </p>
            <Button asChild size="sm" className="w-full">
              <Link to="/subscription">
                Explore plans <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground"
            onClick={() => (demo ? navigate({ to: "/auth" }) : logout())}
          >
            <LogOut />
            {demo ? "Sign in" : "Logout"}
          </Button>
          <div className="profile-chip">
            <span className="avatar">{name.slice(0, 1)}</span>
            <div className="min-w-0 flex-1">
              <strong className="block truncate">{name}</strong>
              <p className="truncate">{className}</p>
            </div>
            <Button asChild variant="ghost" size="icon" title="Teacher settings">
              <Link to="/settings">
                <ChevronDown size={15} />
              </Link>
            </Button>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="flex gap-3 items-center">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
            <span className="topbar-title">{active}</span>
          </div>
          <div className="topbar-tools">
            <span className="date-label">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            <div className="h-6 border-l border-border hidden sm:block" />
            <Button asChild variant="ghost" size="sm">
              <Link to={demo ? "/auth" : "/settings"}>
                <span className="avatar small">{name.slice(0, 1)}</span>
                <span className="hidden sm:inline">{demo ? "Demo workspace" : className}</span>
                <ChevronDown size={14} />
              </Link>
            </Button>
          </div>
        </header>
        <main className="page-content">
          {children}
          <footer className="page-footer">
            <span>© {new Date().getFullYear()} ClassMate. Made for better teaching.</span>
            <span>A little less admin. A lot more teaching.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
