"use client";

import { useState, useEffect } from "react";
import { Ticket, Sparkles, User } from "lucide-react";

export default function CustomerScratchPage() {
  const [isScratched, setIsScratched] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code) {
      setLoading(false);
      return;
    }

    fetch(`/api/customer/scratch?code=${code}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.card) setData(d.card);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleScratch = () => {
    if (isScratched) return;
    setIsScratched(true);
    setTimeout(() => setRevealed(true), 500);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)" }}>
        <div className="text-center">
          <div className="text-6xl mb-4">🎫</div>
          <h1 className="text-xl font-bold text-white mb-2">Scratch Card Not Found</h1>
          <p className="text-white/70 mb-4">This scratch card is invalid or has expired.</p>
          <a href="/" className="text-white font-medium underline">Go to Home</a>
        </div>
      </div>
    );
  }

  if (data.is_scratched) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)" }}>
        <div className="text-center animate-scratch-reveal">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-white mb-2">Already Scratched!</h1>
          <p className="text-white/70 mb-4">You already revealed your reward</p>
          <div className="bg-white rounded-2xl p-6 shadow-lg border max-w-sm mx-auto">
            <p className="text-sm text-gray-500 mb-1">Your Reward</p>
            <p className="text-lg font-semibold text-purple-600">
              {data.reward_type === "points" ? `⭐ ${data.reward_value} Bonus Points` :
                data.reward_type === "gift_coupon" ? `🎟️ Coupon: ${data.reward_value}` :
                  "😊 Better luck next time!"}
            </p>
          </div>
          <a href="/" className="inline-flex items-center gap-1 text-white mt-4 text-sm underline">
            Go Home <User size={14} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)" }}>
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
            <Sparkles size={16} className="text-yellow-300" />
            <span className="text-white text-sm font-medium">Congratulations!</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Scratch & Win!</h1>
          <p className="text-white/70">You earned a scratch card for your recent purchase</p>
        </div>

        {/* Scratch Card */}
        <div className="relative mx-auto" style={{ maxWidth: "320px" }}>
          <div className="relative rounded-3xl overflow-hidden shadow-2xl" style={{ aspectRatio: "3/4" }}>
            {/* Back card (revealed) */}
            <div className={`absolute inset-0 bg-white rounded-3xl flex flex-col items-center justify-center p-6 transition-opacity duration-500 ${revealed ? "opacity-100" : "opacity-0"}`}>
              <div className="text-6xl mb-4 animate-float">🎁</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">You Won!</h2>
              <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl p-4 w-full text-center">
                <p className="text-purple-600 font-bold text-lg">
                  {data.reward_type === "points" ? `⭐ ${data.reward_value} Bonus Points` :
                    data.reward_type === "gift_coupon" ? `🎟️ ${data.reward_value}` :
                      "😊 No Reward"}
                </p>
              </div>
              <p className="text-gray-400 text-xs mt-4">Code: {data.unique_code}</p>
            </div>

            {/* Front scratch overlay */}
            <div
              className={`absolute inset-0 scratch-overlay flex flex-col items-center justify-center rounded-3xl cursor-pointer ${revealed || isScratched ? "opacity-0 pointer-events-none" : "opacity-100"}`}
              onClick={handleScratch}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <Ticket size={32} className="text-white" />
                </div>
                <p className="text-white font-bold text-xl mb-1">SCRATCH HERE</p>
                <p className="text-white/60 text-sm">Tap to reveal your reward</p>
              </div>
              {!isScratched && (
                <div className="absolute bottom-8 left-0 right-0 text-center">
                  <div className="inline-flex items-center gap-1 bg-white/20 rounded-full px-4 py-2">
                    <Sparkles size={14} className="text-yellow-300 animate-sparkle" />
                    <span className="text-white text-xs">Tap the card!</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="flex justify-center gap-4 mt-8">
          <a href="/" className="bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-white/30 transition flex items-center gap-2">
            <User size={16} />
            My Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
