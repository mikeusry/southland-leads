import { NextRequest, NextResponse } from "next/server";
import { Lead, PhoneCallData } from "@/types/lead";

export async function POST(request: NextRequest) {
  const { lead } = (await request.json()) as { lead: Lead };

  const HUBSPOT_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!HUBSPOT_TOKEN) {
    return NextResponse.json(
      { error: "HubSpot token not configured" },
      { status: 500 }
    );
  }

  try {
    const formData = lead.form_data as unknown as PhoneCallData | null;

    // Build notes from transcript and pixel data
    const notes: string[] = [];

    if (formData?.transcript) {
      notes.push(`**Voicemail Transcript:**\n${formData.transcript}`);
    }

    if (formData?.pixel_match) {
      const pm = formData.pixel_match;
      notes.push(`\n**Pixel Journey:**`);
      if (pm.city) notes.push(`- Location: ${pm.city}, ${pm.region}`);
      if (pm.pages_viewed) notes.push(`- Pages: ${pm.pages_viewed.join(" → ")}`);
      if (pm.first_seen) notes.push(`- First seen: ${new Date(pm.first_seen).toLocaleString()}`);
    }

    if (lead.utm_source) {
      notes.push(`\n**Attribution:**`);
      notes.push(`- Source: ${lead.utm_source}/${lead.utm_medium}`);
      if (lead.utm_campaign) notes.push(`- Campaign: ${lead.utm_campaign}`);
    }

    // Create contact
    const contactRes = await fetch(
      "https://api.hubapi.com/crm/v3/objects/contacts",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HUBSPOT_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties: {
            firstname: lead.first_name || "",
            lastname: lead.last_name || "",
            phone: lead.phone || "",
            email: lead.email || "",
            company: lead.company || "",
            hs_lead_status: "NEW",
            leadsource: lead.utm_source || lead.source || "phone",
            state: formData?.state || "",
          },
        }),
      }
    );

    if (!contactRes.ok) {
      const error = await contactRes.json();
      throw new Error(error.message || "Failed to create contact");
    }

    const contact = await contactRes.json();
    const contactId = contact.id;

    // Create note with all context
    if (notes.length > 0) {
      await fetch("https://api.hubapi.com/crm/v3/objects/notes", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HUBSPOT_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties: {
            hs_timestamp: new Date().toISOString(),
            hs_note_body: notes.join("\n"),
          },
          associations: [
            {
              to: { id: contactId },
              types: [
                {
                  associationCategory: "HUBSPOT_DEFINED",
                  associationTypeId: 202, // note to contact
                },
              ],
            },
          ],
        }),
      });
    }

    return NextResponse.json({
      success: true,
      contactId,
      message: "Contact created successfully",
    });
  } catch (error) {
    console.error("HubSpot error:", error);
    return NextResponse.json(
      {
        error: "Failed to create HubSpot contact",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
