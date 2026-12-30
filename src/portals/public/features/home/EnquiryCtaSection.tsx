"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, Phone, Send, Wrench } from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  validateCustomerName,
  validateIndianMobile,
} from "@shared/utils/validators";
import {
  Badge,
  Button,
  Input,
  Modal,
  Textarea,
  useToast,
} from "@shared/components/ui";
import { Reveal } from "@shared/components/motion/MotionPrimitives";

export function EnquiryCtaSection() {
  const { createEnquiry } = useAppStore();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateCustomerName(name);
    if (nameErr) {
      setError(nameErr);
      return;
    }
    const mobileErr = validateIndianMobile(whatsapp);
    if (mobileErr) {
      setError(mobileErr);
      return;
    }
    if (message.trim().length < 5) {
      setError("Please include a short enquiry message.");
      return;
    }

    createEnquiry({
      type: "GENERAL",
      targetLabel: "Home Page Quick Enquiry",
      customerName: name,
      whatsappNumber: whatsapp,
      message,
    });

    setError("");
    setModalOpen(false);
    setName("");
    setWhatsapp("");
    setMessage("");

    showToast({
      type: "success",
      title: "Demo Enquiry Recorded",
      description:
        "Saved to shared mock store & LocalStorage for Admin Enquiry Management.",
    });
  };

  return (
    <section className="py-16 sm:py-20 bg-black/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="bg-[#0E2E48]/76 backdrop-blur-xl rounded-3xl border border-[#879EAF]/35 p-8 sm:p-12 text-white shadow-2xl shadow-black/45">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <Badge
                  variant="silver"
                  className="bg-[#14405F] text-white border-[#879EAF]/40"
                >
                  Customer Support &amp; Enquiries
                </Badge>
                <h2 className="text-white font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
                  Need a Service Estimate or Part Availability Check?
                </h2>
                <p className="text-sm sm:text-base font-normal text-white leading-relaxed max-w-2xl">
                  Book your car service or wash online, or send a quick
                  WhatsApp-ready enquiry to our workshop desk.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-white" />
                    {BRAND_INFO.phone}
                  </span>
                  <span className="text-white/50">•</span>
                  <span>{BRAND_INFO.hours}</span>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-end">
                <Link href="/service-booking" className="w-full sm:w-auto">
                  <Button
                    variant="accent"
                    size="lg"
                    fullWidth
                    leftIcon={<Wrench className="h-4 w-4" />}
                    className="border border-[#879EAF]/30"
                  >
                    Book Service
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setModalOpen(true)}
                  leftIcon={<MessageCircle className="h-4 w-4" />}
                  className="bg-white/[0.06]/12 text-white border-white/25 hover:bg-white/[0.08]/20"
                >
                  Quick Enquiry
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Quick Customer Enquiry (Demo)"
        description="Send a sample enquiry. No backend or WhatsApp API call is triggered."
        size="md"
      >
        <form onSubmit={handleEnquirySubmit} className="space-y-4">
          <Input
            label="Your Name"
            placeholder="e.g. Karthik Raman"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="WhatsApp Number (+91)"
            placeholder="10-digit mobile number"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            maxLength={10}
            required
          />
          <Textarea
            label="Enquiry Details"
            placeholder="Tell us your car model, service question, or spare part requirement..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            required
          />

          {error && (
            <p className="text-xs font-medium text-white">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              leftIcon={<Send className="h-4 w-4" />}
            >
              Submit Demo Enquiry
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
