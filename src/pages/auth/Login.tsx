import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "./AuthLayout";
import Button from "../../components/Button";
import { useAuth } from "../../contexts/AuthContext";

const Login: React.FC = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("alex@flowboard.app");
  const [password, setPassword] = useState("demo1234");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { ok, message } = await login(email, password);
    setLoading(false);
    if (ok) {
      toast.success("Welcome back!");
      nav("/app", { replace: true });
    } else {
      toast.error(message || "Login failed");
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to keep your projects moving forward."
      footer={
        <>
          New to Flowboard?{" "}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
          .
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@company.com"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800 dark:focus:ring-brand-500/10"
            />
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
            <a className="text-[11px] font-medium text-brand-700 hover:underline dark:text-brand-400" href="#">
              Forgot?
            </a>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800 dark:focus:ring-brand-500/10"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Toggle password visibility"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          loading={loading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
          className="w-full"
        >
          Sign in
        </Button>

        <div className="relative py-2 text-center text-[11px] text-slate-400">
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-slate-200" />
          <span className="relative bg-white/80 px-2">Demo mode</span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-[11px] text-slate-600">
          <div className="mb-1 font-semibold text-slate-700">Try it instantly</div>
          <div>Use any email on the demo roster to explore the product.</div>
          <div className="mt-1.5 text-slate-500">
            Try: <code className="rounded bg-white px-1.5 py-0.5 text-[10px] ring-1 ring-slate-200">alex@flowboard.app</code> · demo account is pre-seeded.
          </div>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;
