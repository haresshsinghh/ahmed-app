"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Store,
  Smartphone,
  Users,
  Gift,
  Ticket,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Zap,
  Shield,
  BarChart3,
  Star,
  Sparkles,
  Rocket,
  TrendingUp,
  Heart,
  Award,
  MessageCircle,
  Menu,
  X,
  Quote,
  Scissors,
  Coffee,
  Wrench,
  Stethoscope,
  ShoppingCart,
  Dumbbell,
  ShoppingBag,
  PawPrint,
  BookOpen,
  Layers,
} from "lucide-react";

/* ─── Animated Counter ───────────────────────────────── */
function AnimatedNumber({
  target,
  suffix = "",
  duration = 1800,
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
          const start = performance.now();
          const animate = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setCount(Math.floor(eased * target));
            if (p < 1) requestAnimationFrame(animate);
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

/* ─── Scroll Reveal ──────────────────────────────────── */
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
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
    >
      {children}
    </div>
  );
}

/* ─── Data ───────────────────────────────────────────── */
const industries = [
  { icon: Scissors, label: "Salons" },
  { icon: Coffee, label: "Cafes & Restaurants" },
  { icon: Wrench, label: "Auto & Repair" },
  { icon: Stethoscope, label: "Clinics & Dental" },
  { icon: ShoppingCart, label: "Kirana & Grocery" },
  { icon: Dumbbell, label: "Gyms & Fitness" },
  { icon: ShoppingBag, label: "Boutiques" },
  { icon: PawPrint, label: "Pet Care" },
  { icon: Smartphone, label: "Mobile & Electronics" },
  { icon: BookOpen, label: "Schools & Coaching" },
];

const features = [
  {
    icon: Ticket,
    title: "Loyalty Points",
    description: "Har transaction par automatic points. Customer apne points se gifts redeem karein.",
    bg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    icon: Award,
    title: "Customer Levels",
    description: "Bronze, Silver, Gold tiers — jitna zyada spend, utna zyada extra points.",
    bg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    icon: Users,
    title: "Referral Program",
    description: "Customer dost ko invite karein, dono ko rewards. Apne aap se business grow hoga.",
    bg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    icon: MessageCircle,
    title: "Auto WhatsApp",
    description: "Points update aur reminders customer ko automatically WhatsApp par, har baar.",
    bg: "bg-green-50",
    iconColor: "text-green-600",
  },
  {
    icon: Sparkles,
    title: "Scratch & Win",
    description: "Interactive scratch cards jo bonus points aur prizes reveal karein — instant delight.",
    bg: "bg-pink-50",
    iconColor: "text-pink-600",
  },
  {
    icon: BarChart3,
    title: "Smart Reports",
    description: "Revenue, customers aur trends ke detailed analytics se business ko grow karein.",
    bg: "bg-orange-50",
    iconColor: "text-orange-600",
  },
];

const steps = [
  { icon: Users, title: "Customer Add karein", desc: "Naam aur mobile number — ek baar. Baar-baar wahi customer chahiye toh number se mil jayega." },
  { icon: Store, title: "Sale Record karein", desc: "Amount daalein, points aur level bonus apne aap calculate ho jata hai." },
  { icon: MessageCircle, title: "Auto WhatsApp", desc: "Points update customer ko automatically bhej diya jata hai — bina kisi extra effort ke." },
  { icon: Gift, title: "Rewards Redeem", desc: "Scratch cards aur gifts se customer ko wapas laayein. Dosto se referral se aur bhi." },
];

const benefits = [
  "Har transaction par automated loyalty points + level bonus",
  "Bronze–Silver–Gold levels se regular customers ko extra reward",
  "Referral program se customers aapke naye customers ban jaate hain",
  "Auto WhatsApp notifications jo customer engaged rakhte hain",
  "Interactive scratch cards jo visit ke waqt khushi deti hain",
  "Complete analytics aur business reports, ek dashboard par",
];

const stats = [
  { value: 500, suffix: "+", label: "Businesses" },
  { value: 50, suffix: "K+", label: "Customers" },
  { value: 1, suffix: "M+", label: "Transactions" },
  { value: 10, suffix: "M+", label: "Points Awarded" },
];

const testimonials = [
  { name: "Rahul Sharma", shop: "Sharma Auto Care", text: "Har service ke baad points milna customer ko bahut pasand hai. Referral se 3 naye customers aa gaye hain." },
  { name: "Priya Patel", shop: "Bloom Beauty Salon", text: "Levels ka system zabardast hai — regular customers ko Gold bana kar extra points deta hoon, retention badh gaya." },
  { name: "Amit Kumar", shop: "Kumar Kirana Store", text: "WhatsApp par points update aana kaam ko easy kar raha hai. Customer baar-baar wapas aata hai." },
  { name: "Sneha Rao", shop: "The Daily Brew Cafe", text: "Scratch cards + referrals se weekend pe achhe se crowd badha. Sab kuch ek jagah, ek screen par." },
];

const navItems = [
  { label: "Features", href: "#features" },
  { label: "For Businesses", href: "#businesses" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Reviews", href: "#reviews" },
];

/* ─── App Mockup (phone) ─────────────────────────────── */
function PhoneMockup() {
  return (
    <div className="relative w-[240px] sm:w-[280px] mx-auto">
      {/* Glow */}
      <div className="absolute -inset-6 bg-gradient-to-br from-purple-200 to-blue-200 rounded-[3rem] blur-2xl opacity-60" />

      {/* Phone frame */}
      <div className="relative w-[240px] sm:w-[280px] h-[480px] sm:h-[560px] bg-gray-900 rounded-[2.5rem] p-2.5 shadow-2xl animate-float">
        <div className="relative w-full h-full bg-gradient-to-b from-[#7047EB] to-[#4F46E5] rounded-[2rem] overflow-hidden flex flex-col">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-gray-900 rounded-b-2xl z-10" />

          <div className="flex-1 p-5 pt-9 flex flex-col">
            {/* Level badge + points */}
            <div className="text-center">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-400/20 rounded-full px-2.5 py-1">
                <Award className="w-3 h-3" /> Gold Member
              </span>
              <p className="text-white/60 text-[11px] uppercase tracking-widest mt-3">Total Points</p>
              <p className="text-5xl font-extrabold text-white mt-1">
                <AnimatedNumber target={2450} />
              </p>
            </div>

            {/* Referral card */}
            <div className="mt-5 bg-white/10 rounded-2xl p-3 border border-white/20">
              <p className="text-white/70 text-[11px] mb-2 flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5" /> Dost ko invite karein — 100 pts milein
              </p>
              <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl p-3 text-center shadow-lg flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-white" />
                <p className="text-white text-xs font-bold">Share & Earn</p>
              </div>
            </div>

            {/* Activity */}
            <p className="text-white/60 text-[11px] mt-4 mb-2">Recent Activity</p>
            <div className="space-y-2 flex-1">
              {[
                { text: "Purchase · ₹500", pts: "+25", up: true },
                { text: "Referral Bonus", pts: "+100", up: true },
                { text: "Redeemed · Gift Card", pts: "-200", up: false },
              ].map((a, i) => (
                <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2.5">
                  <span className="text-white/80 text-[11px]">{a.text}</span>
                  <span className={`text-xs font-bold ${a.up ? "text-green-300" : "text-red-300"}`}>{a.pts}</span>
                </div>
              ))}
            </div>

            {/* Bottom nav */}
            <div className="flex justify-around mt-3 pt-3 border-t border-white/10">
              {[<Smartphone key="a" className="w-4 h-4 text-white/70" />, <Ticket key="b" className="w-4 h-4 text-white/70" />, <Gift key="c" className="w-4 h-4 text-white/70" />, <Users key="d" className="w-4 h-4 text-white/70" />].map((icon, i) => (
                <div key={i} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  {icon}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating cards */}
      <div className="absolute -left-4 sm:-left-10 top-12 glass-card rounded-2xl p-3 animate-float-delayed shadow-xl">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <Award className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-gray-900 text-xs font-bold">Level Up!</p>
            <p className="text-gray-500 text-[11px]">Silver → Gold</p>
          </div>
        </div>
      </div>

      <div className="absolute -right-4 sm:-right-10 bottom-16 glass-card rounded-2xl p-3 animate-float-slow shadow-xl">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-gray-900 text-xs font-bold">WhatsApp Sent</p>
            <p className="text-gray-500 text-[11px]">+25 pts update</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN ───────────────────────────────────────────── */
export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      {/* ─── NAVBAR ─── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/90 backdrop-blur-lg shadow-sm border-b border-gray-100"
            : "bg-white/70 backdrop-blur-md"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7047EB] to-[#3B82F6] flex items-center justify-center shadow-lg shadow-purple-500/25 group-hover:shadow-purple-500/40 transition-shadow">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div className="leading-none">
              <span className="text-lg font-extrabold text-gray-900">
                Guppshup <span className="text-[#7047EB]">Loyalty</span>
              </span>
              <p className="text-[10px] text-gray-400 font-medium tracking-wide">Har Business ke liye</p>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-[#7047EB] hover:bg-purple-50 rounded-lg transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-gray-600 hover:text-[#7047EB] hover:bg-purple-50">
                Login
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-[#7047EB] hover:bg-[#5a3ad4] text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-700"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-2 animate-slide-down shadow-lg">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-3 text-gray-700 font-medium hover:bg-purple-50 hover:text-[#7047EB] rounded-lg transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full">Login</Button>
              </Link>
              <Link href="/register" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button className="w-full bg-[#7047EB] hover:bg-[#5a3ad4] text-white">Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-16 lg:pb-24 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-purple-50/60 via-white to-white" />
        <div className="absolute top-20 -right-20 w-80 h-80 bg-purple-200/40 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left */}
            <div className="text-center lg:text-left">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-semibold mb-6">
                  <Layers className="w-4 h-4" />
                  Har Business ke liye — Dukaan se Clinic tak
                </div>
              </Reveal>

              <Reveal delay={100}>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight mb-6 text-gray-900">
                  Apne Business ke Saath{" "}
                  <span className="relative whitespace-normal">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7047EB] to-[#3B82F6]">
                      Loyal Customers
                    </span>
                    <svg className="absolute -bottom-2 left-0 w-full h-3 text-purple-300" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                      <path d="M2 9C50 3 150 3 198 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={200}>
                <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Ek hi loyalty platform — points, levels, scratch cards, referral aur auto WhatsApp —
                  kisi bhi dukaan, salon, cafe ya clinic ke liye. Customer wapas aayein.
                </p>
              </Reveal>

              <Reveal delay={300}>
                <div className="flex flex-col sm:flex-row gap-4 sm:justify-start justify-center">
                  <Link href="/register">
                    <Button
                      size="lg"
                      className="group bg-[#7047EB] hover:bg-[#5a3ad4] text-white text-lg px-8 py-4 rounded-xl shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 transition-all"
                    >
                      Free Mein Shuru Karein
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-2 border-gray-200 text-gray-700 hover:border-purple-300 hover:bg-purple-50 hover:text-[#7047EB] text-lg px-8 py-4 rounded-xl bg-white transition-all"
                    >
                      Sign In
                    </Button>
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="flex items-center gap-3 mt-8 justify-center lg:justify-start">
                  <div className="flex -space-x-2">
                    {["from-purple-400 to-blue-400", "from-green-400 to-emerald-400", "from-amber-400 to-orange-400", "from-pink-400 to-rose-400"].map((g, i) => (
                      <div key={i} className={`w-8 h-8 rounded-full bg-gradient-to-br ${g} border-2 border-white flex items-center justify-center text-white text-xs font-bold`}>
                        {["A", "R", "P", "K"][i]}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">4.9/5 · 200+ reviews</p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right - Phone */}
            <Reveal delay={200} className="hidden sm:block">
              <PhoneMockup />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── INDUSTRIES / FOR EVERY BUSINESS ─── */}
      <section id="businesses" className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold mb-4">
                <Store className="w-4 h-4" /> Har Business Type
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4">
                Chahe Dukaan Ho Ya <span className="text-[#7047EB]">Clinic</span>
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Loyalty har jagah kaam karta hai. Jo business ho — ye features sabke liye fit bante hain.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {industries.map((ind, i) => (
              <Reveal key={i} delay={i * 60}>
                <div className="group h-full bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mx-auto mb-3 group-hover:bg-[#7047EB] group-hover:text-white transition-colors">
                    <ind.icon className="w-6 h-6 text-[#7047EB] group-hover:text-white transition-colors" />
                  </div>
                  <p className="text-sm font-semibold text-gray-800">{ind.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STATS BAND ─── */}
      <section className="py-8 border-y border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#7047EB]">
                    <AnimatedNumber target={s.value} suffix={s.suffix} />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-semibold mb-4">
                <Zap className="w-4 h-4" /> Powerful Features
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4">
                Aapke Business ke liye <span className="text-[#7047EB]">Sab Kuch</span>
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Points se lekar referral tak — har cheez jo loyal customers banane mein madad kare, ek jagah.
              </p>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="group h-full bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-1 transition-all duration-300">
                  <div className={`w-14 h-14 rounded-2xl ${f.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <f.icon className={`w-7 h-7 ${f.iconColor}`} />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{f.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold mb-4">
                <Rocket className="w-4 h-4" /> Aasan Process
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4">
                4 Step Mein <span className="text-[#7047EB]">Shuru</span>
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Koi technical baat nahi. Minute mein setup, aur customer experience turant better.
              </p>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <Reveal key={i} delay={i * 120}>
                <div className="relative h-full text-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all">
                  {i < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-3.5 w-7 h-0.5 bg-gradient-to-r from-purple-200 to-blue-200" />
                  )}
                  <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7047EB] to-[#3B82F6] flex items-center justify-center mx-auto mb-5 shadow-lg shadow-purple-500/30">
                    <step.icon className="w-8 h-8 text-white" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-400 text-white text-xs font-bold flex items-center justify-center shadow">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BENEFITS + DASHBOARD ─── */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <Reveal>
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-semibold mb-4">
                  <Heart className="w-4 h-4" /> Business Owners Kyun Pasand Karte Hain
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 leading-tight">
                  Customers Ko <span className="text-[#7047EB]">Wapas</span> Laayein
                </h2>
                <p className="text-lg text-gray-500 mb-8">
                  Aisi rewards se loyal community banayein jo aapke business ko aage badhayein.
                </p>

                <div className="space-y-4">
                  {benefits.map((b, i) => (
                    <Reveal key={i} delay={i * 60}>
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        </div>
                        <span className="text-gray-700 pt-0.5">{b}</span>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <div className="relative">
                <div className="absolute -top-6 -right-6 w-40 h-40 bg-purple-200/40 rounded-full blur-2xl" />
                <div className="absolute -bottom-6 -left-6 w-40 h-40 bg-green-200/40 rounded-full blur-2xl" />

                <div className="relative bg-white rounded-3xl border border-gray-100 shadow-2xl shadow-purple-500/10 p-6 sm:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-[#7047EB]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Aapka Dashboard</h3>
                      <p className="text-gray-500 text-sm">Live, har business ke liye</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {[
                      { label: "Weekly Revenue", value: "₹45,280", pct: 75, color: "bg-green-500" },
                      { label: "New Customers", value: "128", pct: 50, color: "bg-blue-500" },
                      { label: "Points Redeemed", value: "85%", pct: 85, color: "bg-purple-500" },
                    ].map((bar, i) => (
                      <div key={i}>
                        <div className="flex justify-between mb-1.5 text-sm">
                          <span className="text-gray-500">{bar.label}</span>
                          <span className="font-bold text-gray-900">{bar.value}</span>
                        </div>
                        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className={`h-full ${bar.color} rounded-full`} style={{ width: `${bar.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-6">
                    {stats.map((s, i) => (
                      <div key={i} className="bg-gray-50 rounded-xl p-4 text-center">
                        <p className="text-2xl font-extrabold text-[#7047EB]">
                          <AnimatedNumber target={s.value} suffix={s.suffix} />
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section id="reviews" className="py-20 lg:py-28 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 text-amber-700 text-sm font-semibold mb-4">
                <MessageCircle className="w-4 h-4" /> Business Owners Kya Kehte Hain
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
                Har Business Mein <span className="text-[#7047EB]">Kaam Aata Hai</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="h-full bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow flex flex-col">
                  <Quote className="w-7 h-7 text-purple-200 mb-3" />
                  <p className="text-gray-700 mb-5 leading-relaxed flex-1 text-sm">{t.text}</p>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">
                      {t.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-bold">{t.name}</p>
                      <p className="text-xs text-gray-500">{t.shop}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="relative bg-gradient-to-br from-[#7047EB] to-[#3B82F6] rounded-3xl p-8 sm:p-12 text-center overflow-hidden shadow-2xl shadow-purple-500/30">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl" />

              <div className="relative">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4">
                  Aapke Business ke liye Loyalty Shuru Karein
                </h2>
                <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
                  Salon, cafe, kirana ya clinic — chahe jo bhi ho, aaj hi free mein shuru karein aur
                  customers ko loyal banayein.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/register">
                    <Button
                      size="lg"
                      className="group bg-white text-[#7047EB] hover:bg-gray-50 text-lg px-8 py-4 rounded-xl shadow-lg font-bold"
                    >
                      <Rocket className="w-5 h-5 mr-2 group-hover:translate-y-0.5 transition-transform" />
                      Apna Business Shuru Karein
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-2 border-white/40 text-white hover:bg-white/10 text-lg px-8 py-4 rounded-xl"
                    >
                      Dashboard Mein Sign In
                      <ArrowUpRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-8 text-white/70 text-sm">
                  <span className="flex items-center gap-1.5"><Shield className="w-4 h-4" /> SSL Secured</span>
                  <span className="flex items-center gap-1.5"><Store className="w-4 h-4" /> 500+ Businesses</span>
                  <span className="flex items-center gap-1.5"><Star className="w-4 h-4" /> 4.9 Rating</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="py-10 border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#7047EB] to-[#3B82F6] flex items-center justify-center">
                <Store className="w-4 h-4 text-white" />
              </div>
              <div className="leading-none">
                <span className="font-extrabold text-gray-900">
                  Guppshup <span className="text-[#7047EB]">Loyalty</span>
                </span>
                <p className="text-[10px] text-gray-400 font-medium tracking-wide">Har Business ke liye</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {navItems.map((l) => (
                <Link key={l.label} href={l.href} className="text-sm text-gray-500 hover:text-[#7047EB] transition-colors">
                  {l.label}
                </Link>
              ))}
            </div>

            <p className="text-sm text-gray-400">A white-label loyalty platform by Guppshup</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
