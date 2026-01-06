import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// Southland Organics site_id in point.dog
const SITE_ID = "21f83386-0f05-4ef4-9f83-ef00c20ca67d";

// GET all leads for Southland Organics
export async function GET() {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("crm_leads")
    .select("*")
    .eq("site_id", SITE_ID)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST new lead
export async function POST(request: NextRequest) {
  const supabase = createServerClient();
  const body = await request.json();

  const lead = {
    site_id: SITE_ID,
    phone: body.phone || null,
    email: body.email || null,
    first_name: body.first_name || null,
    last_name: body.last_name || null,
    company: body.company || null,
    source: body.source || "direct",
    medium: body.medium || null,
    campaign: body.campaign || null,
    landing_page: body.landing_page || null,
    utm_source: body.utm_source || null,
    utm_medium: body.utm_medium || null,
    utm_campaign: body.utm_campaign || null,
    lead_type: body.lead_type || "phone_call",
    form_name: body.form_name || null,
    form_data: body.form_data || null, // JSONB for transcript, pixel_match, etc.
    lead_score: body.lead_score || 0,
    lead_status: body.lead_status || "new",
    lead_quality: body.lead_quality || null,
    assigned_to: body.assigned_to || null,
  };

  const { data, error } = await supabase
    .from("crm_leads")
    .insert(lead)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
