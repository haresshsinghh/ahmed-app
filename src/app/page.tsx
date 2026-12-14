"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Smartphone,
  Users,
  Gift,
  Ticket,
  ArrowRight,
  CheckCircle,
  Zap,
  Shield,
  BarChart3,
  Star,
  Sparkles,
  Rocket,
  Target,
  TrendingUp,
  Heart,
  Award,
  MessageCircle,
  Flame,
  ThumbsUp,
  Crown,
  HomeIcon,
} from "lucide-react";

/* ─── Animated Counter ─────────────────────────────── */
function AnimatedNumber({
  target,
  suffix = "",
  duration = 2000,
}: {
  target: number;
  suffix?: string;
  duration?: number;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const animate = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Reveal on Scroll ─────────────────────────────── */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
    >
      {children}
    </div>
  );
}

/* ─── Particles ─────────────────────────────────────── */
function Particles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 5}s`,
    duration: `${3 + Math.random() * 4}s`,
    size: `${2 + Math.random() * 4}px`,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-white/40"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animationDuration: p.duration,
            animation: `floatSlow ${p.duration} ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Testimonials Data ─────────────────────────────── */
const testimonials = [
  {
    name: "Rahul Sharma",
    shop: "Sharma Mobile Repair",
    text: "Customer retention increased by 40% after implementing AtoZ Loyalty. Scratch cards are a huge hit!",
    rating: 5,
    avatar: "RS",
  },
  {
    name: "Priya Patel",
    shop: "QuickFix Electronics",
    text: "Managing 500+ customers was a nightmare. Now everything is automated and organized.",
    rating: 5,
    avatar: "PP",
  },
  {
    name: "Amit Kumar",
    shop: "Kumar Service Center",
    text: "The best investment for my shop. Customers love earning points and redeeming gifts!",
    rating: 5,
    avatar: "AK",
  },
];

/* ─── Feature Icons (SVG) ───────────────────────────── */
const HomeIconSvg = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);
const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

/* ─── MAIN ──────────────────────────────────────────── */
export default function Home() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    {
      icon: Users,
      title: "Customer Management",
      description:
        "Easily manage customer profiles with mobile-based lookup and repair history tracking.",
      color: "from-blue-500 to-cyan-500",
      iconColor: "text-blue-600",
      delay: 0,
    },
    {
      icon: Ticket,
      title: "Loyalty Rewards",
      description:
        "Automatically award points for every repair and let customers redeem for exciting gifts.",
      color: "from-purple-500 to-pink-500",
      iconColor: "text-purple-600",
      delay: 100,
    },
    {
      icon: Gift,
      title: "Scratch & Win",
      description:
        "Engage customers with interactive scratch cards that reveal instant bonus points and prizes.",
      color: "from-green-500 to-emerald-500",
      iconColor: "text-green-600",
      delay: 200,
    },
    {
      icon: BarChart3,
      title: "Smart Reports",
      description:
        "Track business growth with detailed analytics on revenue, customers, and repair trends.",
      color: "from-orange-500 to-red-500",
      iconColor: "text-orange-600",
      delay: 300,
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Register Customer",
      description:
        "Enter customer name and mobile number. Existing customers are automatically detected.",
      Icon: Users,
      color: "from-blue-500 to-cyan-500",
    },
    {
      number: "2",
      title: "Process Repair",
      description:
        "Record repair details, charges, and payment. Points are calculated automatically.",
      Icon: Smartphone,
      color: "from-purple-500 to-pink-500",
    },
    {
      number: "3",
      title: "Scratch & Win",
      description:
        "Customer gets a scratch card with bonus points or prizes. Instant engagement!",
      Icon: Ticket,
      color: "from-green-500 to-emerald-500",
    },
    {
      number: "4",
      title: "Redeem Rewards",
      description: "Customers redeem points for gifts, keeping them coming back for more.",
      Icon: Gift,
      color: "from-orange-500 to-red-500",
    },
  ];

  const benefits = [
    "Automated loyalty point calculation on every transaction",
    "Interactive scratch cards that delight customers",
    "Gift redemption system with inventory tracking",
    "Complete analytics and business reports",
    "Easy customer management with mobile-based lookup",
    "WhatsApp notifications for transactions and rewards",
  ];

  const stats = [
    { value: 500, suffix: "+", label: "Active Shops", Icon: TrendingUp },
    { value: 50, suffix: "K+", label: "Customers", Icon: Users },
    { value: 1, suffix: "M+", label: "Transactions", Icon: BarChart3 },
    { value: 10, suffix: "M+", label: "Points Awarded", Icon: Award },
  ];

  const navItems = ["Features", "How It Works", "Reviews"] as const;
  const navLinks = ["#features", "#how-it-works", "#testimonials"] as const;

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      {/* ─── NAVBAR ─────────────────────────────── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "nav-blur shadow-lg shadow-black/5 border-b border-gray-200/50"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-shadow">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse" />
            </div>
            <span className={`text-xl font-bold transition-colors ${
              scrolled
                ? "bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent"
                : "text-white"
            }`}
            >
              AtoZ Loyalty
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((label, i) => (
              <Link
                key={label}
                href={navLinks[i]}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  scrolled
                    ? "text-gray-600 hover:text-purple-600 hover:bg-purple-50"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button
                variant="ghost"
                className={`text-sm font-medium transition-all ${
                  scrolled
                    ? "text-gray-600 hover:text-purple-600 hover:bg-purple-50"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                Login
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all text-sm font-medium">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ──────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-purple-700 to-blue-700">
          <div className="absolute inset-0" style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }} />
          <Particles />

          {/* Orbs */}
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />

          {/* Decorative circles */}
          <div className="absolute top-20 left-10 w-72 h-72 border border-white/10 rounded-full animate-spin-slow" />
          <div
            className="absolute bottom-20 right-10 w-96 h-96 border border-white/5 rounded-full animate-spin-slow"
            style={{ animationDuration: "30s", animationDirection: "reverse" }}
          />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 border border-white/5 rounded-full animate-float" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-20 lg:pt-32 lg:pb-28 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div className="max-w-2xl">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-8 animate-scale-in"
                style={{ animationDelay: "0.2s", animationFillMode: "backwards" }}
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span className="text-sm font-medium text-white/90">
                  Trusted by 500+ Repair Shops
                </span>
                <div className="flex -space-x-1 ml-1">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 border border-white/30"
                    />
                  ))}
                </div>
              </div>

              <h1
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-[1.1] tracking-tight animate-slide-left"
                style={{ animationDelay: "0.4s", animationFillMode: "backwards" }}
              >
                Transform Your{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent animate-gradient">
                    Repair Shop
                  </span>
                  <span className="absolute bottom-1 left-0 right-0 h-3 bg-white/20 rounded-full -z-0" />
                </span>
                <br />
                with Smart{" "}
                <span className="relative">
                  <span className="relative z-10 bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">
                    Loyalty
                  </span>
                  <Crown className="absolute -top-5 -right-10 w-8 h-8 text-yellow-300 animate-float" />
                </span>
              </h1>

              <p
                className="text-lg md:text-xl text-white/70 mb-10 leading-relaxed max-w-xl animate-slide-left"
                style={{ animationDelay: "0.6s", animationFillMode: "backwards" }}
              >
                The complete CRM solution for mobile repair shops. Earn points, scratch cards,
                and build lasting customer relationships that keep them coming back.
              </p>

              <div
                className="flex flex-col sm:flex-row gap-4 animate-slide-left"
                style={{ animationDelay: "0.8s", animationFillMode: "backwards" }}
              >
                <Link href="/register">
                  <Button
                    size="lg"
                    className="group relative bg-white text-purple-700 hover:bg-gray-50 text-lg px-8 py-6 rounded-2xl shadow-2xl shadow-black/20 hover:shadow-black/30 transition-all font-semibold"
                  >
                    <span className="relative z-10 flex items-center">
                      Start Free Trial{" "}
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-purple-700 text-lg px-8 py-6 rounded-2xl backdrop-blur-sm transition-all font-medium"
                  >
                    <HomeIconSvg /> Sign In
                  </Button>
                </Link>
              </div>

              <div
                className="flex items-center gap-6 mt-10 animate-slide-left"
                style={{ animationDelay: "1s", animationFillMode: "backwards" }}
              >
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm text-white/60">4.9/5 from 200+ reviews</span>
              </div>
            </div>

            {/* Right - Phone */}
            <div className="hidden lg:flex justify-center items-center relative">
              <div className="relative">
                {/* Floating cards */}
                <div className="absolute -top-8 -left-12 glass-card rounded-2xl p-3 animate-float z-20">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-white text-xs font-semibold">Points Earned!</p>
                      <p className="text-white/60 text-[10px]">+50 bonus points</p>
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-4 -right-8 glass-card rounded-2xl p-3 animate-float-delayed z-20">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                      <ThumbsUp className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-white text-xs font-semibold">Redeemed!</p>
                      <p className="text-white/60 text-[10px]">Free screen guard</p>
                    </div>
                  </div>
                </div>

                <div className="absolute top-1/2 -right-16 glass-card rounded-2xl p-3 animate-float-slow z-20">
                  <div className="flex items-center gap-2">
                    <Flame className="w-6 h-6 text-orange-400" />
                    <div>
                      <p className="text-white text-xs font-semibold">Hot Streak</p>
                      <p className="text-white/60 text-[10px]">7 visits this month</p>
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div className="phone-mockup animate-float" style={{ animationDuration: "6s" }}>
                  <div className="phone-screen">
                    <div className="phone-notch" />
                    <div className="p-4 pt-10 h-full flex flex-col">
                      <div className="text-center mb-4">
                        <p className="text-white/60 text-[10px] uppercase tracking-widest">Total Points</p>
                        <p className="text-4xl font-bold text-white mt-1">
                          <AnimatedNumber target={2450} />
                        </p>
                      </div>

                      <div className="bg-white/10 rounded-2xl p-3 mb-3 backdrop-blur-sm border border-white/20">
                        <p className="text-white/80 text-[10px] mb-2">Daily Scratch Card</p>
                        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl p-3 text-center">
                          <Sparkles className="w-5 h-5 text-white mx-auto mb-1" />
                          <p className="text-white text-[10px] font-semibold">Scratch to Win!</p>
                        </div>
                      </div>

                      <div className="space-y-2 flex-1">
                        <p className="text-white/60 text-[10px]">Recent Activity</p>
                        {[
                          { text: "Repair - Rs.500", points: "+25", color: "text-green-300" },
                          { text: "Redeemed - Screen Guard", points: "-200", color: "text-red-300" },
                          { text: "Bonus Points", points: "+50", color: "text-green-300" },
                        ].map((activity, i) => (
                          <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                            <span className="text-white/70 text-[10px]">{activity.text}</span>
                            <span className={`text-[10px] font-semibold ${activity.color}`}>{activity.points}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-around mt-3 pt-2 border-t border-white/10">
                        {[
                          <HomeIconSvg key="h" />,
                          <Ticket key="t" />,
                          <Gift key="g" />,
                          <UserIcon key="u" />,
                        ].map((icon, i) => (
                          <div key={i} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                            {icon}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ─── BRAND MARQUEE ──────────────────────── */}
      <section className="py-8 bg-white border-b border-gray-100 overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center gap-12 mx-6">
              {["Sharma Mobile", "QuickFix Electronics", "Kumar Service", "Metro Repair", "City Mobile Hub", "Royal Fix", "Smart Care", "Express Mobile"].map(
                (brand) => (
                  <span key={brand} className="text-gray-400 font-medium text-sm flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-300" />
                    {brand}
                  </span>
                )
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES ──────────────────────────── */}
      <section id="features" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-20">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-600 text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                Powerful Features
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Everything You Need to{" "}
                <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Grow
                </span>
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Powerful features designed specifically for mobile repair shops.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <Reveal key={i} delay={i * 120}>
                <div className="group relative h-full">
                  <div className="absolute -inset-[1px] bg-gradient-to-br from-purple-200 to-blue-200 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative h-full bg-white rounded-3xl p-8 border border-gray-100 group-hover:border-transparent transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-purple-500/10 group-hover:-translate-y-1">
                    <div className="feature-icon-wrap mb-6">
                      <div className={`icon-bg bg-gradient-to-br ${feature.color}`} />
                      <div
                        className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500`}
                      >
                        <feature.icon className="w-7 h-7 text-white" />
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>

                    <div className="mt-6 flex items-center text-purple-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                      Learn more <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ───────────────────────── */}
      <section id="how-it-works" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-purple-50/30 to-blue-50/30" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-purple-200/20 to-blue-200/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-20">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-600 text-sm font-medium mb-6">
                <Rocket className="w-4 h-4" />
                Simple Process
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                How It{" "}
                <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Works
                </span>
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Get started in minutes and transform your customer experience.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-16 left-[12.5%] right-[12.5%] h-[2px]">
              <div className="w-full h-full bg-gradient-to-r from-purple-200 via-blue-200 to-green-200 rounded-full" />
            </div>

            {steps.map((step, i) => (
              <Reveal key={i} delay={i * 150}>
                <div className="relative text-center group">
                  <div className="relative mx-auto w-20 h-20 mb-8">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 group-hover:scale-110 transition-transform duration-500" />
                    <div
                      className={`absolute inset-1 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-shadow`}
                    >
                      <step.Icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute inset-0 rounded-full border-2 border-transparent group-hover:border-white/30 group-hover:scale-125 transition-all duration-500" />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed px-2">{step.description}</p>

                  <div className="mt-4 inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-400 text-xs font-bold group-hover:bg-purple-100 group-hover:text-purple-600 transition-colors">
                    {i + 1}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STATS ─────────────────────────────── */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center group">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm mb-4 group-hover:scale-110 transition-transform">
                    <stat.Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-1">
                    <AnimatedNumber target={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-white/60 text-sm font-medium">{stat.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─── BENEFITS ──────────────────────────── */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <Reveal>
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-600 text-sm font-medium mb-6">
                  <Heart className="w-4 h-4" />
                  Why Shop Owners Love Us
                </div>
                <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
                  Stop Losing{" "}
                  <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Customers
                  </span>{" "}
                  to Competitors
                </h2>
                <p className="text-lg text-gray-500 mb-10">
                  Build a loyal community with rewards that matter.
                </p>

                <div className="space-y-4">
                  {benefits.map((benefit, i) => (
                    <Reveal key={i} delay={i * 80}>
                      <div className="flex items-start gap-4 group">
                        <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                          <CheckCircle className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-gray-700 pt-1.5 group-hover:text-purple-600 transition-colors font-medium">
                          {benefit}
                        </span>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div className="relative">
                <div className="absolute -top-8 -right-8 w-64 h-64 bg-gradient-to-br from-purple-200/50 to-blue-200/50 rounded-full blur-3xl" />
                <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-gradient-to-br from-green-200/50 to-emerald-200/50 rounded-full blur-3xl" />

                <div className="relative bg-gradient-to-br from-purple-600 to-blue-600 rounded-[2rem] p-8 shadow-2xl shadow-purple-500/20">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg">Pro Dashboard</h3>
                      <p className="text-white/60 text-sm">Live analytics preview</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {[
                      { label: "Weekly Revenue", value: "Rs.45,280", pct: 75, grad: "from-green-400 to-emerald-400" },
                      { label: "New Customers", value: "128", pct: 50, grad: "from-blue-400 to-cyan-400" },
                      { label: "Points Redeemed", value: "85%", pct: 85, grad: "from-purple-400 to-pink-400" },
                    ].map((bar, i) => (
                      <div key={i}>
                        <div className="flex justify-between mb-2">
                          <span className="text-white/60 text-sm">{bar.label}</span>
                          <span className="text-white text-sm font-semibold">{bar.value}</span>
                        </div>
                        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full w-[${bar.pct}%] bg-gradient-to-r ${bar.grad} rounded-full relative`}
                            style={{ width: `${bar.pct}%` }}
                          >
                            <div className="absolute inset-0 animate-shimmer" style={{ animationDelay: `${i * 0.5}s` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-8">
                    {stats.slice(0, 4).map((stat, i) => (
                      <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
                        <div className="text-2xl font-bold text-white">
                          <AnimatedNumber target={stat.value} suffix={stat.suffix} />
                        </div>
                        <p className="text-white/50 text-xs mt-1">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ───────────────────────── */}
      <section id="testimonials" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-purple-50/20 to-blue-50/20" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-purple-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-600 text-sm font-medium mb-6">
                <MessageCircle className="w-4 h-4" />
                Customer Reviews
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Loved by{" "}
                <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Shop Owners
                </span>
              </h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 150}>
                <div className="group relative h-full">
                  <div className="absolute -inset-[1px] bg-gradient-to-br from-purple-200/50 to-blue-200/50 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative h-full bg-white rounded-3xl p-8 border border-gray-100 group-hover:border-transparent transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-purple-500/10 group-hover:-translate-y-1">
                    <div className="text-6xl font-bold text-purple-100 leading-none mb-4">&ldquo;</div>
                    <p className="text-gray-600 mb-6 leading-relaxed relative z-10">{t.text}</p>
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                        {t.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{t.name}</p>
                        <p className="text-xs text-gray-500">{t.shop}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-purple-700 to-blue-700">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          <div className="orb orb-1 opacity-40" />
          <div className="orb orb-2 opacity-40" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-8">
              <Zap className="w-4 h-4 text-yellow-300" />
              <span className="text-sm font-medium text-white/90">No credit card required</span>
            </div>

            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Ready to Transform{" "}
              <br className="hidden sm:block" />
              Your{" "}
              <span className="relative">
                <span className="bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
                  Business?
                </span>
                <Sparkles className="absolute -top-2 -right-6 w-6 h-6 text-yellow-300 animate-float" />
              </span>
            </h2>

            <p className="text-lg md:text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join hundreds of repair shops already using AtoZ Loyalty.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button
                  size="lg"
                  className="group bg-white text-purple-700 hover:bg-gray-50 text-lg px-10 py-6 rounded-2xl shadow-2xl shadow-black/20 hover:shadow-black/30 transition-all font-bold"
                >
                  <Rocket className="w-5 h-5 mr-2 group-hover:animate-bounce" />
                  Create Your Shop Now
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-purple-700 text-lg px-10 py-6 rounded-2xl backdrop-blur-sm transition-all font-medium"
                >
                  <Target className="w-5 h-5 mr-2" />
                  Sign In to Dashboard
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 mt-12">
              {[
                { Icon: Shield, text: "SSL Secured" },
                { Icon: Users, text: "500+ Shops" },
                { Icon: Star, text: "4.9 Rating" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-white/60 text-sm">
                  <item.Icon className="w-4 h-4" />
                  {item.text}
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-gray-50 to-transparent" />
      </section>

      {/* ─── FOOTER ────────────────────────────── */}
      <footer className="py-12 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                <Smartphone className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900">AtoZ Loyalty</span>
            </div>

            <div className="flex items-center gap-8">
              {["Features", "How It Works", "Reviews", "Contact"].map((link) => (
                <span key={link} className="text-sm text-gray-500 hover:text-purple-600 cursor-pointer transition-colors">
                  {link}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 text-gray-400">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <p className="text-sm">AtoZ Mobile Repairing Center</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
