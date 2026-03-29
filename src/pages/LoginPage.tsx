import React, { useState } from "react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, Mail, Lock, ShieldCheck } from "lucide-react";
import { api } from "../lib/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const data = await api.auth.login({ email, password });
      api.auth.saveToken(data.token);
      localStorage.setItem("authUser", JSON.stringify(data.user));
      navigate("/");
    } catch (err: any) {
      setError(err?.message || "Unable to login. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-zinc-900 min-h-screen py-24 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 rounded-3xl border border-white/5 p-8 md:p-12 relative overflow-hidden"
        >
          <div className="absolute -top-24 -left-16 w-56 h-56 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-16 w-56 h-56 bg-white/5 rounded-full blur-3xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs uppercase tracking-widest font-bold mb-6">
              <ShieldCheck className="w-4 h-4" />
              Secure Member Access
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Welcome Back</h1>
            <p className="text-zinc-400 max-w-md">
              Sign in to manage inquiries, save favorite classics, and continue your collection journey.
            </p>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-zinc-900/80 rounded-2xl border border-white/10 p-4">
                <p className="text-zinc-500 uppercase text-xs tracking-widest font-bold mb-2">Experience</p>
                <p className="text-white font-semibold">Personalized Concierge</p>
              </div>
              <div className="bg-zinc-900/80 rounded-2xl border border-white/10 p-4">
                <p className="text-zinc-500 uppercase text-xs tracking-widest font-bold mb-2">Collection</p>
                <p className="text-white font-semibold">Track Saved Vehicles</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-zinc-950 rounded-3xl border border-white/5 p-8 md:p-12"
        >
          <h2 className="text-2xl font-serif font-bold text-white mb-6">Login</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest mb-2 font-bold">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl py-4 pl-11 pr-4 text-white focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest mb-2 font-bold">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl py-4 pl-11 pr-4 text-white focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            {error && (
              <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-amber-600 hover:bg-amber-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-zinc-500 text-sm text-center">
            New here?{" "}
            <Link to="/register" className="text-amber-500 hover:text-amber-400 font-semibold transition-colors">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
