import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// PATCH - update lead
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();
  const body = await request.json();

  // Build update object with only provided fields
  const updates: Record<string, unknown> = {};

  if (body.lead_status !== undefined) updates.lead_status = body.lead_status;
  if (body.lead_quality !== undefined) updates.lead_quality = body.lead_quality;
  if (body.lead_score !== undefined) updates.lead_score = body.lead_score;
  if (body.assigned_to !== undefined) updates.assigned_to = body.assigned_to;
  if (body.form_data !== undefined) updates.form_data = body.form_data;
  if (body.contacted_at !== undefined) updates.contacted_at = body.contacted_at;
  if (body.qualified_at !== undefined) updates.qualified_at = body.qualified_at;
  if (body.converted_at !== undefined) updates.converted_at = body.converted_at;

  const { data, error } = await supabase
    .from("crm_leads")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// DELETE - remove lead
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();

  const { error } = await supabase.from("crm_leads").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
