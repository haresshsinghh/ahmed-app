"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Users, Gift, Ticket, ArrowRight, CheckCircle, Zap, Shield, BarChart3 } from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Users,
      title: "Customer Management",
      description: "Easily manage customer profiles with mobile-based lookup and repair history tracking.",
      color: "text-blue-600",
    },
    {
      icon: Ticket,
      title: "Loyalty Rewards",
      description: "Automatically award points for every repair and let customers redeem for exciting gifts.",
      color: "text-purple-600",
    },
    {
      icon: Gift,
      title: "Scratch & Win",
      description: "Engage customers with interactive scratch cards that reveal instant bonus points and prizes.",
      color: "text-green-600",
    },
    {
      icon: BarChart3,
      title: "Smart Reports",
      description: "Track business growth with detailed analytics on revenue, customers, and repair trends.",
      color: "text-orange-600",
    },
  ];

  const steps = [
    { number: "1", title: "Register Customer", description: "Enter customer name and mobile number. Existing customers are automatically detected." },
    { number: "2", title: "Process Repair", description: "Record repair details, charges, and payment. Points are calculated automatically." },
    { number: "3", title: "Scratch & Win", description: "Customer gets a scratch card with bonus points or prizes. Instant engagement!" },
    { number: "4", title: "Redeem Rewards", description: "Customers redeem points for gifts, keeping them coming back for more." },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600 text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl"></div>
        <nav className="relative z-10 flex items-center justify-between max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-2">
            <Smartphone className="w-8 h-8" />
            <span className="text-xl font-bold">QuickFix Loyalty</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-white hover:bg-white/20">Login</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-white text-purple-700 hover:bg-white/90">Get Started</Button>
            </Link>
          </div>
        </nav>
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="max-w-3xl">
            <Badge className="mb-6 bg-white/20 text-white border-white/30">
              <Zap className="w-3 h-3 mr-1" /> Trusted by 500+ Repair Shops
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Transform Your Repair Shop with{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-200">Smart Loyalty</span>
            </h1>
            <p className="text-xl text-purple-100 mb-8 leading-relaxed">
              The complete CRM solution for mobile repair shops. Earn points, scratch cards,
              and build lasting customer relationships that keep them coming back.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/register">
                <Button size="lg" className="bg-white text-purple-700 hover:bg-white/90 text-lg px-8">
                  Start Free Trial <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-lg px-8">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need to Grow</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">Powerful features designed specifically for mobile repair shops.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <Card key={i} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center mb-4">
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-500">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">Get started in minutes and transform your customer experience.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="relative text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-white flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg">
                  {step.number}
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Why Shop Owners Love QuickFix Loyalty</h2>
              <p className="text-lg text-gray-500 mb-8">Stop losing customers to competitors. Build a loyal community with rewards that matter.</p>
              <div className="space-y-4">
                {[
                  "Automated loyalty point calculation on every transaction",
                  "Interactive scratch cards that delight customers",
                  "Gift redemption system with inventory tracking",
                  "Complete analytics and business reports",
                  "Easy customer management with mobile-based lookup",
                  "WhatsApp notifications for transactions and rewards",
                ].map((benefit, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <Card className="border-0 shadow-2xl">
              <CardContent className="p-8">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Secure & Reliable</h3>
                      <p className="text-sm text-gray-500">Your data is safe with enterprise-grade security</p>
                    </div>
                  </div>
                  <div className="h-px bg-gray-200"></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">500+</p>
                      <p className="text-sm text-gray-500">Active Shops</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">50K+</p>
                      <p className="text-sm text-gray-500">Customers</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">1M+</p>
                      <p className="text-sm text-gray-500">Transactions</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold text-orange-600">10M+</p>
                      <p className="text-sm text-gray-500">Points Awarded</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-purple-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Transform Your Business?</h2>
          <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">Join hundreds of repair shops already using QuickFix Loyalty.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-purple-700 hover:bg-white/90 text-lg px-8">
                Create Your Shop Now <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-lg px-8">Sign In to Dashboard</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-50 border-t">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-400">
          <p>QuickFix Loyalty - Mobile Repair Shop Management System</p>
        </div>
      </footer>
    </div>
  );
}
