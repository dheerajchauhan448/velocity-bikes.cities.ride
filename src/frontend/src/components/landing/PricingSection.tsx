import { useAppStore } from "@/store/appStore";

const CHECK_SVG = (
  <svg
    className="w-4 h-4 flex-shrink-0"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="8" fill="currentColor" fillOpacity="0.15" />
    <path
      d="M5 8.5l2 2 4-4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="animate-checkMark"
      strokeDasharray="100"
    />
  </svg>
);

const PLANS = [
  {
    id: "per-ride",
    name: "Pay Per Ride",
    price: "₹20",
    period: "/30 min",
    subPrice: "₹40/30 min for e-bikes",
    badge: null,
    featured: false,
    cta: "Ride Now",
    features: [
      "No commitment required",
      "Pay only when you ride",
      "Standard & E-bikes",
      "24/7 station access",
      "Digital ride receipts",
    ],
  },
  {
    id: "monthly",
    name: "Monthly Pass",
    price: "₹999",
    period: "/month",
    subPrice: "Best value for daily commuters",
    badge: "Most Popular",
    featured: true,
    cta: "Get Monthly Pass",
    features: [
      "Unlimited 60-min rides",
      "E-bike access included",
      "Priority bike unlocking",
      "Monthly eco impact report",
      "Dedicated support channel",
      "Green Score rewards",
    ],
  },
  {
    id: "annual",
    name: "Annual Pass",
    price: "₹8,999",
    period: "/year",
    subPrice: "Save 25% vs monthly billing",
    badge: "Save 25%",
    featured: false,
    cta: "Get Annual Pass",
    features: [
      "All Monthly Pass features",
      "Extended 90-min rides",
      "2 free premium rides/month",
      "Annual eco impact report",
      "Early access to new stations",
      "VeloCity member badge",
    ],
  },
];

export function PricingSection() {
  const { openAuthModal } = useAppStore();

  return (
    <section
      id="pricing"
      className="py-24 bg-background overflow-hidden"
      data-ocid="section-pricing"
    >
      <div className="container mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-4 reveal uppercase tracking-wider">
            Transparent Pricing
          </div>
          <h2
            className="font-display text-foreground mb-4 reveal"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 3rem)",
              transitionDelay: "100ms",
            }}
          >
            Simple, Transparent Pricing
          </h2>
          <p
            className="text-muted-foreground max-w-lg mx-auto reveal"
            style={{ transitionDelay: "200ms" }}
          >
            Choose the plan that fits your lifestyle. No hidden fees, no
            surprises — just clean, affordable mobility.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
          {PLANS.map((plan, i) => (
            <div
              key={plan.id}
              className="reveal animate-scaleIn"
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              {plan.featured ? (
                /* Featured card */
                <div
                  className="relative rounded-2xl p-8 h-full flex flex-col shadow-xl md:scale-105 border-2 border-transparent"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.45 0.15 142) 0%, oklch(0.58 0.17 142) 100%)",
                  }}
                  data-ocid="pricing-card-featured"
                >
                  {/* Popular badge */}
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <div className="bg-card text-primary text-xs font-bold px-4 py-1 rounded-full shadow border border-primary/20 whitespace-nowrap">
                      ⭐ {plan.badge}
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-display text-xl font-bold text-white mb-1">
                      {plan.name}
                    </h3>
                    <p className="text-white/70 text-xs">{plan.subPrice}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-end gap-1">
                      <span className="font-display text-4xl font-bold text-white">
                        {plan.price}
                      </span>
                      <span className="text-white/75 text-sm mb-1">
                        {plan.period}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2.5 text-sm text-white/90"
                      >
                        <span className="text-white">{CHECK_SVG}</span>
                        {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => openAuthModal("register")}
                    className="w-full py-3 rounded-xl bg-white text-primary font-semibold text-sm hover:bg-white/90 transition-smooth shadow"
                    data-ocid={`pricing-cta-${plan.id}`}
                  >
                    {plan.cta}
                  </button>
                </div>
              ) : (
                /* Standard card */
                <div
                  className="relative rounded-2xl p-8 h-full flex flex-col bg-card border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                  data-ocid={`pricing-card-${plan.id}`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <div className="bg-secondary text-secondary-foreground text-xs font-bold px-4 py-1 rounded-full shadow border border-border whitespace-nowrap">
                        {plan.badge}
                      </div>
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className="font-display text-xl font-bold text-foreground mb-1">
                      {plan.name}
                    </h3>
                    <p className="text-muted-foreground text-xs">
                      {plan.subPrice}
                    </p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-end gap-1">
                      <span className="font-display text-4xl font-bold text-foreground">
                        {plan.price}
                      </span>
                      <span className="text-muted-foreground text-sm mb-1">
                        {plan.period}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2.5 text-sm text-muted-foreground"
                      >
                        <span className="text-primary">{CHECK_SVG}</span>
                        {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => openAuthModal("register")}
                    className="w-full py-3 rounded-xl border-2 border-primary text-primary font-semibold text-sm hover:bg-primary/10 transition-smooth"
                    data-ocid={`pricing-cta-${plan.id}`}
                  >
                    {plan.cta}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p
          className="text-center text-xs text-muted-foreground mt-10 reveal"
          style={{ transitionDelay: "500ms" }}
        >
          All plans include secure payments · No auto-renewal without consent ·
          Cancel anytime
        </p>
      </div>
    </section>
  );
}
