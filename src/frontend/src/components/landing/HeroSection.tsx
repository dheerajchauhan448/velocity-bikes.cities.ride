import { useCountUp } from "@/hooks/useCountUp";
import { useAppStore } from "@/store/appStore";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const CITIES = ["Chandigarh", "Panchkula", "Mohali"];

const STATS = [
  { label: "Cities", target: 3, suffix: "" },
  { label: "Stations", target: 40, suffix: "" },
  { label: "Bikes", target: 776, suffix: "" },
  { label: "Total Rides", target: 12500, suffix: "+" },
];

function StatItem({
  label,
  target,
  suffix,
  started,
}: {
  label: string;
  target: number;
  suffix: string;
  started: boolean;
}) {
  const count = useCountUp(target, 2000, started);
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-display text-3xl md:text-4xl font-bold text-foreground">
        {count.toLocaleString()}
        {suffix}
      </span>
      <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">
        {label}
      </span>
    </div>
  );
}

function RippleButton({
  children,
  onClick,
  className,
  variant = "primary",
  "data-ocid": dataOcid,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: "primary" | "outline";
  "data-ocid"?: string;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ripple = document.createElement("span");
    ripple.className = "ripple-circle";
    ripple.style.cssText = `left:${x}px;top:${y}px;width:10px;height:10px;margin-left:-5px;margin-top:-5px;`;
    btn.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
    onClick?.();
  };

  const base =
    "ripple-btn inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold transition-smooth";
  const variants = {
    primary:
      "bg-primary text-primary-foreground hover:bg-primary/90 shadow-elevated hover:shadow-lg hover:-translate-y-0.5",
    outline:
      "border-2 border-primary text-primary hover:bg-primary/10 hover:-translate-y-0.5",
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      className={`${base} ${variants[variant]} ${className ?? ""}`}
      data-ocid={dataOcid}
    >
      {children}
    </button>
  );
}

export function HeroSection() {
  const { openAuthModal } = useAppStore();
  const [cityIndex, setCityIndex] = useState(0);
  const [cityVisible, setCityVisible] = useState(true);
  const [statsStarted, setStatsStarted] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  // Rotate cities every 3s
  useEffect(() => {
    const interval = setInterval(() => {
      setCityVisible(false);
      setTimeout(() => {
        setCityIndex((i) => (i + 1) % CITIES.length);
        setCityVisible(true);
      }, 300);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Trigger countUp when stats enter view
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scrollToFindBikes = () => {
    document
      .querySelector("#find-bikes")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col overflow-hidden bg-gradient-animated"
    >
      {/* Dot grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, oklch(0.54 0.15 142 / 0.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Radial blob 1 */}
      <div
        className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.65 0.17 142 / 0.18) 0%, transparent 70%)",
        }}
      />
      {/* Radial blob 2 */}
      <div
        className="absolute bottom-[10%] left-[-8%] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.54 0.15 142 / 0.12) 0%, transparent 70%)",
        }}
      />

      {/* Main content */}
      <div className="relative flex-1 flex items-center pt-20 pb-4">
        <div className="container px-4 md:px-8 mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text content */}
          <div className="space-y-6">
            {/* Live city badge */}
            <div
              className="inline-flex items-center gap-2 bg-card border border-border text-sm font-medium px-4 py-2 rounded-full shadow-sm animate-fadeUp"
              style={{ animationDelay: "0ms" }}
            >
              <span className="w-2 h-2 rounded-full bg-primary animate-blink" />
              <span
                className="transition-all duration-300 text-foreground"
                style={{ opacity: cityVisible ? 1 : 0 }}
              >
                Live in{" "}
                <span className="text-primary font-semibold">
                  {CITIES[cityIndex]}
                </span>
              </span>
            </div>

            {/* Headline */}
            <h1
              className="font-display leading-[1.05] tracking-tight animate-fadeUp"
              style={{
                fontSize: "clamp(2.4rem, 6vw, 5rem)",
                animationDelay: "100ms",
              }}
            >
              Smart Bikes for <span className="text-gradient">Tri-City</span>
              <br />
              Commuters
            </h1>

            {/* Sub-headline */}
            <p
              className="text-muted-foreground max-w-md animate-fadeUp font-body"
              style={{
                fontSize: "clamp(1rem, 2vw, 1.2rem)",
                animationDelay: "200ms",
                lineHeight: "1.7",
              }}
            >
              Eco-friendly, real-time bike sharing across Chandigarh, Panchkula
              &amp; Mohali. Book in seconds, ride instantly.
            </p>

            {/* CTAs */}
            <div
              className="flex flex-col sm:flex-row gap-3 animate-fadeUp"
              style={{ animationDelay: "300ms" }}
            >
              <RippleButton
                onClick={scrollToFindBikes}
                data-ocid="hero-cta-find-bikes"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                Find Bikes Near Me
              </RippleButton>
              <RippleButton
                variant="outline"
                onClick={() => openAuthModal("register")}
                data-ocid="hero-cta-book-pay"
              >
                Book &amp; Pay →
              </RippleButton>
            </div>

            {/* Trust badges */}
            <div
              className="flex flex-wrap gap-4 animate-fadeUp"
              style={{ animationDelay: "400ms" }}
            >
              {[
                "🌱 Carbon Neutral",
                "🔒 Secure Payments",
                "⚡ Instant Unlock",
              ].map((badge) => (
                <span
                  key={badge}
                  className="text-xs text-muted-foreground bg-muted/60 px-3 py-1 rounded-full border border-border"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Right: Animated bike SVG */}
          <div
            className="flex items-center justify-center animate-fadeUp"
            style={{ animationDelay: "200ms" }}
          >
            <div className="animate-float relative">
              {/* Glow ring */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse, oklch(0.65 0.17 142 / 0.25) 0%, transparent 70%)",
                  transform: "scale(1.3)",
                }}
              />
              <svg
                viewBox="0 0 520 420"
                className="w-full max-w-[520px]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="VeloCity electric bike illustration"
                role="img"
              >
                {/* Background circle */}
                <circle
                  cx="260"
                  cy="210"
                  r="190"
                  fill="oklch(0.93 0.04 142 / 0.3)"
                />

                {/* Road shadow */}
                <ellipse
                  cx="260"
                  cy="370"
                  rx="180"
                  ry="14"
                  fill="oklch(0.54 0.15 142 / 0.08)"
                />

                {/* Rear wheel */}
                <circle
                  cx="140"
                  cy="300"
                  r="80"
                  stroke="oklch(0.2 0.06 142)"
                  strokeWidth="8"
                  fill="oklch(0.97 0.015 142)"
                />
                <circle
                  cx="140"
                  cy="300"
                  r="60"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="4"
                  fill="none"
                  strokeOpacity="0.3"
                />
                <circle cx="140" cy="300" r="10" fill="oklch(0.54 0.15 142)" />
                {/* Rear spokes */}
                {[0, 45, 90, 135].map((angle) => (
                  <line
                    key={angle}
                    x1={140 + 10 * Math.cos((angle * Math.PI) / 180)}
                    y1={300 + 10 * Math.sin((angle * Math.PI) / 180)}
                    x2={140 + 70 * Math.cos((angle * Math.PI) / 180)}
                    y2={300 + 70 * Math.sin((angle * Math.PI) / 180)}
                    stroke="oklch(0.54 0.15 142)"
                    strokeWidth="2"
                    strokeOpacity="0.6"
                  />
                ))}

                {/* Front wheel */}
                <circle
                  cx="380"
                  cy="300"
                  r="80"
                  stroke="oklch(0.2 0.06 142)"
                  strokeWidth="8"
                  fill="oklch(0.97 0.015 142)"
                />
                <circle
                  cx="380"
                  cy="300"
                  r="60"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="4"
                  fill="none"
                  strokeOpacity="0.3"
                />
                <circle cx="380" cy="300" r="10" fill="oklch(0.54 0.15 142)" />
                {[0, 45, 90, 135].map((angle) => (
                  <line
                    key={angle}
                    x1={380 + 10 * Math.cos((angle * Math.PI) / 180)}
                    y1={300 + 10 * Math.sin((angle * Math.PI) / 180)}
                    x2={380 + 70 * Math.cos((angle * Math.PI) / 180)}
                    y2={300 + 70 * Math.sin((angle * Math.PI) / 180)}
                    stroke="oklch(0.54 0.15 142)"
                    strokeWidth="2"
                    strokeOpacity="0.6"
                  />
                ))}

                {/* Frame */}
                {/* Chain stay */}
                <line
                  x1="140"
                  y1="300"
                  x2="240"
                  y2="220"
                  stroke="oklch(0.2 0.06 142)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Seat stay */}
                <line
                  x1="140"
                  y1="300"
                  x2="280"
                  y2="160"
                  stroke="oklch(0.2 0.06 142)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* Top tube */}
                <line
                  x1="280"
                  y1="160"
                  x2="340"
                  y2="165"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                {/* Down tube */}
                <line
                  x1="340"
                  y1="165"
                  x2="240"
                  y2="220"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Seat tube */}
                <line
                  x1="240"
                  y1="220"
                  x2="280"
                  y2="160"
                  stroke="oklch(0.2 0.06 142)"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                {/* Fork */}
                <line
                  x1="340"
                  y1="165"
                  x2="380"
                  y2="300"
                  stroke="oklch(0.2 0.06 142)"
                  strokeWidth="9"
                  strokeLinecap="round"
                />

                {/* Bottom bracket */}
                <circle cx="240" cy="220" r="14" fill="oklch(0.54 0.15 142)" />

                {/* Seat post */}
                <line
                  x1="280"
                  y1="160"
                  x2="280"
                  y2="130"
                  stroke="oklch(0.3 0.05 142)"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                {/* Saddle */}
                <rect
                  x="258"
                  y="118"
                  width="52"
                  height="10"
                  rx="5"
                  fill="oklch(0.2 0.06 142)"
                />

                {/* Handlebar stem */}
                <line
                  x1="340"
                  y1="165"
                  x2="345"
                  y2="135"
                  stroke="oklch(0.3 0.05 142)"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                {/* Handlebar */}
                <line
                  x1="325"
                  y1="132"
                  x2="368"
                  y2="132"
                  stroke="oklch(0.2 0.06 142)"
                  strokeWidth="7"
                  strokeLinecap="round"
                />

                {/* E-bike battery pack */}
                <rect
                  x="255"
                  y="170"
                  width="60"
                  height="28"
                  rx="6"
                  fill="oklch(0.54 0.15 142)"
                />
                <rect
                  x="259"
                  y="174"
                  width="52"
                  height="20"
                  rx="4"
                  fill="oklch(0.65 0.17 142)"
                  opacity="0.7"
                />
                <text
                  x="285"
                  y="188"
                  fontSize="9"
                  fill="white"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                >
                  ⚡ E
                </text>

                {/* Pedal crank */}
                <line
                  x1="240"
                  y1="220"
                  x2="215"
                  y2="240"
                  stroke="oklch(0.3 0.05 142)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle cx="210" cy="243" r="5" fill="oklch(0.2 0.06 142)" />
                <line
                  x1="240"
                  y1="220"
                  x2="265"
                  y2="200"
                  stroke="oklch(0.3 0.05 142)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle cx="270" cy="197" r="5" fill="oklch(0.2 0.06 142)" />

                {/* Chain ring */}
                <circle
                  cx="240"
                  cy="220"
                  r="26"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="4"
                  fill="none"
                  strokeOpacity="0.4"
                />

                {/* Rider silhouette */}
                {/* Body */}
                <line
                  x1="300"
                  y1="130"
                  x2="340"
                  y2="165"
                  stroke="oklch(0.18 0.03 142)"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Head */}
                <circle cx="298" cy="112" r="22" fill="oklch(0.18 0.03 142)" />
                {/* Helmet highlight */}
                <ellipse
                  cx="298"
                  cy="98"
                  rx="16"
                  ry="10"
                  fill="oklch(0.54 0.15 142)"
                  opacity="0.7"
                />
                {/* Arm */}
                <line
                  x1="320"
                  y1="148"
                  x2="360"
                  y2="132"
                  stroke="oklch(0.18 0.03 142)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Leg */}
                <line
                  x1="340"
                  y1="165"
                  x2="310"
                  y2="210"
                  stroke="oklch(0.18 0.03 142)"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <line
                  x1="310"
                  y1="210"
                  x2="250"
                  y2="218"
                  stroke="oklch(0.18 0.03 142)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />

                {/* Speed lines */}
                <line
                  x1="60"
                  y1="270"
                  x2="110"
                  y2="270"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="2.5"
                  strokeOpacity="0.5"
                  strokeLinecap="round"
                />
                <line
                  x1="45"
                  y1="290"
                  x2="95"
                  y2="290"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="2"
                  strokeOpacity="0.35"
                  strokeLinecap="round"
                />
                <line
                  x1="55"
                  y1="310"
                  x2="100"
                  y2="310"
                  stroke="oklch(0.54 0.15 142)"
                  strokeWidth="1.5"
                  strokeOpacity="0.25"
                  strokeLinecap="round"
                />

                {/* Eco leaf */}
                <g transform="translate(410, 80)">
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="22"
                    ry="14"
                    fill="oklch(0.65 0.17 142)"
                    opacity="0.85"
                    transform="rotate(-30)"
                  />
                  <line
                    x1="0"
                    y1="10"
                    x2="0"
                    y2="-10"
                    stroke="oklch(0.3 0.1 142)"
                    strokeWidth="1.5"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div
        ref={statsRef}
        className="relative border-t border-border/50 bg-card/60 backdrop-blur-sm"
      >
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-border/50">
            {STATS.map(({ label, target, suffix }, i) => (
              <div
                key={label}
                className={`py-2 md:py-0 ${i > 0 ? "md:pl-8" : ""} ${i < STATS.length - 1 ? "md:pr-8" : ""} animate-fadeUp`}
                style={{ animationDelay: `${i * 100 + 500}ms` }}
              >
                <StatItem
                  label={label}
                  target={target}
                  suffix={suffix}
                  started={statsStarted}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        type="button"
        onClick={scrollToFindBikes}
        aria-label="Scroll to find bikes section"
        className="absolute bottom-28 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors duration-200 group"
        data-ocid="hero-scroll-indicator"
      >
        <span className="text-xs font-medium uppercase tracking-widest">
          Explore
        </span>
        <ChevronDown className="w-5 h-5 animate-bounce group-hover:text-primary" />
      </button>
    </section>
  );
}
