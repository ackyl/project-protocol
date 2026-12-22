// Every tunable number in the rules lives here.
export const chart = { w: 69, h: 45 } // leagues across and up the chart
export const airLine = 30 // per cent from the top. Anything higher is thin air.
export const week = 7 // days shown on the forecast, today included

export const flight = {
  wings: 15, // leagues of effort anyone can manage in a day
  rig: 10, // added by a wind rig, on every hop
  cell: 8, // added by a vortex cell, on one hop
  climb: 1.6, // rising is hard work
  drop: 0.45, // falling is not
  windReach: 5, // how close to a current counts as riding it
  windHelp: 0.4,
  hardLanding: 20, // leagues fallen in one hop
  rigWear: 2, // long hops before the valves need tools
}

export const camp = {
  days: 2, // days covered by one ration, one water or one oxygen
  medicine: 2, // strain one first aid kit takes away
}

export const strain = { storm: 2, stormAboard: 1, hawks: 1, thin: 2, hungry: 1, hard: 1, thrown: 1 }

export const fresh = 1 // most strain anyone can come home with and still call it a good trip

export const sight = { eye: 9, glass: 18, hearing: 15 }

// Leagues of forecast error per day of lead, before anyone has reported a habit.
export const drift = { whale: 0.7, horn: 0.3, ray: 1.5, calf: 0.8, storm: 1.4, shelf: 1.1, hawks: 0.5 }
export const driftLimit = 7
export const habitKnown = 0.35
export const windLead = 2 // days a wind forecast holds before it becomes a guess
