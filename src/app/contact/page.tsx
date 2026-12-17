"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@") || message.trim().length < 10) {
      toast.error("Please fill in your name, a valid email, and a message (10+ chars).");
      return;
    }
    toast.success("Thank you! Our Bechedaw.com support team has received your inquiry.");
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Contact Us</p>
        <h1 className="font-heading mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
          We&apos;re Here to Help
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Questions about seller verification, order disputes, or SSLCommerz payments? Reach out to
          our support desk.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card className="rounded-2xl border-border/80">
            <CardContent className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading font-bold">Head Office</h2>
                <p className="text-sm text-muted-foreground">
                  Road 11, Block F, Banani, Dhaka 1213, Bangladesh
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/80">
            <CardContent className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading font-bold">Email Support</h2>
                <p className="text-sm text-muted-foreground">support@bechedaw.com</p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/80">
            <CardContent className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading font-bold">Hotline</h2>
                <p className="text-sm text-muted-foreground">+880 1711-000000 (Sat–Thu, 9am–8pm)</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl border-border/80 shadow-sm lg:col-span-7">
          <CardHeader>
            <CardTitle className="font-heading text-xl font-bold">Send a Message</CardTitle>
            <CardDescription>
              Typical response time is under 24 hours on business days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="c-name" className="text-sm font-medium">
                    Your Name
                  </label>
                  <Input
                    id="c-name"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="c-email" className="text-sm font-medium">
                    Email Address
                  </label>
                  <Input
                    id="c-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="c-subject" className="text-sm font-medium">
                  Subject
                </label>
                <Input
                  id="c-subject"
                  placeholder="Order inquiry, seller application, feedback..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="c-msg" className="text-sm font-medium">
                  Message
                </label>
                <Textarea
                  id="c-msg"
                  rows={4}
                  placeholder="How can we help you today?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="rounded-xl"
                />
              </div>

              <Button type="submit" className="h-11 rounded-xl px-6 font-semibold">
                <Send className="mr-2 h-4 w-4" />
                Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
