"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, Input, PageHeader } from "@/components/ui/primitives";
import type { LoginViewProps } from "./types";
import "./login-motion.css";

function LoginCornerWave({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M0 0H260C220 28 198 58 188 96C176 142 148 178 96 200C58 216 28 220 0 220V0Z"
        fill="var(--login-green-deep)"
      />
      <path
        d="M0 0H210C178 36 162 68 154 104C144 148 118 176 72 194C40 208 18 214 0 216V0Z"
        fill="var(--login-green)"
      />
      <path
        d="M0 0H155C132 40 120 72 114 108C106 150 84 172 46 188C24 198 10 204 0 206V0Z"
        fill="var(--login-green-mid)"
      />
      <path
        d="M0 18C72 22 128 48 152 96C176 144 210 168 268 176"
        stroke="var(--login-gold)"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-11Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="m5 7 7 5 7-5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconLock() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="5"
        y="10"
        width="14"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M8 10V7.5a4 4 0 0 1 8 0V10"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconEye({ crossed }: { crossed?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.75" stroke="currentColor" strokeWidth="1.75" />
      {crossed && (
        <path
          d="M4 20 20 4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export default function LoginView({ error, login }: LoginViewProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="wc-login-page">
      <div className="wc-login-seals" aria-hidden="true">
        <Image
          src="/assets/barangay-seal.png"
          alt=""
          className="wc-login-seal wc-login-seal-left"
          width={480}
          height={480}
          sizes="(max-width: 768px) 40vw, 480px"
          priority
        />
        <Image
          src="/assets/spusm-seal.png"
          alt=""
          className="wc-login-seal wc-login-seal-right"
          width={480}
          height={480}
          sizes="(max-width: 768px) 40vw, 480px"
          priority
        />
      </div>

      <LoginCornerWave className="wc-login-corner wc-login-corner-tl" />
      <LoginCornerWave className="wc-login-corner wc-login-corner-br" />

      <Link href="/" className="wc-login-back" aria-label="Back to home">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M15 18 9 12l6-6"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back
      </Link>

      <form action={login} className="wc-login-card">
        <PageHeader title="WelfareCheck" titleClassName="wc-login-title" />
        {error && (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        )}

        <div className="wc-login-field wc-login-field-delay-1">
          <span className="wc-login-field-icon">
            <IconMail />
          </span>
          <Input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="wc-field"
            autoComplete="email"
          />
        </div>

        <div className="wc-login-field wc-login-field-has-toggle wc-login-field-delay-2">
          <span className="wc-login-field-icon">
            <IconLock />
          </span>
          <Input
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            required
            className="wc-field"
            autoComplete="current-password"
          />
          <button
            type="button"
            className="wc-login-field-toggle"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((v) => !v)}
          >
            <IconEye crossed={!showPassword} />
          </button>
        </div>

        <Button type="submit" className="wc-btn wc-btn-primary">
          Log in
        </Button>
      </form>
    </main>
  );
}
