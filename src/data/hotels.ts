// Properties filmed with Isaac Maiselman, grouped by Marriott brand. Order is display order.
export const marriottBrands = [
  { brand: 'JW Marriott', hotels: [
    'JW Marriott Costa Elena Resort & Spa, All-Inclusive, Costa Rica',
    'JW Marriott Cancun Resort & Spa',
    'JW Marriott Los Cabos Beach Resort & Spa',
    'JW Marriott Parq Vancouver',
  ] },
  { brand: 'Autograph Collection', hotels: [
    'The Atterbury, Pittsburgh',
    'Mauna Kea Beach Hotel, Hawaii',
    'Waves Resort & Spa, Barbados',
    'The House, Barbados',
  ] },
  { brand: 'Marriott Hotels & Resorts', hotels: [
    'Marriott Cancun, An All-Inclusive Resort',
    'Curaçao Marriott Beach Resort',
    'Marriott Marquis Houston',
    'Boston Marriott Copley Place',
    'Philadelphia Marriott Downtown',
    'Atlanta Airport Marriott Gateway',
  ] },
  { brand: 'Westin', hotels: [
    'The Westin Bayshore, Vancouver',
    'The Westin Seattle',
    'The Westin Los Angeles Airport',
    'The Westin Flushing LaGuardia Airport',
  ] },
  { brand: 'Renaissance', hotels: [
    'Renaissance Wind Creek Aruba Resort',
    'Renaissance St. Augustine Historic Downtown Hotel',
    'Renaissance Daytona Beach Oceanfront Hotel',
    'Renaissance ClubSport Aliso Viejo Laguna Beach Hotel',
    'Renaissance Arlington Capital View Hotel',
    'Renaissance Schaumburg Convention Center Hotel',
  ] },
  { brand: 'Postcard Cabins', hotels: [
    'Blake Brook', 'Brazos Valley', 'Brown County', 'Catskills', 'Hill Country',
    'Lake Hartwell', 'North Shenandoah', 'Shenandoah', 'St. Francois', 'The Thumb',
  ] },
]

export const marriottCount = marriottBrands.reduce((total, { hotels }) => total + hotels.length, 0)
