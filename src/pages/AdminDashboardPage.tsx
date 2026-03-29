import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { ClipboardCheck, CheckCircle2, Clock3, RefreshCw, LogOut } from "lucide-react";
import { api } from "../lib/api";

interface Inquiry {
  id: string;
  carId?: string;
  carName?: string;
  fullName: string;
  email: string;
  phone?: string;
  city?: string;
  message?: string;
  type?: string;
  status?: string;
  dealerDetailsSent?: boolean;
  assignedDealer?: Dealer | null;
  createdAt: string;
}

interface Dealer {
  id: string;
  name: string;
  phone: string;
  city: string;
  state: string;
}

interface ContactRequest {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message?: string;
  status?: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [contacts, setContacts] = useState<ContactRequest[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchRequests = async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    setError("");

    try {
      const data = await api.admin.getRequests();
      setInquiries(data.inquiries || []);
      setContacts(data.contacts || []);
      setDealers(data.dealers || []);
    } catch (err: any) {
      const message = err?.message || "Unable to load admin requests";
      setError(message);
      if (message.toLowerCase().includes("unauthorized") || message.toLowerCase().includes("invalid token")) {
        api.admin.clearToken();
        navigate("/admin/login");
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!api.admin.getToken()) {
      navigate("/admin/login");
      return;
    }

    fetchRequests();
  }, [navigate]);

  const pendingCount = useMemo(() => {
    const pendingInquiries = inquiries.filter((item) => item.status !== "approved").length;
    const pendingContacts = contacts.filter((item) => item.status !== "approved").length;
    return pendingInquiries + pendingContacts;
  }, [inquiries, contacts]);

  const approveInquiry = async (id: string) => {
    try {
      const approved = await api.admin.approveInquiry(id);
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "approved",
                dealerDetailsSent: approved?.dealer_details_sent ?? item.dealerDetailsSent,
                assignedDealer: approved?.assignedDealer ?? item.assignedDealer ?? null,
              }
            : item,
        ),
      );
    } catch (err: any) {
      setError(err?.message || "Unable to approve inquiry");
    }
  };

  const approveContact = async (id: string) => {
    try {
      await api.admin.approveContact(id);
      setContacts((prev) => prev.map((item) => (item.id === id ? { ...item, status: "approved" } : item)));
    } catch (err: any) {
      setError(err?.message || "Unable to approve contact request");
    }
  };

  const logout = () => {
    api.admin.clearToken();
    navigate("/admin/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-900 flex items-center justify-center text-zinc-300">
        <div className="w-10 h-10 border-2 border-zinc-500 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 min-h-screen py-20 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 border border-white/10 rounded-3xl p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-white">Admin Dashboard</h1>
              <p className="text-zinc-400 mt-2">Handle user requests and approve submissions.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => fetchRequests(true)}
                className="px-4 py-2 rounded-xl border border-white/10 text-zinc-200 hover:text-white hover:border-amber-500 transition-colors flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <button
                onClick={logout}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition-colors flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-4">
              <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold mb-2">Pending Requests</p>
              <p className="text-2xl font-bold text-white flex items-center gap-2">
                <Clock3 className="w-5 h-5 text-amber-500" />
                {pendingCount}
              </p>
            </div>
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-4">
              <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold mb-2">Inquiries</p>
              <p className="text-2xl font-bold text-white">{inquiries.length}</p>
            </div>
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-4">
              <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold mb-2">Contact Requests</p>
              <p className="text-2xl font-bold text-white">{contacts.length}</p>
            </div>
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-4">
              <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold mb-2">Dealers</p>
              <p className="text-2xl font-bold text-white">{dealers.length}</p>
            </div>
          </div>

          {error && <p className="text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3 mt-6">{error}</p>}
        </motion.div>

        <section className="space-y-4">
          <h2 className="text-xl font-serif text-white flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-amber-500" />
            Vehicle Inquiries
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {inquiries.map((item) => (
              <div key={item.id} className="bg-zinc-950 border border-white/10 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-white font-semibold">{item.fullName}</p>
                    <p className="text-zinc-400 text-sm">{item.email}</p>
                    <p className="text-zinc-500 text-sm mt-1">{item.carName || "General Inquiry"}</p>
                  </div>
                  {item.status === "approved" ? (
                    <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Approved
                    </span>
                  ) : (
                    <button
                      onClick={() => approveInquiry(item.id)}
                      className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs uppercase tracking-wider font-bold"
                    >
                      Approve
                    </button>
                  )}
                </div>
                <p className="text-zinc-300 text-sm mt-4">{item.message || "No message provided."}</p>
                {item.assignedDealer && (
                  <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                    <p className="text-emerald-300 text-xs font-bold uppercase tracking-widest">Assigned Dealer</p>
                    <p className="text-white text-sm mt-1">{item.assignedDealer.name}</p>
                    <p className="text-zinc-300 text-sm">{item.assignedDealer.phone}</p>
                    <p className="text-zinc-400 text-xs">{item.assignedDealer.city}, {item.assignedDealer.state}</p>
                    <p className="text-emerald-300 text-xs mt-2 uppercase tracking-wider">
                      {item.dealerDetailsSent ? "Dealer details sent to user" : "Dealer details pending"}
                    </p>
                  </div>
                )}
              </div>
            ))}
            {inquiries.length === 0 && <p className="text-zinc-500">No inquiries found.</p>}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-serif text-white flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-amber-500" />
            Dealers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dealers.map((dealer) => (
              <div key={dealer.id} className="bg-zinc-950 border border-white/10 rounded-2xl p-5">
                <p className="text-white font-semibold">{dealer.name}</p>
                <p className="text-zinc-300 text-sm mt-1">{dealer.phone}</p>
                <p className="text-zinc-500 text-sm mt-2">{dealer.city}, {dealer.state}</p>
              </div>
            ))}
            {dealers.length === 0 && <p className="text-zinc-500">No dealers found.</p>}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-serif text-white flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-amber-500" />
            Contact Requests
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {contacts.map((item) => (
              <div key={item.id} className="bg-zinc-950 border border-white/10 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-white font-semibold">{item.name}</p>
                    <p className="text-zinc-400 text-sm">{item.email}</p>
                    <p className="text-zinc-500 text-sm mt-1">{item.subject || "General Contact"}</p>
                  </div>
                  {item.status === "approved" ? (
                    <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Approved
                    </span>
                  ) : (
                    <button
                      onClick={() => approveContact(item.id)}
                      className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs uppercase tracking-wider font-bold"
                    >
                      Approve
                    </button>
                  )}
                </div>
                <p className="text-zinc-300 text-sm mt-4">{item.message || "No message provided."}</p>
              </div>
            ))}
            {contacts.length === 0 && <p className="text-zinc-500">No contact requests found.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
