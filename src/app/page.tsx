"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  ChevronLeft,
  ChevronRight,
  Plus,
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

/* ─── Scratch & Win Card (live demo) ─────────────────── */
const PRIZES = [
  { label: "500 Pts + FREE Latte", icon: Coffee, color: "from-amber-400 to-orange-500" },
  { label: "₹500 OFF Next Order", icon: Ticket, color: "from-purple-500 to-blue-500" },
  { label: "50 Pts + Free Haircut", icon: Scissors, color: "from-pink-500 to-rose-500" },
  { label: "200 Pts Bonus", icon: Gift, color: "from-green-500 to-emerald-500" },
];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const angle = (i / 36) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 80 + Math.random() * 140;
        return {
          key: i,
          cx: Math.cos(angle) * dist,
          cy: Math.sin(angle) * dist + 30,
          color: ["#7047EB", "#3B82F6", "#F59E0B", "#10B981", "#EC4899", "#F97316"][i % 6],
          delay: Math.random() * 0.15,
          size: 5 + Math.random() * 5,
        };
      }),
    []
  );
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.key}
          className="absolute left-1/2 top-1/2 rounded-sm"
          style={{
            width: p.size,
            height: p.size,
            background: p.color,
            ["--cx" as string]: `${p.cx}px`,
            ["--cy" as string]: `${p.cy}px`,
            animation: `confetti-burst 1.2s ease-out ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
}

function ScratchDemo() {
  const [prizeIndex, setPrizeIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scratchingRef = useRef(false);
  const progressRef = useRef(0);
  const revealedRef = useRef(false);
  const lastCheckRef = useRef(0);

  const P = PRIZES[prizeIndex];

  const drawScratchLayer = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#f6d55c");
    grad.addColorStop(0.5, "#d9a52e");
    grad.addColorStop(1, "#f6d55c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 8;
    for (let i = -h; i < w; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(110,70,0,0.85)";
    ctx.font = `bold ${Math.max(12, Math.round(w / 15))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SCRATCH ME", w / 2, h / 2 - 12);
    ctx.font = `${Math.max(10, Math.round(w / 32))}px system-ui, sans-serif`;
    ctx.fillStyle = "rgba(110,70,0,0.55)";
    ctx.fillText("Ungli se ragdo — prize milega", w / 2, h / 2 + 20);
  };

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    const step = 4 * 24; // sample every 24 pixels
    for (let i = 3; i < data.length; i += step) {
      total++;
      if (data[i] < 128) cleared++;
    }
    progressRef.current = total ? cleared / total : 0;
    if (progressRef.current > 0.5) {
      revealedRef.current = true;
      setRevealed(true);
    }
  };

  const scratchAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * dpr;
    const y = (e.clientY - rect.top) * dpr;
    ctx.globalCompositeOperation = "destination-out";
    const r = 24 * dpr;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";

    const now = performance.now();
    if (now - lastCheckRef.current > 140) {
      lastCheckRef.current = now;
      checkProgress();
    }
  };

  // Naya prize = naya card; reveal ke 4.2 sec baad agla prize auto rotate
  useEffect(() => {
    revealedRef.current = false;
    progressRef.current = 0;
    lastCheckRef.current = 0;
    setRevealed(false);
    drawScratchLayer();
    const t = setTimeout(() => {
      if (revealedRef.current) setPrizeIndex((i) => (i + 1) % PRIZES.length);
    }, 4200);
    return () => clearTimeout(t);
  }, [prizeIndex]);

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Scratch area */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{ aspectRatio: "16 / 10" }}
      >
        {/* Prize layer */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br ${P.color} transition-opacity duration-500 ${
            revealed ? "opacity-100" : "opacity-0"
          }`}
        >
          <P.icon className="w-10 h-10 text-white/90" />
          <p className="text-white font-extrabold text-lg text-center px-4 drop-shadow">{P.label}</p>
          {revealed && <Confetti key={prizeIndex} />}
        </div>

        {/* Scratch layer */}
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none select-none transition-opacity duration-500 ${
            revealed ? "opacity-0" : "opacity-100"
          }`}
          onPointerDown={(e) => {
            scratchingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e);
          }}
          onPointerMove={(e) => {
            if (!scratchingRef.current) return;
            scratchAt(e);
          }}
          onPointerUp={() => {
            scratchingRef.current = false;
            checkProgress();
          }}
          onPointerCancel={() => {
            scratchingRef.current = false;
          }}
        />
      </div>

      <div className="flex items-center justify-between mt-4 text-[11px] text-gray-500 gap-2">
        <span>{revealed ? "Prize mil gaya! 🎉" : "Scratch karke dekhein"}</span>
        <button
          onClick={() => setPrizeIndex((i) => (i + 1) % PRIZES.length)}
          className="text-[#7047EB] font-semibold hover:underline text-left"
        >
          Naya prize try karein
        </button>
      </div>
    </div>
  );
}

/* ─── Demo slides: WhatsApp / Levels / Referral / Reports ─── */

function WhatsAppDemo({ isActive }: { isActive: boolean }) {
  const [msgStep, setMsgStep] = useState(0);
  useEffect(() => {
    if (!isActive) return;
    setMsgStep(0);
    const t1 = setTimeout(() => setMsgStep(1), 1200);
    const t2 = setTimeout(() => setMsgStep(2), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isActive]);
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 rounded-2xl overflow-hidden bg-[#e7f3e8] flex flex-col">
        {/* Chat header */}
        <div className="flex items-center justify-between px-3 py-2 bg-white/80 border-b border-green-100">
          <span className="text-[10px] font-bold text-gray-600 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-green-400 text-white flex items-center justify-center text-[8px]">A</span>
            Aarav (Customer)
          </span>
          <span className="text-[9px] font-bold text-green-600 bg-green-100 rounded-full px-2 py-0.5">Auto WhatsApp ON</span>
        </div>
        <div className="flex-1 flex flex-col gap-2 p-3 overflow-hidden">
          {msgStep >= 0 && (
            <div
              className="self-start max-w-[85%] bg-white rounded-2xl rounded-tl-sm px-3 py-2 shadow"
              style={{ animation: "chat-in 0.45s ease-out both" }}
            >
              <p className="text-[11px] font-bold text-gray-800 mb-0.5">Guppshup Loyalty</p>
              <p className="text-[11px] text-gray-700 leading-snug">
                🎉 Aapke <b>+25 pts</b> mil gaye! Total: <b>2,475 pts</b>
              </p>
              <p className="text-[9px] text-gray-400 mt-1">10:42 AM</p>
            </div>
          )}
          {msgStep >= 1 && (
            <div
              className="self-end max-w-[80%] bg-green-500 text-white rounded-2xl rounded-tr-sm px-3 py-2 shadow"
              style={{ animation: "chat-in 0.45s ease-out both" }}
            >
              <p className="text-[11px] leading-snug">
                Wah! 🙌 Kal wapas aaoon ga, scratch card bhi kar loonga.
              </p>
              <p className="text-[9px] text-white/60 mt-1 text-right">10:43 AM ✓✓</p>
            </div>
          )}
          {msgStep === 1 && (
            <div
              className="self-start bg-white rounded-2xl px-3 py-2.5 shadow flex gap-1"
              style={{ animation: "chat-in 0.3s ease-out both" }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-gray-400"
                  style={{ animation: `typing-dot 1.2s ease-in-out ${i * 0.18}s infinite` }}
                />
              ))}
            </div>
          )}
          {msgStep >= 2 && (
            <div
              className="self-start max-w-[85%] bg-white rounded-2xl rounded-tl-sm px-3 py-2 shadow"
              style={{ animation: "chat-in 0.45s ease-out both" }}
            >
              <p className="text-[11px] text-gray-700 leading-snug">
                🎁 Aap ab <b>Gold Member</b> ban gaye! Ab har sale par <b>1.5x points</b> milein.
              </p>
              <p className="text-[9px] text-gray-400 mt-1">10:44 AM</p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500 gap-2">
        <span>Har sale ke baad aisa hi message jaata hai — apne aap.</span>
      </div>
    </div>
  );
}

function LiveLevels({ isActive }: { isActive: boolean }) {
  const [lvl, setLvl] = useState(0);
  useEffect(() => {
    if (!isActive) return;
    setLvl(0);
    const t1 = setTimeout(() => setLvl(1), 900);
    const t2 = setTimeout(() => setLvl(2), 1900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isActive]);
  const tiers = [
    { name: "Bronze", pts: 0, mult: "1x", color: "from-amber-700 to-amber-800" },
    { name: "Silver", pts: 500, mult: "1.25x", color: "from-slate-400 to-slate-500" },
    { name: "Gold", pts: 2000, mult: "1.5x", color: "from-amber-400 to-yellow-500" },
  ];
  const current = tiers[lvl];
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 rounded-2xl bg-gradient-to-br from-gray-50 to-purple-50 border border-gray-100 p-4 flex flex-col justify-center gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${current.color} flex items-center justify-center shadow-lg transition-all duration-500`}>
              <Award className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-gray-900">{current.name} Member</p>
              <p className="text-[11px] text-gray-500">
                Ab tak <b className="text-gray-700">{2450 + lvl * 500} pts</b> · {current.mult} multiplier
              </p>
            </div>
          </div>
          {lvl === 2 && (
            <span className="text-[10px] font-bold text-amber-600 bg-amber-100 rounded-full px-2 py-1" style={{ animation: "scale-in 0.4s ease-out both" }}>
              ✨ Level Up!
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {tiers.map((t, i) => (
            <div key={t.name} className="flex items-center gap-2.5">
              <span
                className={`w-16 text-[11px] font-bold ${
                  i === lvl ? "text-gray-900" : i < lvl ? "text-gray-500" : "text-gray-400"
                } ${i === 2 && lvl === 2 ? "text-amber-600" : ""}`}
              >
                {t.name}
              </span>
              <div className="flex-1 h-2.5 bg-gray-200/70 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${t.color} transition-all duration-700 ease-out ${
                    i < lvl ? "opacity-40" : ""
                  }`}
                  style={{ width: i < lvl ? "100%" : i === lvl ? (i === 2 ? "100%" : "100%") : "0%" }}
                />
              </div>
              {i <= lvl && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500 gap-2">
        <span>Spend zyada → level up → points par 1.5x. Retention apne aap aata hai.</span>
      </div>
    </div>
  );
}

function ReferralDemo({ isActive }: { isActive: boolean }) {
  const [earned, setEarned] = useState(false);
  useEffect(() => {
    if (!isActive) return;
    setEarned(false);
    const t = setTimeout(() => setEarned(true), 1400);
    return () => clearTimeout(t);
  }, [isActive]);
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-100 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-center gap-3">
          <div
            className="w-12 h-12 rounded-2xl bg-white shadow-lg flex items-center justify-center"
            style={{ animation: "scale-in 0.4s ease-out both" }}
          >
            <span className="text-sm font-extrabold text-[#7047EB]">A</span>
          </div>
          <div className="relative flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg ${
                earned ? "bg-gradient-to-br from-green-400 to-emerald-500" : "bg-gray-300"
              } transition-all duration-500`}
            >
              {earned ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </div>
            <div className="flex gap-0.5 mt-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`w-1 h-1 rounded-full ${earned ? "bg-green-500" : "bg-gray-300"}`} />
              ))}
            </div>
            <p className="text-[10px] font-bold text-gray-700 mt-1">Riya join ho gayi ✓</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white shadow-lg flex items-center justify-center">
            <span className="text-sm font-extrabold text-green-600">R</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div
            className={`rounded-xl p-3 text-center transition-all duration-500 ${
              earned ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg scale-105" : "bg-white text-gray-400"
            }`}
            style={earned ? { animation: "scale-in 0.5s ease-out both" } : undefined}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider">Aap ko</p>
            <p className="text-lg font-extrabold">+100 pts</p>
          </div>
          <div
            className={`rounded-xl p-3 text-center transition-all duration-500 ${
              earned ? "bg-gradient-to-br from-blue-400 to-indigo-500 text-white shadow-lg scale-105" : "bg-white text-gray-400"
            }`}
            style={earned ? { animation: "scale-in 0.5s ease-out 0.15s both" } : undefined}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider">Dost ko</p>
            <p className="text-lg font-extrabold">+100 pts</p>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500 gap-2">
        <span>Dost laao → dono ko reward. Apne aap se growth.</span>
      </div>
    </div>
  );
}

function ReportsDemo() {
  const bars = [40, 65, 45, 80, 60, 95];
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 rounded-2xl bg-gray-50 border border-gray-100 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-gray-500">Aaj ka Revenue</p>
            <p className="text-2xl font-extrabold text-gray-900">₹48,250</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-gray-500">Loyalty Rate</p>
            <p className="text-lg font-extrabold text-green-600">68%</p>
          </div>
        </div>

        <div className="flex-1 flex items-end gap-2">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full bg-gray-200/60 rounded-t-lg overflow-hidden relative" style={{ height: "100%" }}>
                <div
                  className={`absolute bottom-0 w-full rounded-t-lg ${
                    i === 5 ? "bg-gradient-to-t from-[#7047EB] to-blue-400" : "bg-gray-300"
                  }`}
                  style={{
                    height: `${h}%`,
                    animation: "grow-bar 1s ease-out both",
                    ["--bh" as string]: `${h}%`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                />
              </div>
              <span className="text-[9px] text-gray-400 font-semibold">{["Sa", "So", "Ma", "Bu", "F", "Sh", "R"][i % 7]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500 gap-2">
        <span>Kya chala, kya nahi — ek hi dashboard par.</span>
      </div>
    </div>
  );
}

/* ─── Hero Demo Slider (Scratch + WhatsApp + Levels + Referral + Reports + Coins) ─── */
const DEMO_SLIDES = [
  { key: "scratch", icon: Sparkles, label: "Scratch & Win" },
  { key: "whatsapp", icon: MessageCircle, label: "Auto WhatsApp" },
  { key: "levels", icon: Award, label: "Customer Levels" },
  { key: "referral", icon: Users, label: "Referral" },
  { key: "reports", icon: BarChart3, label: "Reports" },
];

const AUTO_ROTATE_MS = 3000;

function DemoSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((i) => (i + 1) % DEMO_SLIDES.length), AUTO_ROTATE_MS);
    return () => clearInterval(t);
  }, [paused]);

  const go = (i: number) => setActive(((i % DEMO_SLIDES.length) + DEMO_SLIDES.length) % DEMO_SLIDES.length);

  const coinData = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        key: i,
        // Evenly across the whole card — full circles, no middle gap, no edge clipping
        left: 4 + (i * 84) / 9,
        // Same duration, evenly offset delays → coins fill the whole vertical range, no clumping
        delay: i * 0.6,
        dur: 6,
        sx: -6 + (i % 4) * 6,
        size: 30,
      })),
    []
  );

  return (
    <div
      className="relative w-full max-w-md sm:max-w-lg mx-auto"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (dx < -40) go(active + 1);
        else if (dx > 40) go(active - 1);
        touchX.current = null;
      }}
    >
      {/* Slider card */}
      <div className="relative glass-card rounded-3xl p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shrink-0">
              {(() => {
                const s = DEMO_SLIDES[active];
                return <s.icon className="w-4 h-4 text-white" />;
              })()}
            </div>
            <div className="leading-tight min-w-0">
              <p className="text-gray-900 font-bold text-sm truncate">{DEMO_SLIDES[active].label}</p>
              <p className="text-gray-500 text-[11px]">Live demo — khud try karein</p>
            </div>
          </div>
          <button
            onClick={() => go(active + 1)}
            className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[#7047EB] hover:border-purple-300 transition-colors shrink-0"
            aria-label="Next demo"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="relative h-[320px] sm:h-[360px] overflow-hidden">
          <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${active * 100}%)` }}>
            <div key={`scratch-${active === 0}`} className="w-full shrink-0 h-full"><ScratchDemo /></div>
            <div key={`wa-${active === 1}`} className="w-full shrink-0 h-full"><WhatsAppDemo isActive={active === 1} /></div>
            <div key={`lvl-${active === 2}`} className="w-full shrink-0 h-full"><LiveLevels isActive={active === 2} /></div>
            <div key={`ref-${active === 3}`} className="w-full shrink-0 h-full"><ReferralDemo isActive={active === 3} /></div>
            <div key={`rep-${active === 4}`} className="w-full shrink-0 h-full"><ReportsDemo /></div>
          </div>
        </div>

        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mt-4">
          {DEMO_SLIDES.map((s, i) => (
            <button
              key={s.key}
              onClick={() => go(i)}
              aria-label={s.label}
              className={`rounded-full transition-all duration-300 ${
                i === active ? "w-6 h-2 bg-[#7047EB]" : "w-2 h-2 bg-gray-300 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Coins — in front of the card, spread evenly across its full width */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        {coinData.map((c) => (
          <span
            key={c.key}
            className="absolute bottom-0 rounded-full flex items-center justify-center font-black bg-gradient-to-br from-yellow-300 via-amber-400 to-amber-500 ring-2 ring-amber-100/90 shadow-[0_3px_12px_rgba(166,110,0,0.55)]"
            style={{
              left: `${c.left}%`,
              width: c.size,
              height: c.size,
              fontSize: Math.round(c.size * 0.44),
              color: "#6b3f02",
              textShadow: "0 1px 1px rgba(255,255,255,0.6)",
              animation: `coin-rise ${c.dur}s linear ${c.delay}s infinite`,
              ["--sx" as string]: `${c.sx}px`,
            }}
          >
            ₹
          </span>
        ))}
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
    <div className="min-h-screen bg-[#F5F4FB] text-gray-900 overflow-x-hidden">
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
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
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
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

            {/* Right - Live Scratch Card */}
            <Reveal delay={200} className="w-full sm:w-auto">
              <DemoSlider />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── INDUSTRIES / FOR EVERY BUSINESS ─── */}
      <section id="businesses" className="py-14 lg:py-20 bg-white">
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
                <div className="group h-full bg-white rounded-2xl p-5 border border-purple-100 shadow-[0_2px_14px_-4px_rgba(112,71,235,0.14)] hover:shadow-[0_14px_30px_-8px_rgba(112,71,235,0.28)] hover:-translate-y-1 transition-all duration-300 text-center">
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
      <section className="py-8 border-y border-purple-100/60">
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
      <section id="features" className="py-20 lg:py-28 bg-white">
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
                <div className="group h-full bg-white rounded-2xl p-6 border border-purple-100 shadow-[0_2px_14px_-4px_rgba(112,71,235,0.14)] hover:shadow-[0_16px_32px_-8px_rgba(112,71,235,0.28)] hover:-translate-y-1 transition-all duration-300">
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
      <section id="how-it-works" className="py-20 lg:py-28">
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
                <div className="relative h-full text-center p-6 bg-white rounded-2xl border border-purple-100 shadow-[0_2px_14px_-4px_rgba(112,71,235,0.14)] hover:shadow-[0_14px_30px_-8px_rgba(112,71,235,0.28)] transition-all">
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
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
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

                <div className="relative bg-white rounded-3xl border border-purple-100 shadow-[0_20px_50px_-12px_rgba(112,71,235,0.25)] p-6 sm:p-8">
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
      <section id="reviews" className="py-20 lg:py-28">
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
                <div className="h-full bg-white rounded-2xl p-6 border border-purple-100 shadow-[0_2px_14px_-4px_rgba(112,71,235,0.14)] hover:shadow-[0_14px_30px_-8px_rgba(112,71,235,0.28)] transition-all flex flex-col">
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
      <section className="py-20 lg:py-28 bg-white">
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
