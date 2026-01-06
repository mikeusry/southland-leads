"use client";

import React from "react";
import { Lead, PhoneCallData } from "@/types/lead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useState } from "react";

interface LeadCardProps {
  lead: Lead;
  onStatusChange: (id: string, status: string) => void;
}

export function LeadCard({ lead, onStatusChange }: LeadCardProps) {
  const [sending, setSending] = useState(false);

  // Extract form_data for phone calls
  const formData = lead.form_data as unknown as PhoneCallData | null;
  const displayName =
    [lead.first_name, lead.last_name].filter(Boolean).join(" ") ||
    lead.company ||
    "Unknown";

  const handleSendToHubSpot = async () => {
    setSending(true);
    try {
      const res = await fetch("/api/hubspot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create contact");
      }

      const data = await res.json();
      toast.success(`Contact created in HubSpot`, {
        description: `ID: ${data.contactId}`,
      });
      onStatusChange(lead.id, "contacted");
    } catch (error) {
      toast.error("Failed to send to HubSpot", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setSending(false);
    }
  };

  const handleSkip = () => {
    onStatusChange(lead.id, "unqualified");
    toast.info("Lead marked unqualified");
  };

  const getLeadTypeBadge = () => {
    if (lead.lead_type === "phone_call" && formData?.call_type) {
      const badges: Record<string, React.ReactNode> = {
        voicemail: <Badge variant="secondary">Voicemail</Badge>,
        missed: <Badge variant="outline">Missed Call</Badge>,
        answered: <Badge>Answered</Badge>,
      };
      return badges[formData.call_type] || <Badge>Call</Badge>;
    }
    if (lead.lead_type === "form_submission") {
      return <Badge variant="secondary">Form</Badge>;
    }
    return <Badge variant="outline">{lead.lead_type || "Lead"}</Badge>;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const isNew = lead.lead_status === "new";

  return (
    <Card className={!isNew ? "opacity-60" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{displayName}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {lead.phone || lead.email}
              {formData?.state && ` • ${formData.state}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {getLeadTypeBadge()}
            {lead.lead_quality && (
              <Badge
                variant={lead.lead_quality === "hot" ? "destructive" : "outline"}
                className="text-xs"
              >
                {lead.lead_quality}
              </Badge>
            )}
            <span className="text-xs text-muted-foreground">
              {formatDate(lead.created_at)}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Transcript for phone calls */}
        {formData?.transcript && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">
              Transcript
            </p>
            <p className="text-sm bg-muted p-3 rounded-md">{formData.transcript}</p>
          </div>
        )}

        {/* UTM/Source info */}
        {(lead.utm_source || lead.source) && (
          <div className="flex flex-wrap gap-2">
            {lead.source && (
              <Badge variant="outline" className="text-xs">
                {lead.source}
              </Badge>
            )}
            {lead.utm_source && (
              <Badge variant="outline" className="text-xs">
                {lead.utm_source}/{lead.utm_medium}
              </Badge>
            )}
            {lead.utm_campaign && (
              <Badge variant="outline" className="text-xs">
                {lead.utm_campaign}
              </Badge>
            )}
          </div>
        )}

        {/* Pixel match from form_data */}
        {formData?.pixel_match ? (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">
              Pixel Match Found
            </p>
            <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 p-3 rounded-md space-y-2">
              <div className="flex flex-wrap gap-2">
                {formData.pixel_match.city && (
                  <Badge variant="outline" className="text-xs">
                    {formData.pixel_match.city}, {formData.pixel_match.region}
                  </Badge>
                )}
              </div>
              {formData.pixel_match.pages_viewed && (
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Pages: </span>
                  {formData.pixel_match.pages_viewed.join(" → ")}
                </div>
              )}
            </div>
          </div>
        ) : lead.lead_type === "phone_call" ? (
          <div className="bg-muted p-3 rounded-md">
            <p className="text-sm text-muted-foreground">No pixel match found</p>
          </div>
        ) : null}

        <Separator />

        {isNew ? (
          <div className="flex gap-2">
            <Button onClick={handleSendToHubSpot} disabled={sending} className="flex-1">
              {sending ? "Sending..." : "Send to HubSpot"}
            </Button>
            <Button variant="outline" onClick={handleSkip}>
              Skip
            </Button>
          </div>
        ) : (
          <div className="text-center">
            <Badge variant={lead.lead_status === "contacted" ? "default" : "secondary"}>
              {lead.lead_status}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
