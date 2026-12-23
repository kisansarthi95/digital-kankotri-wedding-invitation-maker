import { kk } from '../config/wedding';

export type AttendanceStatus = 'Joyfully Attending' | 'Regretfully Declining';

export interface RSVPFormData {
  name: string;
  whatsapp: string;
  attendance: AttendanceStatus;
  notes?: string;
  guests?: number;
}

export interface RSVPResponse {
  success: boolean;
  message: string;
}

/**
 * Clean RSVP submission abstraction that can easily be connected to an API route,
 * Google Sheets App Script, Supabase, Firebase, or WhatsApp webhook.
 */
export async function submitRSVP(data: RSVPFormData): Promise<RSVPResponse> {
  // 1. Basic validation
  if (!data.name || data.name.trim().length < 2) {
    throw new Error("કૃપા કરીને આપનું પૂરું નામ લખો.");
  }

  const cleanPhone = data.whatsapp
    .replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)))
    .replace(/[^0-9+]/g, '');
  if (cleanPhone.length < 8) {
    throw new Error("કૃપા કરીને સાચો વોટ્સએપ નંબર લખો.");
  }

  if (!data.attendance) {
    throw new Error("કૃપા કરીને હાજરી પસંદ કરો.");
  }

  // 2. Send to the host through the builder's server. In the editor preview there is no link yet.
  const url = kk.rsvpUrl;
  if (!url) {
    throw new Error("આ નમૂનો છે. લિંક બન્યા પછી જવાબ યજમાનને પહોંચશે.");
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: data.name.trim(),
      phone: cleanPhone,
      attending: data.attendance === 'Joyfully Attending',
      guests: data.guests || 1,
      message: (data.notes || '').trim(),
    }),
  });
  if (!res.ok) {
    throw new Error("જવાબ મોકલાયો નહીં. થોડી વાર પછી ફરી પ્રયત્ન કરો.");
  }

  return {
    success: true,
    message: data.attendance === 'Joyfully Attending'
      ? `આભાર, ${data.name.trim()}! આપની રાહ જોઈશું.`
      : `જાણ કરવા બદલ આભાર, ${data.name.trim()}. આપની ખોટ વર્તાશે.`
  };
}
