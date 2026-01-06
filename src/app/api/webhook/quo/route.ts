import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// Southland Organics site_id
const SITE_ID = "21f83386-0f05-4ef4-9f83-ef00c20ca67d";

// Area code to state mapping
const AREA_CODE_TO_STATE: Record<string, string> = {
  // Minnesota
  "218": "Minnesota", "320": "Minnesota", "507": "Minnesota",
  "612": "Minnesota", "651": "Minnesota", "763": "Minnesota", "952": "Minnesota",
  // Georgia
  "229": "Georgia", "404": "Georgia", "470": "Georgia", "478": "Georgia",
  "678": "Georgia", "706": "Georgia", "762": "Georgia", "770": "Georgia", "912": "Georgia",
  // Texas
  "210": "Texas", "214": "Texas", "254": "Texas", "281": "Texas",
  "361": "Texas", "409": "Texas", "432": "Texas", "469": "Texas",
  "512": "Texas", "682": "Texas", "713": "Texas", "806": "Texas",
  "817": "Texas", "830": "Texas", "832": "Texas", "903": "Texas",
  "915": "Texas", "936": "Texas", "940": "Texas", "956": "Texas", "972": "Texas",
};

interface QuoWebhookPayload {
  event: string;
  data: {
    id: string;
    direction: "inbound" | "outbound";
    from: string;
    to: string;
    status: "completed" | "missed" | "voicemail";
    duration?: number;
    transcript?: string;
    voicemailUrl?: string;
    createdAt: string;
    participants?: Array<{
      name?: string;
      phoneNumber: string;
    }>;
  };
}

export async function POST(request: NextRequest) {
  // Verify webhook secret
  const webhookSecret = process.env.QUO_WEBHOOK_SECRET;
  const signature = request.headers.get("x-quo-signature");

  if (webhookSecret && signature !== webhookSecret) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const payload: QuoWebhookPayload = await request.json();

    // Only process inbound calls
    if (payload.data.direction !== "inbound") {
      return NextResponse.json({ message: "Skipped outbound call" });
    }

    // Extract phone info
    const phone = payload.data.from;
    const phoneDigits = phone.replace(/\D/g, "");
    const areaCode = phoneDigits.slice(
      phoneDigits.length === 11 ? 1 : 0,
      phoneDigits.length === 11 ? 4 : 3
    );
    const state = AREA_CODE_TO_STATE[areaCode] || null;

    // Determine call type
    let callType: "voicemail" | "missed" | "answered" = "answered";
    if (payload.data.status === "voicemail") {
      callType = "voicemail";
    } else if (payload.data.status === "missed") {
      callType = "missed";
    }

    // Extract caller name if available
    const participant = payload.data.participants?.find(
      (p) => p.phoneNumber === phone
    );
    const callerName = participant?.name || null;

    // Parse name into first/last
    let firstName = null;
    let lastName = null;
    if (callerName) {
      const parts = callerName.split(" ");
      firstName = parts[0] || null;
      lastName = parts.slice(1).join(" ") || null;
    }

    // Create lead in crm_leads
    const supabase = createServerClient();

    const lead = {
      site_id: SITE_ID,
      phone: phone,
      first_name: firstName,
      last_name: lastName,
      source: "direct",
      lead_type: "phone_call",
      form_data: {
        call_type: callType,
        transcript: payload.data.transcript || null,
        duration_seconds: payload.data.duration || null,
        voicemail_url: payload.data.voicemailUrl || null,
        area_code: areaCode,
        state: state,
        quo_call_id: payload.data.id,
        received_at: payload.data.createdAt,
      },
      lead_score: callType === "voicemail" ? 20 : 10,
      lead_status: "new",
      lead_quality: callType === "voicemail" ? "warm" : null,
    };

    const { data, error } = await supabase
      .from("crm_leads")
      .insert(lead)
      .select()
      .single();

    if (error) {
      console.error("Failed to create lead:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      leadId: data.id,
      message: "Lead created",
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 }
    );
  }
}

// Respond to webhook verification
export async function GET() {
  return NextResponse.json({ status: "ok" });
}
