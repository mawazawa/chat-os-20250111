/**
 * Landing page for the AI Chat Platform
 * Features a hero section, live chat demo, testimonials, and pricing
 * @module app/page
 */

'use client';

import { StreamingChatWindow } from '@/components/StreamingChatWindow';
import Link from 'next/link';
import { motion } from 'framer-motion';

// Types
interface Testimonial {
  name: string;
  role: string;
  content: string;
  avatar: string;
}

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  features: string[];
  cta: string;
  popular: boolean;
}

// Data
/** Customer testimonials showcasing platform success stories */
const testimonials: Testimonial[] = [
  {
    name: "Sarah Johnson",
    role: "Product Manager at TechCorp",
    content: "This AI chat solution has transformed how we handle customer support. The response time and accuracy are incredible.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
  },
  {
    name: "Michael Chen",
    role: "CTO at StartupX",
    content: "The integration was seamless, and the AI understanding is far beyond what we've seen before. A game-changer for our business.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael"
  },
  {
    name: "Emma Davis",
    role: "Head of Support at ScaleUp",
    content: "We've seen a 70% reduction in response time and a 90% satisfaction rate since implementing this solution.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma"
  }
];

/** Platform pricing tiers and features */
const pricingPlans: PricingPlan[] = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    features: [
      "1,000 messages/month",
      "Basic AI models",
      "Email support",
      "API access",
      "1 team member"
    ],
    cta: "Start Free Trial",
    popular: false
  },
  {
    name: "Professional",
    price: "$99",
    period: "/month",
    features: [
      "10,000 messages/month",
      "Advanced AI models",
      "Priority support",
      "API access",
      "Up to 5 team members",
      "Analytics dashboard"
    ],
    cta: "Get Started",
    popular: true
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    features: [
      "Unlimited messages",
      "Custom AI models",
      "Dedicated support",
      "Advanced API access",
      "Unlimited team members",
      "Advanced analytics",
      "Custom integrations"
    ],
    cta: "Contact Sales",
    popular: false
  }
];

/**
 * Home page component featuring a responsive landing page design
 * with animated sections and interactive elements
 */
export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section - Main value proposition and demo */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Next-Generation AI Chat
              <span className="text-blue-600 dark:text-blue-400"> Platform</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
              Experience the future of communication with our advanced AI chat solution.
              Powered by cutting-edge language models for human-like interactions.
            </p>
            <div className="flex justify-center gap-4">
              <Link
                href="/chat"
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Demo
              </Link>
              <Link
                href="#pricing"
                className="px-8 py-3 bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                View Pricing
              </Link>
            </div>
          </motion.div>

          {/* Demo Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-16 rounded-2xl overflow-hidden shadow-2xl bg-white dark:bg-gray-800"
          >
            <StreamingChatWindow className="h-[500px]" />
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section - Social proof */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Trusted by Industry Leaders
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"
              >
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {testimonial.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-300">
                  "{testimonial.content}"
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section - Monetization options */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Simple, Transparent Pricing
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg ${
                  plan.popular ? 'ring-2 ring-blue-500' : ''
                }`}
              >
                {plan.popular && (
                  <span className="absolute top-0 right-0 bg-blue-500 text-white px-3 py-1 text-sm rounded-bl-lg rounded-tr-xl">
                    Most Popular
                  </span>
                )}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  {plan.name}
                </h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-gray-900 dark:text-white">
                    {plan.price}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {plan.period}
                  </span>
                </div>
                <ul className="mb-8 space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center text-gray-600 dark:text-gray-300"
                    >
                      <svg
                        className="w-5 h-5 text-green-500 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-3 px-4 rounded-lg transition-colors ${
                    plan.popular
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600'
                  }`}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer - Copyright and additional info */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto text-center text-gray-600 dark:text-gray-400">
          <p>© 2024 AI Chat Platform. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
