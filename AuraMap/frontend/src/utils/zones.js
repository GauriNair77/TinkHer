// Sahrdaya College of Engineering and Technology
// Kodakara, Thrissur, Kerala — [lng, lat]
export const CAMPUS_CENTER = [76.3797, 10.2218]
export const CAMPUS_ZOOM   = 16

export const ZONE_CENTERS = {
  "Library":       [76.3790, 10.2222],
  "Cafeteria":     [76.3803, 10.2225],
  "Sports Ground": [76.3785, 10.2208],
  "Hostel":        [76.3810, 10.2230],
  "Main Building": [76.3797, 10.2218],
}

// Build lat/lng polygon array for Leaflet [[lat,lng],...]
function squarePoly(lng, lat, size = 0.0006) {
  return [
    [lat - size, lng - size],
    [lat - size, lng + size],
    [lat + size, lng + size],
    [lat + size, lng - size],
  ]
}

export const ZONE_POLYGONS = [
  {
    id: "Library",
    label: "Library",
    icon: "📚",
    center: [10.2222, 76.3790],
    polygon: squarePoly(76.3790, 10.2222, 0.0005),
    description: "Where dreams come to die and GPA goes to study",
  },
  {
    id: "Cafeteria",
    label: "Cafeteria",
    icon: "🍜",
    center: [10.2225, 76.3803],
    polygon: squarePoly(76.3803, 10.2225, 0.0005),
    description: "Edible? Debatable. Chaotic? Always.",
  },
  {
    id: "Sports Ground",
    label: "Sports Ground",
    icon: "⚽",
    center: [10.2208, 76.3785],
    polygon: squarePoly(76.3785, 10.2208, 0.0008),
    description: "Where engineers pretend to be athletes",
  },
  {
    id: "Hostel",
    label: "Hostel",
    icon: "🛏️",
    center: [10.2230, 76.3810],
    polygon: squarePoly(76.3810, 10.2230, 0.0007),
    description: "2am Maggi and existential dread",
  },
  {
    id: "Main Building",
    label: "Main Building",
    icon: "🏛️",
    center: [10.2218, 76.3797],
    polygon: squarePoly(76.3797, 10.2218, 0.0007),
    description: "Bureaucracy lives here rent-free",
  },
]

export function mergeZoneData(apiZones = []) {
  return ZONE_POLYGONS.map(poly => {
    const live = apiZones.find(z => z.id === poly.id) || {}
    return { ...poly, ...live }
  })
}
