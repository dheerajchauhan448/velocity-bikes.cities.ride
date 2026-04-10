const STEPS = [
  {
    icon: "🔍",
    step: "01",
    title: "Find",
    description:
      "Discover nearby stations and available bikes on our live map. Filter by city, bike type, and availability.",
  },
  {
    icon: "🔐",
    step: "02",
    title: "Login & Book",
    description:
      "Sign in securely with Internet Identity and reserve your bike in seconds — no app download needed.",
  },
  {
    icon: "💳",
    step: "03",
    title: "Pay Instantly",
    description:
      "Pay securely via card, UPI, or net banking. Your booking is confirmed instantly with a digital receipt.",
  },
  {
    icon: "🚲",
    step: "04",
    title: "Unlock & Ride",
    description:
      "Scan the QR code to unlock, then enjoy your eco-friendly journey across the Tri-City region.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-24 bg-muted/30 overflow-hidden"
      data-ocid="section-how-it-works"
    >
      <div className="container mx-auto px-4 md:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-4 reveal uppercase tracking-wider">
            Simple Process
          </div>
          <h2
            className="font-display text-foreground mb-4 reveal"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 3rem)",
              transitionDelay: "100ms",
            }}
          >
            How It Works
          </h2>
          <p
            className="text-muted-foreground max-w-lg mx-auto reveal"
            style={{ transitionDelay: "200ms" }}
          >
            From finding a bike to completing your ride — the entire journey
            takes under 2 minutes.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connector line (desktop) */}
          <div
            className="hidden lg:block absolute top-[3.75rem] left-[calc(12.5%-1rem)] right-[calc(12.5%-1rem)] h-0.5 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, oklch(0.54 0.15 142 / 0.15), oklch(0.54 0.15 142 / 0.5), oklch(0.54 0.15 142 / 0.15))",
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {STEPS.map((step, i) => (
              <div
                key={step.step}
                className="relative group reveal"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div
                  className="bg-card border border-border rounded-2xl p-7 flex flex-col items-center text-center h-full
                    transition-all duration-300 hover:-translate-y-2 hover:shadow-lg hover:border-primary/30 hover:bg-card"
                >
                  {/* Step number circle */}
                  <div className="relative mb-5">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center font-display font-bold text-primary-foreground shadow-md"
                      style={{
                        background: "var(--gradient-primary)",
                      }}
                    >
                      <span className="text-xl">{step.icon}</span>
                    </div>
                    {/* Step badge */}
                    <div
                      className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center"
                      style={{ fontSize: "0.6rem" }}
                    >
                      {step.step}
                    </div>
                  </div>

                  <h3 className="font-display text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Mobile connector arrow */}
                {i < STEPS.length - 1 && (
                  <div className="sm:hidden flex justify-center py-2 text-primary/40">
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 3a1 1 0 01.707.293l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H4a1 1 0 110-2h10.586L9.293 4.707A1 1 0 0110 3z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div
          className="text-center mt-14 reveal"
          style={{ transitionDelay: "500ms" }}
        >
          <p className="text-sm text-muted-foreground mb-4">
            Join <span className="text-primary font-semibold">12,500+</span>{" "}
            riders already enjoying the Tri-City's greenest commute.
          </p>
          <button
            type="button"
            onClick={() =>
              document
                .querySelector("#find-bikes")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-primary/10 border border-primary/30 text-primary font-semibold text-sm hover:bg-primary/20 transition-smooth"
            data-ocid="how-it-works-cta"
          >
            Start Your First Ride
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
