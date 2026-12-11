'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { useScrollReveal } from '@/hooks/useScrollReveal';

const WHATSAPP_NUMBER = '918089353993'; // country code + number, no "+" or spaces
const MAX_LEN = 600;

interface FormState {
  name: string;
  message: string;
}

export default function RSVP() {
  const ref = useScrollReveal<HTMLElement>();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<FormState>({ name: '', message: '' });

  const handleChange =
    (field: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const canSend = form.name.trim().length > 0 && form.message.trim().length > 0;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSend) return;

    const text = `Hello! I'm sending my warmest wishes for Angel & Akhil's wedding.

From: ${form.name.trim()}
Wishes: ${form.message.trim()}

May your union be blessed with eternal love and happiness!`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    const win = window.open(url, '_blank');
    if (!win) window.location.href = url; // popup blocked → open in same tab

    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setForm({ name: '', message: '' });
  };

  return (
    <section
      ref={ref}
      className="cv-auto py-32 md:py-44 px-6 bg-[#6b1f2e] text-[#fdf8f0] relative overflow-hidden"
    >
      {/* Static gradient glows (replaces two 100px blurs) */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div
          className="absolute -top-24 left-[5%] w-[420px] h-[420px] md:w-[600px] md:h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(201,168,106,0.16) 0%, rgba(201,168,106,0) 70%)' }}
        />
        <div
          className="absolute -bottom-24 right-[5%] w-[420px] h-[420px] md:w-[600px] md:h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(232,196,184,0.13) 0%, rgba(232,196,184,0) 70%)' }}
        />
      </div>

      <div className="relative max-w-2xl mx-auto text-center">
        <p className="reveal font-display text-xs tracking-[0.5em] text-[#c9a86a] uppercase mb-6">
          Share Your Blessings
        </p>
        <h2 className="reveal reveal-delay-1 font-display text-3xl md:text-5xl tracking-[0.3em] uppercase mb-4">
          Send Your Wishes
        </h2>
        <p className="reveal reveal-delay-2 text-[#fdf8f0]/70 italic mb-12">
          Share your heartfelt blessings and well-wishes for the couple
        </p>

        {/* This wrapper always stays mounted, so its reveal never gets lost */}
        <div className="reveal reveal-delay-3">
          {submitted ? (
            <motion.div
              className="bg-[#fdf8f0]/10 border border-[#c9a86a]/40 rounded-2xl p-10 md:p-12 md:backdrop-blur-sm"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <motion.svg
                className="w-16 h-16 text-[#c9a86a] mx-auto mb-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
              </motion.svg>
              <h3 className="font-display text-2xl md:text-3xl tracking-[0.3em] uppercase mb-4">
                Blessings Sent!
              </h3>
              <p className="text-[#fdf8f0]/80 mb-6">
                Thank you for sharing your heartfelt wishes with Angel &amp; Akhil. Your blessings mean so much to
                them.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="text-[#c9a86a] hover:text-[#d4b57a] font-display text-xs tracking-[0.2em] uppercase transition-colors"
              >
                Send Another Wish
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 text-left">
              <div>
                <label
                  htmlFor="wish-name"
                  className="block font-display text-xs tracking-[0.3em] text-[#c9a86a] uppercase mb-3"
                >
                  Your Name
                </label>
                <input
                  id="wish-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange('name')}
                  className="w-full bg-transparent border-b border-[#c9a86a]/40 focus:border-[#c9a86a] outline-none py-3 text-base text-[#fdf8f0] placeholder-[#fdf8f0]/30 transition-colors"
                  placeholder="Full name"
                />
              </div>

              <div>
                <label
                  htmlFor="wish-message"
                  className="block font-display text-xs tracking-[0.3em] text-[#c9a86a] uppercase mb-3"
                >
                  Your Wishes &amp; Blessings
                </label>
                <textarea
                  id="wish-message"
                  rows={5}
                  required
                  maxLength={MAX_LEN}
                  value={form.message}
                  onChange={handleChange('message')}
                  className="w-full bg-transparent border-b border-[#c9a86a]/40 focus:border-[#c9a86a] outline-none py-3 text-base text-[#fdf8f0] placeholder-[#fdf8f0]/30 resize-none transition-colors"
                  placeholder="Share your heartfelt wishes, blessings, and well-wishes for Angel & Akhil..."
                />
                <p className="mt-2 text-xs text-[#c9a86a]/60 text-right">
                  {form.message.length}/{MAX_LEN}
                </p>
              </div>

              <button
                type="submit"
                disabled={!canSend}
                className="w-full mt-4 py-4 bg-[#c9a86a] hover:bg-[#d4b57a] text-[#6b1f2e] font-display text-sm tracking-[0.3em] uppercase rounded-full transition-[background-color,box-shadow,scale] duration-300 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                Send Wishes via WhatsApp
              </button>
            </form>
          )}
        </div>

        <p className="reveal reveal-delay-4 mt-8 text-xs text-[#fdf8f0]/50 italic">
          Your wishes will be delivered directly to the couple via WhatsApp
        </p>
      </div>
    </section>
  );
}