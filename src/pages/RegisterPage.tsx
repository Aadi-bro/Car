import React, { useState } from "react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Mail, Lock, UserCircle2 } from "lucide-react";
import { api } from "../lib/api";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const data = await api.auth.register({ fullName, email, password });
      api.auth.saveToken(data.token);
      localStorage.setItem("authUser", JSON.stringify(data.user));
      navigate("/");
    } catch (err: any) {
      setError(err?.message || "Unable to create account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-zinc-900 min-h-screen py-24 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 rounded-3xl border border-white/5 p-8 md:p-12 relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-12 w-64 h-64 bg-white/5 rounded-full blur-3xl" />

          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-3">Create Account</h1>
            <p className="text-zinc-400 mb-8">
              Join Vintage Cars to save favorites, track inquiries, and stay updated on exclusive arrivals.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-zinc-500 text-xs uppercase tracking-widest mb-2 font-bold">Full Name</label>
                <div className="relative">
                  <UserCircle2 className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl py-4 pl-11 pr-4 text-white focus:outline-none focus:border-amber-500 transition-colors"
                    placeholder="John Doe"
                  />
                </div>
              </div>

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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-zinc-500 text-xs uppercase tracking-widest mb-2 font-bold">Confirm Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl py-4 pl-11 pr-4 text-white focus:outline-none focus:border-amber-500 transition-colors"
                      placeholder="Repeat password"
                    />
                  </div>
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
                    <UserPlus className="w-5 h-5" />
                    <span>Create Account</span>
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-zinc-500 text-sm text-center">
              Already have an account?{" "}
              <Link to="/login" className="text-amber-500 hover:text-amber-400 font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
