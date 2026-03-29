import React, { useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, Mail, LogIn } from "lucide-react";
import { api } from "../lib/api";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@classiccar.com");
  const [password, setPassword] = useState("Admin@123");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const data = await api.admin.login({ email, password });
      api.admin.saveToken(data.token);
      navigate("/admin/dashboard");
    } catch (err: any) {
      setError(err?.message || "Unable to login as admin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-zinc-900 min-h-screen py-24 px-4">
      <div className="max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 rounded-3xl border border-white/10 p-8 md:p-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs uppercase tracking-widest font-bold mb-6">
            <ShieldCheck className="w-4 h-4" />
            Admin Access
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-3">Admin Login</h1>
          <p className="text-zinc-400 mb-8">Sign in with fixed admin credentials to manage user requests and approvals.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest mb-2 font-bold">Admin Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl py-4 pl-11 pr-4 text-white focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="admin@classiccar.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-500 text-xs uppercase tracking-widest mb-2 font-bold">Admin Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl py-4 pl-11 pr-4 text-white focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="Enter admin password"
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
                  <span>Login as Admin</span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
