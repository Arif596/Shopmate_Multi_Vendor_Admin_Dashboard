import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import {
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Lock,
  ArrowRight,
  ShieldCheck,
  Loader2,
  ArrowBigUpDash,
  LayoutDashboard,
} from "lucide-react";
import { Login } from "../store/slices/authSlice";

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [capsOn, setCapsOn] = useState(false);

  const dispatch = useDispatch();
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);

  const handleChangeInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
    if (e.target.name === "password") setCapsOn(false);
  };

  const checkCaps = (e) => setCapsOn(e.getModifierState?.("CapsLock") || false);

  const handleLogin = (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!formData.email || !formData.password) return;
    const formdata = new FormData();
    formdata.append("email", formData.email);
    formdata.append("password", formData.password);
    dispatch(Login(formdata));
  };

  const errors = {
    email: touched.email && !formData.email ? "Email is required" : "",
    password: touched.password && !formData.password ? "Password is required" : "",
  };

  if (isAuthenticated && user?.role === "Admin") {
    return <Navigate to="/" />;
  }

  const inputCls = (err) =>
    `w-full bg-white/5 border rounded-xl pl-11 py-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all duration-200
     focus:bg-indigo-500/5 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25
     ${err ? "border-red-500/70 ring-2 ring-red-500/20 bg-red-500/5" : "border-white/10 hover:border-white/20"}`;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gray-950 px-4 py-10">
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 animate-pulse rounded-full bg-indigo-700 opacity-20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 animate-pulse rounded-full bg-purple-700 opacity-20 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-800 opacity-10 blur-3xl" />

      {/* Subtle grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/30">
            <LayoutDashboard className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight text-white">ShopMate</p>
            <p className="text-xs text-slate-500">Admin Panel</p>
          </div>
        </div>

        {/* Card */}
        <div className="relative rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          <div className="absolute left-8 right-8 top-0 h-px rounded-full bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Secure Admin Portal
            </span>
          </div>

          <h1 className="mb-1 text-3xl font-bold tracking-tight text-white">Welcome back</h1>
          <p className="mb-8 text-sm text-slate-500">Sign in to manage vendors, orders and payments.</p>

          <form onSubmit={handleLogin} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-400">
                Email address
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-slate-500" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  placeholder="admin@shopmate.com"
                  onChange={handleChangeInput}
                  onBlur={handleBlur}
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  className={`${inputCls(errors.email)} pr-4`}
                />
              </div>
              {errors.email && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-400">
                Password
              </label>
              <div className="relative flex items-center">
                <KeyRound className="pointer-events-none absolute left-4 h-4 w-4 text-slate-500" aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  placeholder="••••••••••••"
                  onChange={handleChangeInput}
                  onBlur={handleBlur}
                  onKeyUp={checkCaps}
                  onKeyDown={checkCaps}
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  className={`${inputCls(errors.password)} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 rounded-md p-1 text-slate-500 transition-colors duration-200 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {errors.password}
                </p>
              ) : (
                capsOn && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-400">
                    <ArrowBigUpDash className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Caps Lock is on
                  </p>
                )
              )}
            </div>

            {/* Remember & forgot */}
            <div className="flex items-center justify-between pt-1">
              <label className="group flex cursor-pointer items-center gap-2">
                <input type="checkbox" id="remember" className="h-4 w-4 cursor-pointer rounded accent-indigo-500" />
                <span className="text-xs text-slate-500 transition-colors group-hover:text-slate-400">Remember me</span>
              </label>
              <Link
                to="/password/forgot"
                className="text-xs text-indigo-400 transition-colors duration-200 hover:text-indigo-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group mt-1 flex w-full items-center justify-center gap-2.5 rounded-xl border border-indigo-500/30
                bg-gradient-to-r from-indigo-600 via-indigo-600 to-purple-600 py-3.5 text-sm font-semibold text-white
                shadow-lg shadow-indigo-600/30 transition-all duration-300
                hover:-translate-y-0.5 hover:border-indigo-400/50 hover:from-indigo-500 hover:via-indigo-500 hover:to-purple-500 hover:shadow-indigo-500/50
                active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Sign in</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Admin access only.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;