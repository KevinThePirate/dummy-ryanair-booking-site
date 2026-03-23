'use client'

import { useState, useCallback } from 'react'

// ============================================================
// TYPES
// ============================================================

interface Airport {
  code: string
  city: string
  country: string
  name: string
}

interface FlightPrices {
  value: number
  regular: number
  plus: number
}

interface Flight {
  id: string
  departureTime: string
  arrivalTime: string
  duration: string
  flightNumber: string
  prices: FlightPrices
}

interface SelectedFlight {
  flight: Flight
  fareType: 'value' | 'regular' | 'plus'
}

interface PassengerInfo {
  title: string
  firstName: string
  lastName: string
  dateOfBirth: string
  email: string
  confirmEmail: string
  phone: string
}

interface BookingState {
  step: 1 | 2 | 3 | 4
  origin: string
  destination: string
  departureDate: string
  returnDate: string
  isOneWay: boolean
  adults: number
  children: number
  infants: number
  outboundFlight?: SelectedFlight
  inboundFlight?: SelectedFlight
  selectingReturn: boolean
  passenger?: PassengerInfo
  bookingRef?: string
  emailSent?: boolean
}

// ============================================================
// AIRPORT DATA
// ============================================================

const airports: Airport[] = [
  { code: 'DUB', city: 'Dublin', country: 'Ireland', name: 'Dublin Airport' },
  { code: 'ORK', city: 'Cork', country: 'Ireland', name: 'Cork Airport' },
  { code: 'KIR', city: 'Kerry', country: 'Ireland', name: 'Kerry Airport' },
  { code: 'NOC', city: 'Knock', country: 'Ireland', name: 'Ireland West Airport' },
  { code: 'STN', city: 'London', country: 'United Kingdom', name: 'London Stansted' },
  { code: 'LGW', city: 'London', country: 'United Kingdom', name: 'London Gatwick' },
  { code: 'LTN', city: 'London', country: 'United Kingdom', name: 'London Luton' },
  { code: 'MAN', city: 'Manchester', country: 'United Kingdom', name: 'Manchester Airport' },
  { code: 'EDI', city: 'Edinburgh', country: 'United Kingdom', name: 'Edinburgh Airport' },
  { code: 'GLA', city: 'Glasgow', country: 'United Kingdom', name: 'Glasgow Airport' },
  { code: 'BRS', city: 'Bristol', country: 'United Kingdom', name: 'Bristol Airport' },
  { code: 'BHX', city: 'Birmingham', country: 'United Kingdom', name: 'Birmingham Airport' },
  { code: 'LPL', city: 'Liverpool', country: 'United Kingdom', name: 'Liverpool John Lennon' },
  { code: 'BCN', city: 'Barcelona', country: 'Spain', name: 'Barcelona El Prat' },
  { code: 'MAD', city: 'Madrid', country: 'Spain', name: 'Madrid Barajas' },
  { code: 'ALC', city: 'Alicante', country: 'Spain', name: 'Alicante Airport' },
  { code: 'AGP', city: 'Malaga', country: 'Spain', name: 'Malaga Airport' },
  { code: 'PMI', city: 'Palma', country: 'Spain', name: 'Palma de Mallorca' },
  { code: 'IBZ', city: 'Ibiza', country: 'Spain', name: 'Ibiza Airport' },
  { code: 'TFS', city: 'Tenerife', country: 'Spain', name: 'Tenerife South' },
  { code: 'LPA', city: 'Gran Canaria', country: 'Spain', name: 'Gran Canaria Airport' },
  { code: 'ACE', city: 'Lanzarote', country: 'Spain', name: 'Lanzarote Airport' },
  { code: 'FAO', city: 'Faro', country: 'Portugal', name: 'Faro Airport' },
  { code: 'LIS', city: 'Lisbon', country: 'Portugal', name: 'Lisbon Portela' },
  { code: 'OPO', city: 'Porto', country: 'Portugal', name: 'Porto Airport' },
  { code: 'BVA', city: 'Paris', country: 'France', name: 'Paris Beauvais' },
  { code: 'NCE', city: 'Nice', country: 'France', name: "Nice Côte d'Azur" },
  { code: 'MRS', city: 'Marseille', country: 'France', name: 'Marseille Airport' },
  { code: 'AMS', city: 'Amsterdam', country: 'Netherlands', name: 'Amsterdam Schiphol' },
  { code: 'CIA', city: 'Rome', country: 'Italy', name: 'Rome Ciampino' },
  { code: 'FCO', city: 'Rome', country: 'Italy', name: 'Rome Fiumicino' },
  { code: 'BGY', city: 'Milan', country: 'Italy', name: 'Milan Bergamo' },
  { code: 'VCE', city: 'Venice', country: 'Italy', name: 'Venice Marco Polo' },
  { code: 'NAP', city: 'Naples', country: 'Italy', name: 'Naples Airport' },
  { code: 'BRU', city: 'Brussels', country: 'Belgium', name: 'Brussels Airport' },
  { code: 'PRG', city: 'Prague', country: 'Czech Republic', name: 'Václav Havel Airport' },
  { code: 'WAW', city: 'Warsaw', country: 'Poland', name: 'Warsaw Chopin Airport' },
  { code: 'KRK', city: 'Krakow', country: 'Poland', name: 'Kraków Airport' },
  { code: 'ATH', city: 'Athens', country: 'Greece', name: 'Athens International' },
  { code: 'HER', city: 'Heraklion', country: 'Greece', name: 'Heraklion (Crete)' },
  { code: 'RHO', city: 'Rhodes', country: 'Greece', name: 'Rhodes Airport' },
  { code: 'CFU', city: 'Corfu', country: 'Greece', name: 'Corfu Airport' },
  { code: 'BUD', city: 'Budapest', country: 'Hungary', name: 'Budapest Liszt Ferenc' },
  { code: 'VIE', city: 'Vienna', country: 'Austria', name: 'Vienna Airport' },
  { code: 'MLA', city: 'Malta', country: 'Malta', name: 'Malta International' },
  { code: 'LCA', city: 'Larnaca', country: 'Cyprus', name: 'Larnaca Airport' },
  { code: 'CPH', city: 'Copenhagen', country: 'Denmark', name: 'Copenhagen Airport' },
  { code: 'OSL', city: 'Oslo', country: 'Norway', name: 'Oslo Gardermoen' },
  { code: 'ARN', city: 'Stockholm', country: 'Sweden', name: 'Stockholm Arlanda' },
]

// ============================================================
// HELPERS
// ============================================================

function getDuration(origin: string, destination: string): string {
  const longHaul = ['TFS', 'LPA', 'ACE', 'HER', 'RHO', 'CFU', 'LCA', 'MLA', 'ATH']
  const shortHaul = ['STN', 'LGW', 'LTN', 'MAN', 'EDI', 'GLA', 'BRS', 'BHX', 'LPL', 'DUB', 'ORK', 'KIR', 'NOC']
  if (longHaul.includes(destination) || longHaul.includes(origin)) return '3h 55m'
  if (shortHaul.includes(destination) && shortHaul.includes(origin)) return '1h 20m'
  return '2h 30m'
}

function addDuration(time: string, duration: string): string {
  const [h, m] = time.split(':').map(Number)
  const match = duration.match(/(\d+)h (\d+)m/)
  if (!match) return time
  const total = h * 60 + m + parseInt(match[1]) * 60 + parseInt(match[2])
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function generateFlights(origin: string, dest: string, date: string): Flight[] {
  const seed = (origin.charCodeAt(0) * 3 + dest.charCodeAt(0) * 7 + new Date(date).getDate() * 2) % 50
  const base = 19 + seed
  const dur = getDuration(origin, dest)
  const fn = (n: number) => `FR${1000 + seed * 7 + n * 137}`
  return ['06:25', '11:50', '17:40'].map((dep, i) => ({
    id: String(i + 1),
    departureTime: dep,
    arrivalTime: addDuration(dep, dur),
    duration: dur,
    flightNumber: fn(i + 1),
    prices: { value: base + i * 4, regular: base + i * 4 + 15, plus: base + i * 4 + 35 },
  }))
}

function fmt(price: number): string {
  return `€${price.toFixed(2)}`
}

function fmtDate(d: string): string {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-IE', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
}

function genRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function getAirport(code: string): Airport | undefined {
  return airports.find(a => a.code === code)
}

// ============================================================
// PASSENGER FIELD — defined at module level to prevent focus loss
// bug caused by defining components inside other components.
// ============================================================

function PassengerField({
  label,
  field,
  type = 'text',
  placeholder,
  form,
  errors,
  onChange,
}: {
  label: string
  field: keyof PassengerInfo
  type?: string
  placeholder?: string
  form: PassengerInfo
  errors: Partial<Record<keyof PassengerInfo, string>>
  onChange: (field: keyof PassengerInfo, value: string) => void
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-600 mb-1.5">{label}</label>
      <input
        type={type}
        value={form[field]}
        onChange={e => onChange(field, e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg px-4 py-3 text-sm text-slate-800 bg-white border transition-all duration-150
          focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400
          placeholder:text-slate-300
          ${errors[field] ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'}`}
      />
      {errors[field] && (
        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
          <span>⚠</span> {errors[field]}
        </p>
      )}
    </div>
  )
}

// ============================================================
// HEADER
// ============================================================

function Header() {
  return (
    <header className="bg-[#073DA3] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-black tracking-tight flex items-center gap-1.5">
            <span className="text-amber-400 text-3xl leading-none">✈</span>
            <span className="text-white">RYANAIR</span>
          </span>
          <span className="hidden sm:block bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-semibold px-2.5 py-0.5 rounded-full">
            Practice Site
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-blue-100">
          {['Flights', 'Hotels', 'Car Hire', 'Holidays'].map(n => (
            <span key={n} className="cursor-pointer hover:text-white transition-colors">{n}</span>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="cursor-pointer hover:text-amber-300 transition-colors font-medium text-blue-100">
            Log In
          </span>
          <button className="bg-amber-400 hover:bg-amber-300 text-[#073DA3] font-bold px-4 py-2 rounded-lg transition-colors text-sm">
            Sign Up
          </button>
        </div>
      </div>
    </header>
  )
}

// ============================================================
// PROGRESS STEPS
// ============================================================

function ProgressSteps({ step }: { step: number }) {
  const steps = ['Search', 'Flights', 'Details', 'Confirm']
  return (
    <div className="bg-white border-b border-slate-100 shadow-sm no-print">
      <div className="max-w-4xl mx-auto px-4 py-5">
        <div className="flex items-center justify-center">
          {steps.map((label, i) => {
            const n = i + 1
            const done = n < step
            const active = n === step
            return (
              <div key={label} className="flex items-center">
                <div className="flex flex-col items-center w-20">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    done    ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-200'
                    : active ? 'bg-[#073DA3] text-white shadow-sm shadow-blue-200'
                    :          'bg-slate-100 text-slate-400'
                  }`}>
                    {done ? '✓' : n}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium ${
                    active ? 'text-[#073DA3]' : done ? 'text-emerald-600' : 'text-slate-400'
                  }`}>
                    {label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-12 sm:w-20 h-0.5 -mt-5 mx-1 rounded-full transition-colors ${
                    done ? 'bg-emerald-400' : 'bg-slate-100'
                  }`} />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// STEP 1 — SEARCH
// ============================================================

function SearchStep({ state, setState }: { state: BookingState; setState: (s: BookingState) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({})

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  const validate = () => {
    const e: Record<string, string> = {}
    if (!state.origin) e.origin = 'Please select a departure airport'
    if (!state.destination) e.destination = 'Please select a destination'
    if (state.origin && state.destination && state.origin === state.destination)
      e.destination = 'Origin and destination must be different'
    if (!state.departureDate) e.departureDate = 'Please select a departure date'
    if (!state.isOneWay && !state.returnDate) e.returnDate = 'Please select a return date'
    if (!state.isOneWay && state.returnDate && state.departureDate &&
        new Date(state.returnDate) <= new Date(state.departureDate))
      e.returnDate = 'Return date must be after departure date'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSearch = () => {
    if (validate()) setState({ ...state, step: 2, selectingReturn: false })
  }

  const popular = [
    { city: 'Barcelona', code: 'BCN', emoji: '🏖️', price: '€19.99' },
    { city: 'Lanzarote', code: 'ACE', emoji: '🌴', price: '€29.99' },
    { city: 'Rome', code: 'CIA', emoji: '🏛️', price: '€24.99' },
    { city: 'Malaga', code: 'AGP', emoji: '☀️', price: '€22.99' },
    { city: 'Amsterdam', code: 'AMS', emoji: '🌷', price: '€18.99' },
    { city: 'Palma', code: 'PMI', emoji: '🌊', price: '€26.99' },
    { city: 'Faro', code: 'FAO', emoji: '⛵', price: '€21.99' },
    { city: 'Prague', code: 'PRG', emoji: '🏰', price: '€23.99' },
  ]

  const inputClass = (field: string) =>
    `w-full rounded-lg px-3.5 py-3 text-sm text-slate-800 bg-white border transition-all duration-150
     focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400
     ${errors[field] ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'}`

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-b from-[#073DA3] to-[#0b4fd4] pt-10 pb-14 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-2 tracking-tight">
              Lowest Fares. Guaranteed.
            </h1>
            <p className="text-blue-200 text-lg">Search hundreds of routes across Europe</p>
          </div>

          {/* Search card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Trip type */}
            <div className="flex border-b border-slate-100">
              <button
                onClick={() => setState({ ...state, isOneWay: false })}
                className={`flex-1 py-3.5 text-sm font-semibold transition-all ${
                  !state.isOneWay
                    ? 'bg-[#073DA3] text-white'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                ⇄ &nbsp;Round Trip
              </button>
              <button
                onClick={() => setState({ ...state, isOneWay: true, returnDate: '' })}
                className={`flex-1 py-3.5 text-sm font-semibold transition-all ${
                  state.isOneWay
                    ? 'bg-[#073DA3] text-white'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                → &nbsp;One Way
              </button>
            </div>

            <div className="p-6">
              {/* From / To */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    From
                  </label>
                  <select
                    value={state.origin}
                    onChange={e => setState({ ...state, origin: e.target.value })}
                    className={inputClass('origin')}
                  >
                    <option value="">Select departure airport…</option>
                    {airports.map(a => (
                      <option key={a.code} value={a.code}>
                        {a.city} ({a.code}) — {a.name}
                      </option>
                    ))}
                  </select>
                  {errors.origin && <p className="text-red-500 text-xs mt-1">⚠ {errors.origin}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    To
                  </label>
                  <select
                    value={state.destination}
                    onChange={e => setState({ ...state, destination: e.target.value })}
                    className={inputClass('destination')}
                  >
                    <option value="">Select destination…</option>
                    {airports.map(a => (
                      <option key={a.code} value={a.code}>
                        {a.city} ({a.code}) — {a.name}
                      </option>
                    ))}
                  </select>
                  {errors.destination && <p className="text-red-500 text-xs mt-1">⚠ {errors.destination}</p>}
                </div>
              </div>

              {/* Dates */}
              <div className={`grid gap-4 mb-5 ${state.isOneWay ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Departure Date
                  </label>
                  <input
                    type="date"
                    min={minDate}
                    value={state.departureDate}
                    onChange={e => setState({ ...state, departureDate: e.target.value })}
                    className={inputClass('departureDate')}
                  />
                  {errors.departureDate && <p className="text-red-500 text-xs mt-1">⚠ {errors.departureDate}</p>}
                </div>
                {!state.isOneWay && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                      Return Date
                    </label>
                    <input
                      type="date"
                      min={state.departureDate || minDate}
                      value={state.returnDate}
                      onChange={e => setState({ ...state, returnDate: e.target.value })}
                      className={inputClass('returnDate')}
                    />
                    {errors.returnDate && <p className="text-red-500 text-xs mt-1">⚠ {errors.returnDate}</p>}
                  </div>
                )}
              </div>

              {/* Passengers */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {(
                  [
                    { label: 'Adults', sublabel: '16+', key: 'adults' as const, min: 1 },
                    { label: 'Children', sublabel: '2–15', key: 'children' as const, min: 0 },
                    { label: 'Infants', sublabel: '0–23m', key: 'infants' as const, min: 0 },
                  ] as const
                ).map(({ label, sublabel, key, min }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                      {label} <span className="font-normal normal-case text-slate-400">({sublabel})</span>
                    </label>
                    <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white hover:border-slate-300 transition-colors">
                      <button
                        onClick={() => setState({ ...state, [key]: Math.max(min, state[key] - 1) })}
                        className="px-3 py-3 bg-slate-50 hover:bg-slate-100 font-bold text-lg text-slate-600 leading-none select-none transition-colors"
                      >
                        −
                      </button>
                      <span className="flex-1 text-center font-bold text-slate-800 text-sm">{state[key]}</span>
                      <button
                        onClick={() => setState({ ...state, [key]: Math.min(9, state[key] + 1) })}
                        className="px-3 py-3 bg-slate-50 hover:bg-slate-100 font-bold text-lg text-slate-600 leading-none select-none transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSearch}
                className="w-full bg-amber-400 hover:bg-amber-300 text-[#073DA3] font-black text-lg py-4 rounded-xl transition-all shadow-md hover:shadow-lg uppercase tracking-wide"
              >
                Search Flights →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Popular destinations */}
      <div className="bg-slate-50 py-14 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Popular Destinations</h2>
            <p className="text-slate-500 text-sm">Click any destination to pre-fill your search</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {popular.map(d => (
              <button
                key={d.code}
                onClick={() => setState({ ...state, destination: d.code })}
                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all text-center group"
              >
                <div className="text-4xl mb-2">{d.emoji}</div>
                <div className="font-bold text-slate-800 group-hover:text-[#073DA3] transition-colors text-sm">
                  {d.city}
                </div>
                <div className="text-xs text-slate-400 mb-2">{d.code}</div>
                <div className="bg-blue-50 text-[#073DA3] text-xs font-semibold px-3 py-1 rounded-full inline-block border border-blue-100">
                  From {d.price}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Promo banner */}
      <div className="bg-[#073DA3] py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-white">
            <div className="text-xl font-bold">🎉 Summer Sale — Up to 20% Off!</div>
            <div className="text-blue-200 text-sm mt-1">Book by 30 June for travel Jun–Sep 2026</div>
          </div>
          <button className="bg-amber-400 hover:bg-amber-300 text-[#073DA3] font-bold px-6 py-3 rounded-xl transition-colors whitespace-nowrap">
            View Offers →
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// STEP 2 — FLIGHT SELECTION
// ============================================================

function FlightCard({
  flight, origin, destination, date, selectedId, selectedFare, onSelect,
}: {
  flight: Flight
  origin: string
  destination: string
  date: string
  selectedId?: string
  selectedFare?: string
  onSelect: (f: Flight, fare: 'value' | 'regular' | 'plus') => void
}) {
  const orig = getAirport(origin)
  const dest = getAirport(destination)

  const fares = [
    { key: 'value' as const, label: 'Value', icon: '🎒', features: ['Small hand bag', 'No seat selection'] },
    { key: 'regular' as const, label: 'Regular', icon: '🧳', features: ['10kg cabin bag', 'Standard seat'] },
    { key: 'plus' as const, label: 'Plus', icon: '⭐', features: ['20kg hold bag', 'Priority boarding'] },
  ]

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Route row */}
      <div className="px-5 py-4">
        <div className="flex items-center gap-4">
          <div className="text-center min-w-[64px]">
            <div className="text-2xl font-black text-slate-800">{flight.departureTime}</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">{origin}</div>
            <div className="text-xs text-slate-400">{orig?.city}</div>
          </div>
          <div className="flex-1 flex flex-col items-center px-2">
            <div className="text-xs text-slate-400 mb-1">{flight.duration}</div>
            <div className="w-full flex items-center gap-1.5">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-slate-400 text-sm">✈</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <div className="text-xs text-blue-600 font-medium mt-1">Direct</div>
          </div>
          <div className="text-center min-w-[64px]">
            <div className="text-2xl font-black text-slate-800">{flight.arrivalTime}</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">{destination}</div>
            <div className="text-xs text-slate-400">{dest?.city}</div>
          </div>
        </div>
        <div className="mt-2 text-xs text-slate-400">
          Flight {flight.flightNumber} &middot; {fmtDate(date)}
        </div>
      </div>

      {/* Fare options */}
      <div className="border-t border-slate-100 grid grid-cols-3 divide-x divide-slate-100">
        {fares.map(({ key, label, icon, features }) => {
          const active = selectedId === flight.id && selectedFare === key
          return (
            <button
              key={key}
              onClick={() => onSelect(flight, key)}
              className={`p-3 sm:p-4 text-center transition-all duration-150 ${
                active
                  ? 'bg-[#073DA3] text-white'
                  : 'hover:bg-blue-50'
              }`}
            >
              <div className={`text-xs font-semibold uppercase tracking-wider mb-1.5 ${
                active ? 'text-blue-200' : 'text-slate-400'
              }`}>
                {icon} {label}
              </div>
              <div className={`text-xl font-black ${active ? 'text-white' : 'text-[#073DA3]'}`}>
                {fmt(flight.prices[key])}
              </div>
              <div className={`text-xs mt-0.5 ${active ? 'text-blue-200' : 'text-slate-400'}`}>
                per person
              </div>
              {features.map(f => (
                <div key={f} className={`text-xs mt-1 ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                  {active ? '✓ ' : ''}{f}
                </div>
              ))}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FlightStep({ state, setState }: { state: BookingState; setState: (s: BookingState) => void }) {
  const isReturn = state.selectingReturn
  const origin = isReturn ? state.destination : state.origin
  const dest = isReturn ? state.origin : state.destination
  const date = isReturn ? state.returnDate : state.departureDate
  const flights = generateFlights(origin, dest, date)
  const current = isReturn ? state.inboundFlight : state.outboundFlight
  const canContinue = !!current

  const handleSelect = (flight: Flight, fare: 'value' | 'regular' | 'plus') => {
    if (isReturn) setState({ ...state, inboundFlight: { flight, fareType: fare } })
    else setState({ ...state, outboundFlight: { flight, fareType: fare } })
  }

  const handleContinue = () => {
    if (!state.isOneWay && !isReturn) setState({ ...state, selectingReturn: true })
    else setState({ ...state, step: 3 })
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Direction */}
      <div className="flex flex-col items-center mb-8">
        <div className="inline-flex items-center gap-3 bg-[#073DA3] text-white px-6 py-3 rounded-full shadow-sm">
          <span className="font-bold">{getAirport(origin)?.city || origin}</span>
          <span className="text-amber-400 text-lg">{isReturn ? '←' : '→'}</span>
          <span className="font-bold">{getAirport(dest)?.city || dest}</span>
        </div>
        <div className="mt-2 text-slate-500 text-sm">{fmtDate(date)}</div>
        {!state.isOneWay && (
          <div className="mt-3 flex gap-4 text-sm">
            <span className={`font-medium ${!isReturn ? 'text-[#073DA3]' : 'text-slate-400'}`}>
              Outbound {state.outboundFlight ? '✓' : ''}
            </span>
            <span className="text-slate-200">|</span>
            <span className={`font-medium ${isReturn ? 'text-[#073DA3]' : 'text-slate-400'}`}>
              Return {state.inboundFlight ? '✓' : ''}
            </span>
          </div>
        )}
      </div>

      <h2 className="text-xl font-bold text-slate-800 mb-4">
        Choose your {isReturn ? 'return' : 'outbound'} flight
      </h2>

      <div className="space-y-4 mb-8">
        {flights.map(f => (
          <FlightCard
            key={f.id}
            flight={f}
            origin={origin}
            destination={dest}
            date={date}
            selectedId={current?.flight.id}
            selectedFare={current?.fareType}
            onSelect={handleSelect}
          />
        ))}
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={() => setState({ ...state, step: 1, selectingReturn: false })}
          className="px-6 py-3 border border-slate-200 text-slate-600 font-medium rounded-xl hover:border-blue-300 hover:text-[#073DA3] transition-all text-sm"
        >
          ← Back
        </button>
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className={`px-8 py-3 font-bold rounded-xl text-sm transition-all ${
            canContinue
              ? 'bg-amber-400 hover:bg-amber-300 text-[#073DA3] shadow-sm hover:shadow-md'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          {!state.isOneWay && !isReturn ? 'Choose Return Flight →' : 'Continue to Details →'}
        </button>
      </div>
    </div>
  )
}

// ============================================================
// STEP 3 — PASSENGER DETAILS
// ============================================================

function DetailsStep({ state, setState }: { state: BookingState; setState: (s: BookingState) => void }) {
  const [form, setForm] = useState<PassengerInfo>(
    state.passenger ?? {
      title: '', firstName: '', lastName: '', dateOfBirth: '',
      email: '', confirmEmail: '', phone: '',
    }
  )
  const [errors, setErrors] = useState<Partial<Record<keyof PassengerInfo, string>>>({})
  const [loading, setLoading] = useState(false)

  // Stable callback — won't cause PassengerField to re-render unnecessarily
  const handleChange = useCallback((field: keyof PassengerInfo, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }, [])

  const validate = () => {
    const e: Partial<Record<keyof PassengerInfo, string>> = {}
    if (!form.title) e.title = 'Please select a title'
    if (!form.firstName.trim()) e.firstName = 'Required'
    if (!form.lastName.trim()) e.lastName = 'Required'
    if (!form.dateOfBirth) e.dateOfBirth = 'Date of birth required'
    if (!form.email.trim()) e.email = 'Email required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address'
    if (form.email !== form.confirmEmail) e.confirmEmail = 'Emails do not match'
    if (!form.phone.trim()) e.phone = 'Phone number required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const outPrice = state.outboundFlight?.flight.prices[state.outboundFlight.fareType] ?? 0
  const inPrice = state.inboundFlight?.flight.prices[state.inboundFlight.fareType] ?? 0
  const pax = state.adults + state.children
  const total = (outPrice + inPrice) * pax

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)
    const ref = genRef()
    let sent = false
    try {
      const res = await fetch('/api/send-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef: ref, passenger: form,
          origin: state.origin, destination: state.destination,
          departureDate: state.departureDate, returnDate: state.returnDate,
          isOneWay: state.isOneWay,
          outboundFlight: state.outboundFlight, inboundFlight: state.inboundFlight,
          adults: state.adults, children: state.children,
          originCity: getAirport(state.origin)?.city,
          destinationCity: getAirport(state.destination)?.city,
        }),
      })
      sent = res.ok && (await res.json()).success
    } catch { sent = false }
    setState({ ...state, passenger: form, bookingRef: ref, emailSent: sent, step: 4 })
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Passenger Details</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form */}
        <div className="md:col-span-2 space-y-5">

          {/* Personal info */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="font-semibold text-slate-700 mb-5 flex items-center gap-2 text-base">
              <span className="w-6 h-6 bg-[#073DA3] text-white rounded-full text-xs flex items-center justify-center font-bold">
                1
              </span>
              Lead Passenger
            </h3>

            <div className="grid grid-cols-3 gap-3 mb-4">
              {/* Title select */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">Title</label>
                <select
                  value={form.title}
                  onChange={e => handleChange('title', e.target.value)}
                  className={`w-full rounded-lg px-3.5 py-3 text-sm text-slate-800 bg-white border transition-all duration-150
                    focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400
                    ${errors.title ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'}`}
                >
                  <option value="">—</option>
                  <option>Mr</option>
                  <option>Ms</option>
                  <option>Mrs</option>
                  <option>Miss</option>
                  <option>Dr</option>
                  <option>Prof</option>
                </select>
                {errors.title && <p className="text-red-500 text-xs mt-1">⚠ {errors.title}</p>}
              </div>

              {/* First / Last name — PassengerField is at module level, no re-creation on render */}
              <PassengerField label="First Name" field="firstName" placeholder="Jane"
                form={form} errors={errors} onChange={handleChange} />
              <PassengerField label="Last Name" field="lastName" placeholder="Smith"
                form={form} errors={errors} onChange={handleChange} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Date of Birth</label>
              <input
                type="date"
                max={new Date(Date.now() - 567648000000).toISOString().split('T')[0]}
                value={form.dateOfBirth}
                onChange={e => handleChange('dateOfBirth', e.target.value)}
                className={`w-full rounded-lg px-3.5 py-3 text-sm text-slate-800 bg-white border transition-all duration-150
                  focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400
                  ${errors.dateOfBirth ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'}`}
              />
              {errors.dateOfBirth && <p className="text-red-500 text-xs mt-1">⚠ {errors.dateOfBirth}</p>}
            </div>
          </div>

          {/* Contact info */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="font-semibold text-slate-700 mb-5 flex items-center gap-2 text-base">
              <span className="w-6 h-6 bg-[#073DA3] text-white rounded-full text-xs flex items-center justify-center font-bold">
                2
              </span>
              Contact Details
            </h3>
            <div className="space-y-4">
              <PassengerField label="Email Address" field="email" type="email"
                placeholder="jane@example.com" form={form} errors={errors} onChange={handleChange} />
              <PassengerField label="Confirm Email Address" field="confirmEmail" type="email"
                placeholder="jane@example.com" form={form} errors={errors} onChange={handleChange} />
              <PassengerField label="Phone Number" field="phone" type="tel"
                placeholder="+353 87 123 4567" form={form} errors={errors} onChange={handleChange} />
            </div>
          </div>

          {/* Notice */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
            <strong>Practice Site:</strong> This is a learning exercise. No real booking will be made
            and no payment is required. ✈️
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-300 text-[#073DA3] font-black py-4 rounded-xl text-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '⏳ Processing…' : '✅ Complete Booking'}
          </button>
        </div>

        {/* Summary sidebar */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sticky top-4">
            <h3 className="font-semibold text-slate-700 mb-4">Your Trip</h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between font-semibold text-slate-800">
                <span>{getAirport(state.origin)?.city}</span>
                <span className="text-blue-400">→</span>
                <span>{getAirport(state.destination)?.city}</span>
              </div>
              <div className="text-xs text-slate-400">{fmtDate(state.departureDate)}</div>

              {!state.isOneWay && (
                <>
                  <div className="flex items-center justify-between font-semibold text-slate-800 pt-2 border-t border-slate-100">
                    <span>{getAirport(state.destination)?.city}</span>
                    <span className="text-slate-300">→</span>
                    <span>{getAirport(state.origin)?.city}</span>
                  </div>
                  <div className="text-xs text-slate-400">{fmtDate(state.returnDate)}</div>
                </>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <div className="text-xs text-slate-400">
                  {state.adults} adult{state.adults > 1 ? 's' : ''}
                  {state.children > 0 ? `, ${state.children} child${state.children > 1 ? 'ren' : ''}` : ''}
                  {state.infants > 0 ? `, ${state.infants} infant${state.infants > 1 ? 's' : ''}` : ''}
                </div>
                {state.outboundFlight && (
                  <div className="flex justify-between text-slate-600">
                    <span className="capitalize">Outbound ({state.outboundFlight.fareType})</span>
                    <span className="font-medium">{fmt(outPrice)}</span>
                  </div>
                )}
                {state.inboundFlight && (
                  <div className="flex justify-between text-slate-600">
                    <span className="capitalize">Return ({state.inboundFlight.fareType})</span>
                    <span className="font-medium">{fmt(inPrice)}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t-2 border-blue-100">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-[#073DA3]">Total</span>
                  <span className="font-black text-[#073DA3] text-2xl">{fmt(total)}</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Incl. all taxes &amp; fees</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// STEP 4 — CONFIRMATION
// ============================================================

function ConfirmationStep({ state, setState }: { state: BookingState; setState: (s: BookingState) => void }) {
  const orig = getAirport(state.origin)
  const dest = getAirport(state.destination)
  const outPrice = state.outboundFlight?.flight.prices[state.outboundFlight.fareType] ?? 0
  const inPrice = state.inboundFlight?.flight.prices[state.inboundFlight.fareType] ?? 0
  const pax = state.adults + state.children
  const total = (outPrice + inPrice) * pax

  const resetBooking = () =>
    setState({
      step: 1, origin: '', destination: '', departureDate: '', returnDate: '',
      isOneWay: false, adults: 1, children: 0, infants: 0, selectingReturn: false,
    })

  const FlightLeg = ({
    label, flight, from, to, fromAirport, toAirport, date,
  }: {
    label: string
    flight: SelectedFlight
    from: string
    to: string
    fromAirport?: Airport
    toAirport?: Airport
    date: string
  }) => (
    <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 mb-3">
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">{label}</div>
      <div className="flex items-center gap-4">
        <div className="text-center min-w-[56px]">
          <div className="text-2xl font-black text-slate-800">{flight.flight.departureTime}</div>
          <div className="text-xs font-semibold text-slate-500">{from}</div>
          <div className="text-xs text-slate-400">{fromAirport?.city}</div>
        </div>
        <div className="flex-1 flex flex-col items-center px-2">
          <div className="text-xs text-slate-400 mb-1">{flight.flight.duration}</div>
          <div className="w-full flex items-center gap-1.5">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-slate-400 text-sm">✈</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>
          <div className="text-xs text-blue-500 font-medium mt-1">Direct</div>
        </div>
        <div className="text-center min-w-[56px]">
          <div className="text-2xl font-black text-slate-800">{flight.flight.arrivalTime}</div>
          <div className="text-xs font-semibold text-slate-500">{to}</div>
          <div className="text-xs text-slate-400">{toAirport?.city}</div>
        </div>
      </div>
      <div className="mt-2 flex gap-2 text-xs text-slate-400 flex-wrap">
        <span>Flight {flight.flight.flightNumber}</span>
        <span>&middot;</span>
        <span>{fmtDate(date)}</span>
        <span>&middot;</span>
        <span className="capitalize">{flight.fareType} fare</span>
      </div>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Success */}
      <div className="bg-emerald-500 text-white rounded-2xl p-8 mb-6 text-center shadow-md shadow-emerald-100">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-3xl font-black mb-1">Booking Confirmed!</h1>
        <p className="text-emerald-100 text-lg mb-5">Your booking reference number is:</p>
        <div className="inline-block bg-white text-emerald-600 font-mono font-black text-3xl tracking-[0.3em] px-8 py-4 rounded-xl shadow-inner">
          {state.bookingRef}
        </div>
        {state.emailSent ? (
          <p className="mt-4 text-emerald-100 text-sm">
            ✉️ Confirmation email sent to <strong>{state.passenger?.email}</strong>
          </p>
        ) : (
          <p className="mt-4 text-emerald-100 text-sm">
            Please note your reference number — you will need it to manage your booking.
          </p>
        )}
      </div>

      {/* Flight details */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-4">
        <h2 className="font-bold text-slate-800 mb-4 text-lg">Flight Details</h2>
        {state.outboundFlight && (
          <FlightLeg
            label={state.isOneWay ? 'One Way Flight' : 'Outbound Flight'}
            flight={state.outboundFlight}
            from={state.origin} to={state.destination}
            fromAirport={orig} toAirport={dest}
            date={state.departureDate}
          />
        )}
        {!state.isOneWay && state.inboundFlight && (
          <FlightLeg
            label="Return Flight"
            flight={state.inboundFlight}
            from={state.destination} to={state.origin}
            fromAirport={dest} toAirport={orig}
            date={state.returnDate}
          />
        )}
      </div>

      {/* Passenger */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-4">
        <h2 className="font-bold text-slate-800 mb-4 text-lg">Passenger</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          {[
            ['Name', `${state.passenger?.title} ${state.passenger?.firstName} ${state.passenger?.lastName}`],
            ['Date of Birth', fmtDate(state.passenger?.dateOfBirth ?? '')],
            ['Email', state.passenger?.email],
            ['Phone', state.passenger?.phone],
            ['Passengers', `${state.adults} adult${state.adults > 1 ? 's' : ''}${state.children > 0 ? `, ${state.children} child${state.children > 1 ? 'ren' : ''}` : ''}${state.infants > 0 ? `, ${state.infants} infant${state.infants > 1 ? 's' : ''}` : ''}`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-slate-400 mb-0.5">{label}</dt>
              <dd className="font-medium text-slate-800 break-all">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Total */}
      <div className="bg-[#073DA3] text-white rounded-2xl p-5 mb-6">
        <div className="flex justify-between items-center">
          <span className="font-semibold text-blue-100">Total Paid</span>
          <span className="text-3xl font-black">{fmt(total)}</span>
        </div>
        <div className="text-blue-300 text-xs mt-1">Includes all taxes, fees &amp; charges</div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <button
          onClick={() => window.print()}
          className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 font-medium rounded-xl hover:border-blue-200 hover:text-[#073DA3] transition-all text-sm"
        >
          🖨️ Print Confirmation
        </button>
        <button
          onClick={resetBooking}
          className="flex-1 px-6 py-3 bg-amber-400 hover:bg-amber-300 text-[#073DA3] font-bold rounded-xl transition-all text-sm"
        >
          ✈ Book Another Flight
        </button>
      </div>
    </div>
  )
}

// ============================================================
// MAIN PAGE
// ============================================================

const initial: BookingState = {
  step: 1, origin: '', destination: '', departureDate: '', returnDate: '',
  isOneWay: false, adults: 1, children: 0, infants: 0, selectingReturn: false,
}

export default function Page() {
  const [state, setState] = useState<BookingState>(initial)
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      {state.step > 1 && <ProgressSteps step={state.step} />}
      <main className="flex-1">
        {state.step === 1 && <SearchStep state={state} setState={setState} />}
        {state.step === 2 && <FlightStep state={state} setState={setState} />}
        {state.step === 3 && <DetailsStep state={state} setState={setState} />}
        {state.step === 4 && <ConfirmationStep state={state} setState={setState} />}
      </main>
      <footer className="bg-[#073DA3] text-white py-8 mt-8 no-print">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xl font-black">
            <span className="text-amber-400">✈</span>
            <span>RYANAIR</span>
            <span className="text-blue-300 font-normal text-sm ml-1">Practice Site</span>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-blue-200 text-sm">For Educational Purposes Only</p>
            <p className="text-blue-400 text-xs mt-0.5">No real flights are booked. No charges are made.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
