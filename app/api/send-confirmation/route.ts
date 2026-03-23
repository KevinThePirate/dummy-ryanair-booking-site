import { NextResponse } from 'next/server'

interface PassengerInfo {
  title: string
  firstName: string
  lastName: string
  dateOfBirth: string
  email: string
  phone: string
}

interface FlightData {
  flight: {
    departureTime: string
    arrivalTime: string
    duration: string
    flightNumber: string
    prices: Record<string, number>
  }
  fareType: string
}

interface BookingPayload {
  bookingRef: string
  passenger: PassengerInfo
  origin: string
  destination: string
  departureDate: string
  returnDate: string
  isOneWay: boolean
  outboundFlight?: FlightData
  inboundFlight?: FlightData
  adults: number
  children: number
  originCity?: string
  destinationCity?: string
}

function formatPrice(p: number): string {
  return `€${p.toFixed(2)}`
}

function formatDate(d: string): string {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function buildEmailHtml(payload: BookingPayload): string {
  const {
    bookingRef,
    passenger,
    origin,
    destination,
    departureDate,
    returnDate,
    isOneWay,
    outboundFlight,
    inboundFlight,
    adults,
    children,
    originCity,
    destinationCity,
  } = payload

  const outPrice = outboundFlight?.flight.prices[outboundFlight.fareType] ?? 0
  const inPrice = inboundFlight?.flight.prices[inboundFlight.fareType] ?? 0
  const pax = adults + children
  const total = (outPrice + inPrice) * pax

  const returnSection =
    !isOneWay && inboundFlight
      ? `
    <div style="background:#f8f9fa;border-radius:8px;padding:16px;margin-top:12px;">
      <div style="font-size:11px;font-weight:700;color:#666;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">
        Return · ${formatDate(returnDate)}
      </div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="text-align:center;width:80px;">
            <div style="font-size:28px;font-weight:900;color:#1a1a1a;">${inboundFlight.flight.departureTime}</div>
            <div style="font-size:13px;font-weight:700;color:#555;">${destination}</div>
            <div style="font-size:11px;color:#888;">${destinationCity}</div>
          </td>
          <td style="text-align:center;padding:0 12px;">
            <div style="font-size:12px;color:#aaa;margin-bottom:4px;">${inboundFlight.flight.duration}</div>
            <div style="border-top:2px solid #ddd;position:relative;">
              <span style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);font-size:16px;">✈</span>
            </div>
            <div style="font-size:11px;color:#073DA3;font-weight:600;margin-top:8px;">Direct</div>
          </td>
          <td style="text-align:center;width:80px;">
            <div style="font-size:28px;font-weight:900;color:#1a1a1a;">${inboundFlight.flight.arrivalTime}</div>
            <div style="font-size:13px;font-weight:700;color:#555;">${origin}</div>
            <div style="font-size:11px;color:#888;">${originCity}</div>
          </td>
        </tr>
      </table>
      <div style="margin-top:10px;font-size:12px;color:#aaa;">
        Flight ${inboundFlight.flight.flightNumber} &middot; <span style="text-transform:capitalize">${inboundFlight.fareType}</span> fare
      </div>
    </div>`
      : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Booking Confirmation ${bookingRef}</title>
</head>
<body style="margin:0;padding:20px;background:#eef2f7;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);max-width:600px;">

          <!-- Header -->
          <tr>
            <td style="background:#073DA3;padding:28px 32px;text-align:center;">
              <div style="font-size:32px;font-weight:900;color:#fff;letter-spacing:-1px;">
                <span style="color:#F5A623;">✈</span> RYANAIR
              </div>
              <div style="color:#b3c6e7;font-size:13px;margin-top:4px;">
                Booking Confirmation — Practice Site
              </div>
            </td>
          </tr>

          <!-- Booking reference -->
          <tr>
            <td style="background:#00A550;padding:20px 32px;text-align:center;">
              <div style="font-size:13px;color:#d4f7e7;font-weight:600;margin-bottom:8px;">Your Booking Reference</div>
              <div style="font-size:36px;font-family:Courier New,monospace;font-weight:900;color:#fff;letter-spacing:8px;background:rgba(255,255,255,0.15);padding:12px 24px;border-radius:8px;display:inline-block;">
                ${bookingRef}
              </div>
              <div style="font-size:12px;color:#d4f7e7;margin-top:10px;">
                Please keep this reference safe — you will need it to manage your booking.
              </div>
            </td>
          </tr>

          <!-- Flight details -->
          <tr>
            <td style="padding:28px 32px;">
              <div style="font-size:13px;font-weight:700;color:#073DA3;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px;">
                Flight Details
              </div>

              <!-- Outbound -->
              <div style="background:#f8f9fa;border-radius:8px;padding:16px;border-left:4px solid #073DA3;">
                <div style="font-size:11px;font-weight:700;color:#073DA3;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">
                  ${isOneWay ? 'One Way' : 'Outbound'} · ${formatDate(departureDate)}
                </div>
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="text-align:center;width:80px;">
                      <div style="font-size:28px;font-weight:900;color:#1a1a1a;">${outboundFlight?.flight.departureTime ?? '--'}</div>
                      <div style="font-size:13px;font-weight:700;color:#555;">${origin}</div>
                      <div style="font-size:11px;color:#888;">${originCity}</div>
                    </td>
                    <td style="text-align:center;padding:0 12px;">
                      <div style="font-size:12px;color:#aaa;margin-bottom:4px;">${outboundFlight?.flight.duration ?? ''}</div>
                      <div style="border-top:2px solid #ddd;position:relative;">
                        <span style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);font-size:16px;">✈</span>
                      </div>
                      <div style="font-size:11px;color:#073DA3;font-weight:600;margin-top:8px;">Direct</div>
                    </td>
                    <td style="text-align:center;width:80px;">
                      <div style="font-size:28px;font-weight:900;color:#1a1a1a;">${outboundFlight?.flight.arrivalTime ?? '--'}</div>
                      <div style="font-size:13px;font-weight:700;color:#555;">${destination}</div>
                      <div style="font-size:11px;color:#888;">${destinationCity}</div>
                    </td>
                  </tr>
                </table>
                <div style="margin-top:10px;font-size:12px;color:#aaa;">
                  Flight ${outboundFlight?.flight.flightNumber ?? ''} &middot; <span style="text-transform:capitalize">${outboundFlight?.fareType ?? ''}</span> fare
                </div>
              </div>

              ${returnSection}
            </td>
          </tr>

          <!-- Passenger details -->
          <tr>
            <td style="padding:0 32px 28px;">
              <div style="font-size:13px;font-weight:700;color:#073DA3;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px;">
                Passenger Details
              </div>
              <table width="100%" cellpadding="6" cellspacing="0" border="0" style="font-size:14px;">
                <tr>
                  <td style="color:#888;width:40%;">Name</td>
                  <td style="font-weight:700;color:#1a1a1a;">${passenger.title} ${passenger.firstName} ${passenger.lastName}</td>
                </tr>
                <tr style="background:#f9f9f9;">
                  <td style="color:#888;">Date of Birth</td>
                  <td style="font-weight:700;color:#1a1a1a;">${formatDate(passenger.dateOfBirth)}</td>
                </tr>
                <tr>
                  <td style="color:#888;">Email</td>
                  <td style="font-weight:700;color:#1a1a1a;">${passenger.email}</td>
                </tr>
                <tr style="background:#f9f9f9;">
                  <td style="color:#888;">Phone</td>
                  <td style="font-weight:700;color:#1a1a1a;">${passenger.phone}</td>
                </tr>
                <tr>
                  <td style="color:#888;">Passengers</td>
                  <td style="font-weight:700;color:#1a1a1a;">
                    ${adults} adult${adults > 1 ? 's' : ''}${children > 0 ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Total -->
          <tr>
            <td style="background:#073DA3;padding:20px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="color:#fff;font-size:16px;font-weight:700;">Total Paid</td>
                  <td style="text-align:right;color:#fff;font-size:32px;font-weight:900;">${formatPrice(total)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="color:#b3c6e7;font-size:12px;padding-top:4px;">Includes all taxes, fees &amp; charges</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;background:#f8f9fa;text-align:center;">
              <p style="font-size:12px;color:#999;margin:0;">
                This is a <strong>practice booking site</strong> for educational purposes only.
              </p>
              <p style="font-size:12px;color:#bbb;margin:6px 0 0;">
                No real flights have been booked and no charges have been made.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export async function POST(request: Request) {
  try {
    const body: BookingPayload = await request.json()

    if (!process.env.RESEND_API_KEY) {
      console.log('[send-confirmation] No RESEND_API_KEY configured — skipping email send.')
      return NextResponse.json({ success: false, message: 'Email service not configured' })
    }

    // Dynamically import resend to avoid build errors when key isn't set
    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    const fromEmail = process.env.RESEND_FROM_EMAIL ?? 'Booking Confirmation <onboarding@resend.dev>'
    const subject = `Booking Confirmed: ${body.bookingRef} | ${body.originCity ?? body.origin} → ${body.destinationCity ?? body.destination}`

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: body.passenger.email,
      subject,
      html: buildEmailHtml(body),
    })

    if (error) {
      console.error('[send-confirmation] Resend error:', error)
      return NextResponse.json({ success: false, error })
    }

    console.log('[send-confirmation] Email sent successfully:', data?.id)
    return NextResponse.json({ success: true, id: data?.id })
  } catch (err) {
    console.error('[send-confirmation] Unexpected error:', err)
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}
