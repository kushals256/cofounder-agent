import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  MessageSquare,
  ListTodo,
  BookOpen,
  BarChart2,
  Settings,
  Zap,
  RefreshCw,
} from "lucide-react";

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/chat", icon: MessageSquare, label: "Co-Founder" },
  { href: "/roadmap", icon: ListTodo, label: "Roadmap" },
  { href: "/decisions", icon: BookOpen, label: "Decisions" },
  { href: "/metrics", icon: BarChart2, label: "Metrics" },
  { href: "/weekly", icon: RefreshCw, label: "Weekly Review" },
  { href: "/setup", icon: Settings, label: "Setup" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-full" style={{ background: "#0a0a0b" }}>
      {/* Sidebar */}
      <aside
        className="flex flex-col"
        style={{
          width: 220,
          minWidth: 220,
          background: "#0d0d0f",
          borderRight: "1px solid #1c1c1f",
          padding: "24px 0",
        }}
      >
        {/* Logo */}
        <div style={{ padding: "0 20px 28px" }}>
          <div className="flex items-center gap-2">
            <div
              style={{
                width: 28,
                height: 28,
                background: "#e4ff4b",
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Zap size={14} color="#0a0a0b" strokeWidth={2.5} />
            </div>
            <span
              style={{
                fontFamily: "Syne, sans-serif",
                fontWeight: 700,
                fontSize: 15,
                color: "#fafafa",
                letterSpacing: "-0.01em",
              }}
            >
              CoFounder
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1" style={{ padding: "0 10px", flex: 1 }}>
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = location === href || (href !== "/" && location.startsWith(href));
            return (
              <Link key={href} href={href}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 12px",
                    borderRadius: 6,
                    cursor: "pointer",
                    background: active ? "#18181b" : "transparent",
                    color: active ? "#fafafa" : "#52525b",
                    fontFamily: "DM Sans, sans-serif",
                    fontSize: 13.5,
                    fontWeight: active ? 500 : 400,
                    transition: "all 0.15s ease",
                    borderLeft: active ? "2px solid #e4ff4b" : "2px solid transparent",
                    marginLeft: 2,
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.color = "#a1a1aa";
                      (e.currentTarget as HTMLElement).style.background = "#111113";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.color = "#52525b";
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }
                  }}
                >
                  <Icon size={15} />
                  {label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom badge */}
        <div style={{ padding: "16px 20px 0" }}>
          <div
            style={{
              padding: "10px 12px",
              background: "#111113",
              border: "1px solid #1c1c1f",
              borderRadius: 6,
            }}
          >
            <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.08em", marginBottom: 4 }}>
              STATUS
            </div>
            <div className="flex items-center gap-2">
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#22c55e",
                  boxShadow: "0 0 6px #22c55e88",
                }}
              />
              <span style={{ fontSize: 12, color: "#a1a1aa" }}>Agent active</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex flex-col flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
