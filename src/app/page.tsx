'use client';

import Link from "next/link";
import { Video, FileText, Pill, Shield, Users, MapPin, Clock, CheckCircle, Menu, X, Heart, Award } from "lucide-react";
import Logo from "@/components/Logo";
import { useState } from "react";

export default function Home() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Logo size="md" showText={true} linkTo="/" />
            <div className="hidden md:flex items-center space-x-6">
              <Link href="#features" className="text-gray-700 hover:text-blue-600 transition">Features</Link>
              <Link href="#how-it-works" className="text-gray-700 hover:text-blue-600 transition">How It Works</Link>
              <Link href="#about" className="text-gray-700 hover:text-blue-600 transition">About</Link>
              <Link href="/login" className="text-gray-700 hover:text-blue-600 transition">Login</Link>
              <Link href="/register" className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-2 rounded-full hover:shadow-lg transition">
                Get Started
              </Link>
            </div>
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          {/* Mobile menu dropdown */}
          {mobileOpen && (
            <div className="md:hidden py-4 border-t border-gray-200 space-y-2">
              <Link href="#features" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Features</Link>
              <Link href="#how-it-works" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">How It Works</Link>
              <Link href="#about" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">About</Link>
              <Link href="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Login</Link>
              <Link href="/register" onClick={() => setMobileOpen(false)} className="block px-4 py-2 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg text-center">Get Started</Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                Serving Luo Nyanza Communities
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Healthcare Access,
                <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent"> Simplified</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Connect with licensed clinicians remotely, receive digital prescriptions, and get medicines delivered to your doorstep. Quality healthcare is now just a click away.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register?role=patient" className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-8 py-4 rounded-full font-semibold hover:shadow-xl transition text-center">
                  Book Consultation
                </Link>
                <Link href="/register?role=pharmacy" className="bg-white text-gray-900 px-8 py-4 rounded-full font-semibold border-2 border-gray-200 hover:border-blue-600 transition text-center">
                  Join as Partner
                </Link>
              </div>
              <div className="mt-8 flex items-center space-x-8">
                <div>
                  <p className="text-3xl font-bold text-gray-900">500+</p>
                  <p className="text-sm text-gray-600">Consultations</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">50+</p>
                  <p className="text-sm text-gray-600">Healthcare Partners</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">98%</p>
                  <p className="text-sm text-gray-600">Satisfaction Rate</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-600 to-green-600 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Video className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Teleconsultation</p>
                      <p className="text-sm text-gray-600">Connect with doctors instantly</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">E-Prescription</p>
                      <p className="text-sm text-gray-600">Digital prescriptions, secure & verified</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <Pill className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Medicine Delivery</p>
                      <p className="text-sm text-gray-600">Delivered to your location</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Comprehensive Healthcare Solutions</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need for quality healthcare, all in one platform
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl hover:shadow-xl transition">
              <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
                <Video className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Teleconsultations</h3>
              <p className="text-gray-700 mb-4">
                Connect with licensed clinicians through video, chat, or phone. Get professional medical advice from the comfort of your home.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Licensed doctors
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Secure consultations
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Flexible scheduling
                </li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-2xl hover:shadow-xl transition">
              <div className="w-14 h-14 bg-green-600 rounded-xl flex items-center justify-center mb-6">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">E-Prescriptions</h3>
              <p className="text-gray-700 mb-4">
                Receive digital prescriptions directly from your doctor. Secure, verified, and accessible anytime.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Digitally signed
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Secure storage
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Easy access
                </li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-2xl hover:shadow-xl transition">
              <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center mb-6">
                <Pill className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Medicine Delivery</h3>
              <p className="text-gray-700 mb-4">
                Partner pharmacies fulfill your prescriptions and deliver medicines right to your doorstep.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Fast delivery
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Verified pharmacies
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  Real-time tracking
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Simple steps to better healthcare</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Register</h3>
              <p className="text-gray-600">Create your account and complete your profile</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Book Consultation</h3>
              <p className="text-gray-600">Choose a doctor and schedule your appointment</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Get Prescription</h3>
              <p className="text-gray-600">Receive your digital prescription securely</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                4
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Receive Medicine</h3>
              <p className="text-gray-600">Get your medicines delivered to your location</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">About TechHealth Hub</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Born out of a commitment to bridge the healthcare access gap in rural and semi-urban Luo Nyanza communities, TechHealth Hub connects patients with licensed clinicians through technology.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="text-center p-8 bg-blue-50 rounded-2xl">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Our Mission</h3>
              <p className="text-gray-600">
                To make quality healthcare accessible, affordable, and dignified for every member of the Luo Nyanza community, regardless of location.
              </p>
            </div>
            <div className="text-center p-8 bg-green-50 rounded-2xl">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Data Privacy</h3>
              <p className="text-gray-600">
                All health records are encrypted and protected in compliance with the Kenya Data Protection Act. Your data is yours.
              </p>
            </div>
            <div className="text-center p-8 bg-purple-50 rounded-2xl">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Licensed Partners</h3>
              <p className="text-gray-600">
                Every clinician and pharmacy on our platform is licensed, verified, and committed to delivering the highest standard of care.
              </p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-600 to-green-600 rounded-3xl p-10 text-white text-center">
            <p className="text-2xl font-bold mb-2">Serving Luo Nyanza Since 2024</p>
            <p className="text-blue-100 max-w-xl mx-auto">
              Starting in Kisumu and expanding across Siaya, Homabay, Migori, and Kisii counties — bringing digital healthcare closer to home.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Transform Healthcare Access?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of patients and healthcare providers already using TechHealth Hub
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register?role=patient" className="bg-white text-blue-600 px-8 py-4 rounded-full font-semibold hover:shadow-xl transition">
              Register as Patient
            </Link>
            <Link href="/register?role=doctor" className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-semibold hover:bg-white hover:text-blue-600 transition">
              Join as Healthcare Provider
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="mb-4">
                <Logo size="md" showText={true} linkTo="/" />
              </div>
              <p className="text-gray-400 text-sm">
                Bridging the healthcare access gap in Luo Nyanza through digital innovation.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">For Patients</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/register?role=patient" className="hover:text-white transition">Register</Link></li>
                <li><Link href="/consultations" className="hover:text-white transition">Book Consultation</Link></li>
                <li><Link href="/prescriptions" className="hover:text-white transition">My Prescriptions</Link></li>
                <li><Link href="/orders" className="hover:text-white transition">Track Orders</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">For Partners</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/register?role=doctor" className="hover:text-white transition">Join as Doctor</Link></li>
                <li><Link href="/register?role=pharmacy" className="hover:text-white transition">Join as Pharmacy</Link></li>
                <li><Link href="/partnerships" className="hover:text-white transition">Partnership Program</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> Luo Nyanza, Kenya</li>
                <li>Email: info@techhealthhub.co.ke</li>
                <li>Phone: +254 700 000 000</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 TechHealth Hub. All rights reserved. | Compliant with Kenya Data Protection Act</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
