import { Link } from "react-router-dom";
import heroImage from "../assets/home-Hero.png";

import {
  BookOpen,
  BookMarked,
  Activity,
  LibraryBig,
  ArrowRight,
  Sparkles,
  Search,
  Bookmark,
  Users,
  Layers,
  Star,
  CalendarCheck,
} from "lucide-react";

import Navbar from "../components/Navbar";

const features = [
  {
    icon: Search,
    title: "Discover Books",
    description:
      "Search and explore thousands of books from our digital library.",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: BookMarked,
    title: "Borrow Books",
    description: "Request and borrow your favourite books with ease.",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    icon: Activity,
    title: "Track Activity",
    description: "Check your borrowing history anytime, anywhere.",
    color: "bg-violet-100 text-violet-700",
  },
  {
    icon: LibraryBig,
    title: "Digital Catalogue",
    description: "Explore a complete and organized digital library.",
    color: "bg-sky-100 text-sky-700",
  },
];

const stats = [
  {
    icon: Users,
    value: "1,500+",
    label: "Active Students",
    color: "text-blue-600",
  },
  {
    icon: BookOpen,
    value: "10,000+",
    label: "Books Available",
    color: "text-blue-600",
  },
  {
    icon: Layers,
    value: "25+",
    label: "Book Categories",
    color: "text-violet-600",
  },
  {
    icon: Star,
    value: "4.8/5",
    label: "Student Satisfaction",
    color: "text-orange-500",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="overflow-hidden">
        {/* HERO BACKGROUND */}
        <div
          className="relative bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Light overlay only to protect text readability */}
          <div className="bg-gradient-to-r from-white/95 via-white/55 to-transparent">
            <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
              <div className="grid items-center gap-10 lg:grid-cols-2">
                {/* LEFT CONTENT */}
                <div className="max-w-2xl">
                  <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-4 py-2 text-sm font-bold text-blue-700">
                    <Sparkles size={16} />
                    YOUR DIGITAL LIBRARY
                  </div>

                  <h1 className="text-4xl font-extrabold tracking-tight leading-[1.05] text-slate-950 sm:text-5xl lg:text-6xl">
                    <span className="block animate-reveal-word">
                      Discover Knowledge
                    </span>

                    <span className="block mt-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent animate-reveal-word-delay">
                      Explore Books
                    </span>
                  </h1>

                  {/* BUTTONS */}
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link
                      to="/signup"
                      className="group inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
                    >
                      Join the Library
                      <ArrowRight size={19} />
                    </Link>

                    <Link
                      to="/student/books"
                      className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white/90 px-6 py-3.5 font-bold text-slate-800 transition hover:-translate-y-1 hover:bg-blue-50"
                    >
                      <BookOpen size={19} className="text-blue-600" />
                      Browse Books
                    </Link>
                  </div>

                  {/* FEATURES */}
                  <div className="mt-8 flex flex-wrap gap-x-6 gap-y-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <BookOpen size={19} className="text-blue-600" />
                      Easy Book Access
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <CalendarCheck size={19} className="text-indigo-600" />
                      Borrow & Return
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Activity size={19} className="text-blue-600" />
                      Track Your Books
                    </div>
                  </div>
                </div>

                {/* SPACING FOR BACKGROUND IMAGE */}
                <div className="hidden lg:block min-h-[350px]" />
              </div>
            </div>
          </div>
        </div>

        {/* STATS SECTION */}
        {/* STATS SECTION */}
        <div className="mx-auto max-w-6xl px-5 py-3 sm:px-8">
          <div className="rounded-2xl border border-blue-500 bg-blue-600 px-4 py-2 shadow-lg shadow-blue-200/40 sm:px-5 sm:py-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-0">
              {[
                {
                  icon: Users,
                  value: "1,500+",
                  label: "Active Students",
                },
                {
                  icon: BookOpen,
                  value: "10,000+",
                  label: "Books Available",
                },
                {
                  icon: Layers,
                  value: "25+",
                  label: "Book Categories",
                },
              ].map((stat, index) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className={`flex items-center justify-center gap-3 py-1 sm:gap-3 ${
                      index !== 0 ? "sm:border-l sm:border-white/20" : ""
                    }`}
                  >
                    {/* Icon */}
                    <Icon size={22} strokeWidth={1.8} className="text-white" />

                    {/* Stats Content */}
                    <div>
                      <h3 className="text-lg font-extrabold text-white sm:text-xl">
                        {stat.value}
                      </h3>

                      <p className="text-xs text-blue-100 sm:text-sm">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-12 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              What We Offer
            </span>

            <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Everything You Need in One Library
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.color} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon size={25} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="bg-gradient-to-br from-blue-50 to-indigo-50 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">

          <h2 className="mt-6 text-3xl font-extrabold text-slate-900">
            Your Learning Journey Starts Here
          </h2>

          <Link
            to="/signup"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-lg shadow-blue-200 transition duration-300 hover:-translate-y-1 hover:bg-blue-700"
          >
            Get Started
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        id="contact"
        className="bg-[#0f172a] px-5 py-9 text-white sm:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <BookOpen size={23} />
            </div>

            <span className="text-xl font-extrabold">
              Library<span className="text-blue-400">Hub</span>
            </span>
          </div>

          <p className="text-center text-sm text-slate-400">
            © {new Date().getFullYear()} LibraryHub. All rights reserved.
          </p>

          <p className="text-sm text-blue-300">Read More. Learn More.</p>
        </div>
      </footer>
    </div>
  );
}
