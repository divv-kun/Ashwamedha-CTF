// Chandransh : Five Sacred Diyas scroll timeline — stage progress aur lamp ignition thresholds.
export const LAMPS = 5

export const stageAt = (p) => p * (LAMPS + 1) - 0.6
export const progressAt = (i) => (i + 0.6) / (LAMPS + 1)
export const IGNITE_LEAD = 0.3
export const FINALE = 4.3
