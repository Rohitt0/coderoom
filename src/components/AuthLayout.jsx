import React from "react";
import { Link } from "react-router-dom";
import { Code2 } from "lucide-react";
import "@/coderoom.css";

export default function AuthLayout({
  icon: Icon,
  title,
  subtitle,
  footer,
  children,
}) {
  return (
    <div className="auth-shell">
      <div className="auth-content">
        <Link to="/" className="auth-brand">
          <Code2 size={22} />
          CodeRoom
        </Link>
        <div className="auth-heading">
          <div className="auth-icon">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-normal tracking-tight text-foreground">
            {title}
          </h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        <div className="auth-form-panel">{children}</div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-6">
            {footer}
          </p>
        )}
      </div>
    </div>
  );
}
