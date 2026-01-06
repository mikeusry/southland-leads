"use client";

import { useState, useEffect, useCallback } from "react";
import { Lead } from "@/types/lead";
import { LeadCard } from "@/components/lead-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// Demo data - shown when Supabase isn't configured
const DEMO_LEADS: Lead[] = [
  {
    id: "demo-1",
    site_id: "demo",
    phone: "(320) 555-1234",
    first_name: "Tim",
    last_name: "Abraham",
    company: "B and T Natural Broilers",
    source: "direct",
    lead_type: "phone_call",
    form_data: {
      call_type: "voicemail",
      transcript:
        "Good morning. This is Tim Abraham, B and T Natural Broilers in Central Minnesota. We're looking to start using organic products for chickens. Seems like you guys have a lot of different products. Can you give me a callback?",
      duration_seconds: 45,
      area_code: "320",
      state: "Minnesota",
      pixel_match: {
        session_id: "abc123",
        pages_viewed: ["/", "/poultry", "/big-ole-bird", "/contact"],
        first_seen: new Date(Date.now() - 3600000).toISOString(),
        city: "Wyoming",
        region: "MN",
      },
    },
    lead_score: 25,
    lead_status: "new",
    lead_quality: "warm",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    site_id: "demo",
    phone: "(404) 555-9876",
    source: "direct",
    lead_type: "phone_call",
    form_data: {
      call_type: "missed",
      area_code: "404",
      state: "Georgia",
    },
    lead_score: 5,
    lead_status: "new",
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date(Date.now() - 7200000).toISOString(),
  },
];

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<"all" | "new">("new");
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leads");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setLeads(data);
      setIsDemo(false);
    } catch {
      // Fall back to demo data if Supabase isn't configured
      setLeads(DEMO_LEADS);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    // Optimistic update
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === id ? { ...lead, lead_status: newStatus } : lead
      )
    );

    // Skip API call for demo leads
    if (id.startsWith("demo-")) return;

    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update");
    } catch {
      toast.error("Failed to save status");
      fetchLeads();
    }
  };

  const filteredLeads =
    filter === "new" ? leads.filter((l) => l.lead_status === "new") : leads;

  const newCount = leads.filter((l) => l.lead_status === "new").length;

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto p-6">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">Incoming Leads</h1>
            {isDemo && (
              <Badge variant="outline" className="text-xs">
                Demo Mode
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1">
            Review calls and form submissions, send qualified leads to HubSpot
          </p>
        </header>

        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            <Button
              variant={filter === "new" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("new")}
            >
              New
              {newCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {newCount}
                </Badge>
              )}
            </Button>
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              All
            </Button>
          </div>
          <Button variant="outline" size="sm" onClick={fetchLeads} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </Button>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Loading leads...</p>
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No leads to review</p>
            </div>
          ) : (
            filteredLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onStatusChange={handleStatusChange}
              />
            ))
          )}
        </div>
      </div>
    </main>
  );
}
