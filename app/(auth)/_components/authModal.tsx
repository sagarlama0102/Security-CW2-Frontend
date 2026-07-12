"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function AuthModal({ isOpen, onClose, children }: AuthModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // remember what had focus before the modal opened, so we can restore it on close
    previouslyFocused.current = document.activeElement as HTMLElement;

    // move focus into the modal
    const focusFirstElement = () => {
      const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      focusable?.[0]?.focus();
    };
    // small delay so the element exists in the DOM
    const timer = setTimeout(focusFirstElement, 50);

    // prevent the page behind from scrolling while the modal is open
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      // ===== ESCAPE CLOSES THE MODAL =====
      if (e.key === "Escape") {
        onClose();
        return;
      }

      // ===== FOCUS TRAP - keep Tab inside the modal =====
      if (e.key !== "Tab") return;

      const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      // shift+tab on the first element wraps to the last
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
      // tab on the last element wraps back to the first
      else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      // restore focus to whatever triggered the modal
      previouslyFocused.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center px-4">
      {/* Backdrop - decorative, hidden from screen readers */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal - announced as a dialog */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative z-10 w-full max-w-md animate-in fade-in zoom-in duration-200"
      >
        {/* Visually hidden title so screen readers announce the dialog's purpose */}
        <h2 id="auth-modal-title" className="sr-only">
          Authentication
        </h2>

        <button
          onClick={onClose}
          aria-label="Close authentication dialog"
          className="absolute top-4 right-4 z-20 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 rounded transition"
        >
          <X size={24} aria-hidden="true" />
        </button>

        {children}
      </div>
    </div>
  );
}