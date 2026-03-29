import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ShieldCheck, ArrowRight, LayoutDashboard, LogIn } from "lucide-react";

export default function AdminPage() {
  return (
    <div className="bg-zinc-900 min-h-screen py-24 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 border border-white/10 rounded-3xl p-8 md:p-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs uppercase tracking-widest font-bold mb-6">
            <ShieldCheck className="w-4 h-4" />
            Admin Portal
          </div>

          <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-4">Administration</h1>
          <p className="text-zinc-400 max-w-2xl mb-10">
            Access the admin area to review contact requests, vehicle inquiries, and manage approvals.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/admin/login"
              className="group rounded-2xl border border-white/10 bg-zinc-900/70 p-6 hover:border-amber-500/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <LogIn className="w-5 h-5 text-amber-400" />
                <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Admin Login</h2>
              <p className="text-zinc-400 text-sm">Sign in with admin credentials to continue.</p>
            </Link>

            <Link
              to="/admin/dashboard"
              className="group rounded-2xl border border-white/10 bg-zinc-900/70 p-6 hover:border-amber-500/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <LayoutDashboard className="w-5 h-5 text-amber-400" />
                <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Dashboard</h2>
              <p className="text-zinc-400 text-sm">Go directly to requests and approvals.</p>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
