// src/mockData.js
//
// Fake data used during early development (Days 1-3) before the program is
// deployed. Shape matches what your partner's account structs will return.
//
// Components check `USE_MOCK_DATA` from constants.js to decide whether to
// fetch from the chain or use this. Once the program is live, set
// USE_MOCK_DATA = false and these stop being used.

export const MOCK_MACHINES = [
  {
    id: 1,
    name: 'Bambu Lab X1C - 3D Printer',
    totalHours: 142,
    currentUser: null, // null = available, otherwise a base58 pubkey string
  },
  {
    id: 2,
    name: 'Glowforge Pro - Laser Cutter',
    totalHours: 87,
    currentUser: '7xKXtg2CW87d5BXrwGRczqQpYAj7Y8AbU8Yo5jB2BG2nP',
  },
  {
    id: 3,
    name: 'Tormach PCNC 440 - CNC Mill',
    totalHours: 23,
    currentUser: null,
  },
];

export const MOCK_SESSIONS = [
  {
    user: 'YourWalletAddressHere',
    machineId: 1,
    machineName: 'Bambu Lab X1C - 3D Printer',
    startTime: Date.now() / 1000 - 7200, // 2 hours ago
    endTime: Date.now() / 1000 - 3600, // 1 hour ago
  },
  {
    user: 'YourWalletAddressHere',
    machineId: 3,
    machineName: 'Tormach PCNC 440 - CNC Mill',
    startTime: Date.now() / 1000 - 86400, // yesterday
    endTime: Date.now() / 1000 - 82800,
  },
];
