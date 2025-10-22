// src/pages/LandingPage.jsx
import { motion } from "framer-motion";
import {
  Users,
  HeartHandshake,
  MapPin,
  Clock,
  Star,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import communityUrl from "../assets/community-help-transparent.png"

export default function LandingPage() {
  motion;
  return (
    <div
      className="min-h-screen flex flex-col overflow-hidden"
      style={{
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text)",
      }}
    >
      {/* skip link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-[var(--color-surface)] focus:text-[var(--color-text)] focus:p-2 focus:rounded"
      >
        Skip to content
      </a>

      {/* ================= HERO SECTION ================= */}
      <section
        role="banner"
        aria-label="LocalEx Hero"
        className="relative py-20 md:py-32 overflow-hidden"
      >
        {/* decorative background (reduced opacity so text stays clear) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(var(--brand-rgb),0.08), transparent 40%)",
          }}
        />

        {/* soft accent circles */}
        <div
          aria-hidden="true"
          className="absolute top-6 left-6 w-48 h-48 rounded-full blur-3xl animate-pulse opacity-40"
          style={{ backgroundColor: "rgba(var(--brand-rgb),0.10)" }}
        />
        <div
          aria-hidden="true"
          className="absolute bottom-6 right-6 w-60 h-60 rounded-full blur-3xl animate-pulse opacity-40"
          style={{ backgroundColor: "rgba(var(--brand-rgb),0.08)" }}
        />

        <div id="main-content" className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12 md:gap-16">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="text-center md:text-left space-y-6 max-w-lg"
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight">
                Empower Local Communities with{" "}
                <span
                  className="inline-block bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, var(--color-brand), var(--color-brand-dark))",
                  }}
                >
                  LocalEx
                </span>
              </h1>

              <p className="text-lg md:text-xl font-medium text-[var(--color-text-muted)] leading-relaxed">
                Request help, volunteer, and exchange local services — building
                real impact, one act of kindness at a time.
              </p>

              <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
                <Link
                  to="/register"
                  aria-label="Get Started with LocalEx"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold text-white shadow-md focus:outline-none focus:ring-4 focus:ring-brand/30 transition transform hover:brightness-105 active:scale-95"
                  style={{
                    background:
                      "linear-gradient(90deg,var(--color-brand),var(--color-brand-dark))",
                  }}
                >
                  Get Started
                </Link>

                <Link
                  to="/requests/explore"
                  aria-label="Explore Requests on LocalEx"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold border transition hover:bg-brand/10 focus:outline-none focus:ring-4 focus:ring-brand/20"
                  style={{
                    borderColor: "var(--color-brand)",
                    color: "var(--color-brand)",
                    backgroundColor: "transparent",
                  }}
                >
                  Explore Requests
                </Link>
              </div>
            </motion.div>

            {/* Right Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: "easeOut" }}
              className="relative w-full max-w-md"
            >
              <div
                aria-hidden="true"
                className="absolute -top-6 -right-6 text-brand animate-pulse"
              >
                <Sparkles size={48} />
              </div>

              <img
                src={
                  communityUrl || "src/assets/community-help-transparent.png"
                }
                alt="Illustration of people helping each other in a community"
                className="w-full rounded-3xl drop-shadow-2xl object-contain"
                loading="lazy"
              />

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute -bottom-5 -left-4 inline-flex items-center gap-2 bg-[var(--color-brand)] text-white px-4 py-2 rounded-2xl shadow-md text-sm font-semibold"
              >
                <span aria-hidden="true">❤️</span>
                <span>
                  Over <strong>10,000+</strong> acts of kindness shared
                </span>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section
        aria-labelledby="features-title"
        className="py-20 md:py-24 border-t"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 id="features-title" className="text-3xl md:text-4xl font-bold">
              Why Choose <span className="text-brand">LocalEx</span>?
            </h2>
            <p className="mt-3 text-base text-[var(--color-text-muted)] max-w-2xl mx-auto leading-relaxed">
              Reimagining how communities connect — powered by compassion,
              collaboration, and real-world impact.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: (
                  <Users size={28} className="text-brand" aria-hidden="true" />
                ),
                title: "Connect Locally",
                desc: "Find neighbors who are ready to help, collaborate, or support community projects.",
              },
              {
                icon: (
                  <HeartHandshake
                    size={28}
                    className="text-brand"
                    aria-hidden="true"
                  />
                ),
                title: "Volunteer & Give Back",
                desc: "Offer your time and skills to those who need it most — every effort counts.",
              },
              {
                icon: (
                  <MapPin size={28} className="text-brand" aria-hidden="true" />
                ),
                title: "Location Smart",
                desc: "Our geo-aware system helps you see the most relevant needs near you.",
              },
              {
                icon: (
                  <Clock size={28} className="text-brand" aria-hidden="true" />
                ),
                title: "Fast & Simple",
                desc: "Post, match, and respond quickly using an intuitive interface.",
              },
            ].map((f, i) => (
              <motion.article
                key={i}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 rounded-2xl border shadow-sm"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="flex flex-col items-center text-center gap-4">
                  {f.icon}
                  <h3 className="font-semibold text-lg text-[var(--color-text)]">
                    {f.title}
                  </h3>
                  <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section
        aria-labelledby="how-it-works-title"
        className="py-20 md:py-24 bg-[linear-gradient(180deg,transparent,rgba(var(--brand-rgb),0.02))]"
      >
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2
            id="how-it-works-title"
            className="text-3xl md:text-4xl font-bold mb-3"
          >
            How It <span className="text-brand">Works</span>
          </h2>
          <p className="text-base text-[var(--color-text-muted)] max-w-2xl mx-auto mb-8 leading-relaxed">
            Get started in just three simple steps.
          </p>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "1",
                title: "Create an Account",
                desc: "Join using your email or Google account.",
              },
              {
                step: "2",
                title: "Post or Explore",
                desc: "Request help or volunteer to support others nearby.",
              },
              {
                step: "3",
                title: "Connect & Complete",
                desc: "Collaborate and celebrate each completed act of kindness.",
              },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="relative p-6 rounded-2xl border"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div
                  className="absolute -top-5 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow"
                  style={{
                    background:
                      "linear-gradient(90deg,var(--color-brand),var(--color-brand-dark))",
                  }}
                >
                  {s.step}
                </div>

                <h3 className="text-xl font-semibold mt-8 mb-2 text-[var(--color-text)]">
                  {s.title}
                </h3>
                <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section
        className="py-20 md:py-24 border-t"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            What Our Users <span className="text-brand">Say</span> ❤️
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                name: "Ada Umeh",
                quote:
                  "LocalEx helped me find volunteers after a local flood — the kindness was overwhelming.",
                rating: 5,
              },
              {
                name: "Hayatu Salisu",
                quote:
                  "I use LocalEx to offer free tutoring in my neighborhood. It’s rewarding and simple!",
                rating: 5,
              },
              {
                name: "Tofunmi Ola",
                quote:
                  "A beautiful way to meet people who genuinely care about community.",
                rating: 5,
              },
            ].map((t, i) => (
              <motion.blockquote
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="p-6 rounded-2xl border"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                }}
              >
                <p className="italic text-[var(--color-text-muted)] mb-4 leading-relaxed">
                  “{t.quote}”
                </p>
                <div className="flex justify-center mb-2" aria-hidden="true">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star
                      key={j}
                      className="text-yellow-400 fill-yellow-400 w-5 h-5"
                    />
                  ))}
                </div>
                <footer className="text-[var(--color-text)] font-semibold">
                  {t.name}
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-20 md:py-28 text-center relative">
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-extrabold mb-4"
            style={{ color: "var(--color-text)" }}
          >
            Join the <span className="text-brand">LocalEx</span> Movement 🌱
          </motion.h2>

          <p className="text-base text-[var(--color-text-muted)] mb-8 leading-relaxed max-w-2xl mx-auto">
            Empower your neighborhood — one connection at a time.
          </p>

          <Link
            to="/register"
            aria-label="Get started for free"
            className="inline-flex items-center gap-3 px-8 py-3 rounded-xl font-semibold text-white shadow-md focus:outline-none focus:ring-4 focus:ring-brand/30 transition transform hover:brightness-105 active:scale-95"
            style={{
              background:
                "linear-gradient(90deg,var(--color-brand),var(--color-brand-dark))",
            }}
          >
            Get Started for Free <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
