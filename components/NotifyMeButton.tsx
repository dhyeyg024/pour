"use client";

import { FormEvent, useState } from "react";
import { Bell, X } from "lucide-react";
import { useAuth } from "@/lib/auth";

type Props = {
  productId: string;
  productName: string;
  accent: string;
  packLabel?: string;
  className?: string;
};

type DialogState = "closed" | "email" | "success";

export function NotifyMeButton({
  productId,
  productName,
  accent,
  packLabel = "1 Can",
  className = "",
}: Props) {
  const { user, status } = useAuth();
  const [dialog, setDialog] = useState<DialogState>("closed");
  const [email, setEmail] = useState("");
  const [confirmedEmail, setConfirmedEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function saveNotification(emailAddress: string) {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/availability-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailAddress,
          productId,
          packLabel,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "We couldn't save your request. Please try again.");
        return;
      }

      setConfirmedEmail(data.email);
      setDialog("success");
    } catch {
      setError("We couldn't save your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleClick() {
    if (status === "loading") return;

    if (user?.email) {
      void saveNotification(user.email);
      return;
    }

    setError("");
    setDialog("email");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveNotification(email);
  }

  function closeDialog() {
    setDialog("closed");
    setError("");
  }

  return (
    <>
      <button
        className={`addToCartBtn notifyMeBtn ${className}`}
        type="button"
        onClick={handleClick}
        disabled={status === "loading" || isSubmitting}
        style={{ "--accent": accent } as React.CSSProperties}
        aria-label={`Ask to be notified when ${packLabel} of ${productName} is available`}
        id={`notify-me-${productId}`}
      >
        <Bell size={15} aria-hidden="true" />
        {isSubmitting ? "Saving..." : "Notify me"}
      </button>

      {dialog !== "closed" && (
        <div className="notifyMeBackdrop" role="presentation">
          <section
            className="notifyMeDialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notify-me-title"
          >
            <button
              className="notifyMeClose"
              type="button"
              onClick={closeDialog}
              aria-label="Close notification dialog"
            >
              <X size={18} aria-hidden="true" />
            </button>

            {dialog === "email" ? (
              <form onSubmit={handleSubmit}>
                <p className="notifyMeKicker">Stay in the loop</p>
                <h2 id="notify-me-title">We&apos;ll let you know.</h2>
                <p>
                  Enter your email and we&apos;ll let you know as soon as {productName} is available to order.
                </p>
                <label className="notifyMeLabel" htmlFor={`notify-email-${productId}`}>
                  Email address
                </label>
                <input
                  className="notifyMeInput"
                  id={`notify-email-${productId}`}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  autoFocus
                />
                {error && <p className="notifyMeError" role="alert">{error}</p>}
                <button className="primaryButton notifyMeSubmit" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Notify me"}
                </button>
              </form>
            ) : (
              <div>
                <p className="notifyMeKicker">You&apos;re on the list</p>
                <h2 id="notify-me-title">We&apos;ll be in touch.</h2>
                <p>
                  We&apos;ll email you at <strong>{confirmedEmail}</strong> as soon as orders are available. Keep an eye on your inbox.
                </p>
                <button className="primaryButton notifyMeSubmit" type="button" onClick={closeDialog}>
                  Done
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
