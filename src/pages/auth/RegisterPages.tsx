// import React from 'react'
import { useState, useEffect } from "react";
import { toast } from "@/lib/toast";
import { useNavigate } from "react-router-dom";
import { Eye, EyeClosed } from "lucide-react";
import LoginImageCarousel from "@/features/auth/components/LoginImageCarousel";
import { useRegisterMutation } from "@features/auth/hooks/useAuthQueries";

function RegisterPages() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerMutation = useRegisterMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    registerMutation.mutate(
      { name, email, password },
      {
        onSuccess: (data) => {
          sessionStorage.setItem("ladger_just_registered", "true");
          if (data?.user?.role === "admin") {
            navigate("/admin");
          } else {
            navigate("/dashboard");
          }
          toast.success("Pendaftaran berhasil! Selamat datang di Ladger.");
        },
      },
    );
  };

  useEffect(() => {
    if (registerMutation.isError) {
      const message =
        registerMutation.error instanceof Error
          ? registerMutation.error.message
          : "Failed to create account. Please try again.";
      toast.error(message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerMutation.isError, registerMutation.error]);

  return (
    <div className="w-full h-full flex justify-center items-center bg-[var(--bg)]">
      <section className="bg-[var(--code-bg)] border border-[var(--border)] w-[70%] h-[85%] flex flex-row rounded-[24px] shadow-lg overflow-hidden">
        {/* Left side - auto-scrolling image carousel */}
        <div className="left w-1/2 hidden md:block">
          <LoginImageCarousel />
        </div>

        {/* Right side - form */}
        <div className="right w-full md:w-1/2 flex mt-2 justify-center items-center px-12">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-sm flex flex-col gap-4"
          >
            <div className="text-left mb-6 mt-2">
              <h1 className="text-2xl font-semibold text-[var(--text-h)]">
                Create an account
              </h1>
              <p className="text-sm text-[var(--text)] mt-2">
                Already have an account?{" "}
                <a
                  href="/auth/login"
                  className="text-[var(--accent)] hover:underline"
                >
                  Sign in
                </a>
              </p>
            </div>

            {/* Name field */}
            <div className="flex flex-col gap-1 text-left">
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                disabled={registerMutation.isPending}
                className="w-full h-10 px-3 bg-[var(--bg)] border border-[var(--border)] rounded-md text-[var(--text-h)] placeholder:text-[var(--text)] placeholder:text-[16px] focus:outline-none focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-bg)] disabled:opacity-50"
              />
            </div>

            {/* Email field */}
            <div className="flex flex-col gap-1 text-left">
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                disabled={registerMutation.isPending}
                className="w-full h-10 px-3 bg-[var(--bg)] border border-[var(--border)] rounded-md text-[var(--text-h)] placeholder:text-[var(--text)] placeholder:text-[16px] focus:outline-none focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-bg)] disabled:opacity-50"
              />
            </div>

            <div className="flex flex-row gap-4">
              {/* Password field */}
              <div className="flex flex-col gap-2 text-left">
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    disabled={registerMutation.isPending}
                    className="w-full h-10 px-3 pr-10 bg-[var(--bg)] border border-[var(--border)] rounded-md text-[var(--text-h)] placeholder:text-[var(--text)] placeholder:text-[16px] focus:outline-none focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-bg)] disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text)] cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeClosed size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Confirm password field */}
              <div className="flex flex-col gap-2 text-left">
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm"
                    disabled={registerMutation.isPending}
                    className="w-full h-10 px-3 pr-10 bg-[var(--bg)] border border-[var(--border)] rounded-md text-[var(--text-h)] placeholder:text-[var(--text)] placeholder:text-[16px] focus:outline-none focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-bg)] disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text)] cursor-pointer"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeClosed size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full h-11 mt-2 rounded-md bg-[var(--accent)] text-[var(--bg)] font-medium hover:opacity-90 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {registerMutation.isPending ? "Creating account..." : "Sign up"}
            </button>

            {/* Divider dengan teks di tengah */}
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 border-t border-[var(--border)]" />
              <span className="text-sm text-[var(--text)] whitespace-nowrap">
                Or sign up with
              </span>
              <div className="flex-1 border-t border-[var(--border)]" />
            </div>

            {/* Third party sign up buttons */}
            <div className="flex flex-row justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  // TODO: trigger Google OAuth flow
                  console.log("Sign up with Google");
                }}
                className="flex-1 h-11 flex items-center justify-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--text-h)] hover:bg-[var(--accent-bg)] transition cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google
              </button>

              <button
                type="button"
                onClick={() => {
                  // TODO: trigger Apple OAuth flow
                  console.log("Sign up with Apple");
                }}
                className="flex-1 h-11 flex items-center justify-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--text-h)] hover:bg-[var(--accent-bg)] transition cursor-pointer"
              >
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="var(--text-h)"
                >
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8.94-.07 2.03-.74 3.44-.63 1.28.1 2.24.61 2.85 1.55-2.62 1.57-2.24 5.03.14 6.08-.66 1.68-1.51 3.35-2.51 5.17z" />
                  <path d="M12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.28 2.03-1.83 4.4-3.74 4.25z" />
                </svg>
                Apple
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

export default RegisterPages;