// Matches crm_leads table in point.dog Supabase
export interface Lead {
  id: string;
  site_id: string;

  // Contact info
  email?: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  company?: string;

  // Source attribution
  source?: string; // organic, paid, referral, direct, social
  medium?: string;
  campaign?: string;
  landing_page?: string;
  landing_page_id?: string;
  referrer?: string;

  // UTM parameters
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;

  // Lead details
  lead_type?: string; // form_submission, phone_call, chat, email
  form_name?: string;
  form_data?: Record<string, unknown>; // JSONB - stores transcript, pixel match, etc.

  // Qualification
  lead_score: number;
  lead_status: string; // new, contacted, qualified, proposal, won, lost, unqualified
  lead_quality?: string; // hot, warm, cold

  // Value tracking
  estimated_value?: number;
  actual_value?: number;

  // Assignment
  assigned_to?: string;

  // Timestamps
  last_activity_at?: string;
  contacted_at?: string;
  qualified_at?: string;
  converted_at?: string;
  closed_at?: string;
  created_at: string;
  updated_at: string;
}

// Pixel match data stored in form_data JSONB
export interface PixelMatch {
  session_id: string;
  pages_viewed: string[];
  first_seen: string;
  city?: string;
  region?: string;
}

// Extended form_data for phone calls
export interface PhoneCallData {
  call_type: "voicemail" | "missed" | "answered";
  transcript?: string;
  duration_seconds?: number;
  area_code?: string;
  state?: string;
  pixel_match?: PixelMatch;
  hubspot_contact_id?: string;
}
