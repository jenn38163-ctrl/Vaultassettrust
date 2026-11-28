export const AVAILABLE_DEVICES = ['Galaxy A16 5G', 'Chromebook', 'Galaxy A16', 'Moto G (2025) XT2513V', 'MOTO G DEVICE 10'] as const;

export type DeviceType = typeof AVAILABLE_DEVICES[number];
