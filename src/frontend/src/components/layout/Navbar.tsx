import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link } from "@tanstack/react-router";
import {
  Bike,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const NAV_LINKS = [
  { label: "Find Bikes", href: "#find-bikes" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

function scrollTo(id: string) {
  const el = document.querySelector(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

export function Navbar() {
  const { user, isAuthenticated, isAdmin, openAuthModal, logout } =
    useAppStore();
  const { clear } = useInternetIdentity();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handleLogout = useCallback(() => {
    clear();
    logout();
  }, [clear, logout]);

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-card/95 backdrop-blur-md shadow-subtle border-b border-border"
          : "bg-transparent",
      )}
      data-ocid="navbar"
    >
      <div className="container flex items-center justify-between h-16 px-4 md:px-6">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group"
          aria-label="VeloCity Bikes Home"
        >
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-subtle group-hover:scale-105 transition-smooth">
            <Bike className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold text-foreground tracking-tight">
            Velo<span className="text-gradient">City</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => scrollTo(link.href)}
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-smooth"
              data-ocid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right: Auth */}
        <div className="hidden md:flex items-center gap-2">
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-muted/60 transition-smooth"
                  data-ocid="user-menu-trigger"
                >
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                    {initials}
                  </div>
                  <span className="text-sm font-medium text-foreground max-w-[120px] truncate">
                    {user.fullName}
                  </span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2"
                    data-ocid="nav-dashboard"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link
                      to="/admin"
                      className="flex items-center gap-2"
                      data-ocid="nav-admin"
                    >
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-destructive"
                  data-ocid="btn-logout"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openAuthModal("login")}
                data-ocid="btn-login"
              >
                Log In
              </Button>
              <Button
                size="sm"
                onClick={() => openAuthModal("register")}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                data-ocid="btn-signup"
              >
                Sign Up
              </Button>
            </>
          )}
        </div>

        {/* Mobile: hamburger */}
        <button
          type="button"
          className="md:hidden p-2 rounded-lg hover:bg-muted/60 transition-smooth"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          data-ocid="btn-mobile-menu"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          className="md:hidden bg-card/98 backdrop-blur-md border-b border-border animate-slideUp"
          data-ocid="mobile-nav"
        >
          <div className="container px-4 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => {
                  scrollTo(link.href);
                  setMobileOpen(false);
                }}
                className="w-full text-left px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/60 rounded-lg transition-smooth"
              >
                {link.label}
              </button>
            ))}
            <div className="border-t border-border pt-3 mt-2 flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 px-4 py-3 text-sm font-medium hover:bg-muted/60 rounded-lg transition-smooth"
                    onClick={() => setMobileOpen(false)}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-smooth"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={() => {
                      openAuthModal("login");
                      setMobileOpen(false);
                    }}
                    data-ocid="mobile-btn-login"
                  >
                    Log In
                  </Button>
                  <Button
                    className="w-full bg-primary text-primary-foreground"
                    onClick={() => {
                      openAuthModal("register");
                      setMobileOpen(false);
                    }}
                    data-ocid="mobile-btn-signup"
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
