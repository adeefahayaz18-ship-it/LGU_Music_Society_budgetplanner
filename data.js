// Shared catalogue for the LGU Music Society planner.
// Load this file before the Home page summary and planner.js.
// Each record has a unique id, category, per-person fee, remaining capacity,
// date, time slot and description.
const societyActivities = [
  {
    id: "W101",
    name: "Vocal Foundations Workshop",
    category: "Workshop",
    price: 650,
    capacity: 30,
    date: "2026-12-14",
    slot: "Morning",
    description: "Practise breathing, pitch control and confident stage presence."
  },
  {
    id: "W102",
    name: "Recording and Mixing Basics",
    category: "Workshop",
    price: 900,
    capacity: 25,
    date: "2026-12-15",
    slot: "Morning",
    description: "Record a short track and learn the basics of balancing its sound."
  },
  {
    id: "W103",
    name: "Songwriting Circle",
    category: "Workshop",
    price: 500,
    capacity: 0,
    date: "2026-12-15",
    slot: "Afternoon",
    description: "Share ideas and develop original Urdu or English song lyrics."
  },
  {
    id: "W104",
    name: "Guitar Technique Workshop",
    category: "Workshop",
    price: 850,
    capacity: 5,
    date: "2026-12-16",
    slot: "Afternoon",
    description: "Work on chord transitions, rhythm and basic fingerstyle technique."
  },
  {
    id: "J201",
    name: "Thursday Open Jam Session",
    category: "Jam Session",
    price: 300,
    capacity: 40,
    date: "2026-12-17",
    slot: "Morning",
    description: "Bring an instrument or voice and make music with other members."
  },
  {
    id: "J202",
    name: "Acoustic Ensemble Rehearsal",
    category: "Jam Session",
    price: 600,
    capacity: 15,
    date: "2026-12-18",
    slot: "Afternoon",
    description: "Rehearse acoustic arrangements with singers and instrumentalists."
  },
  {
    id: "J203",
    name: "Rhythm and Percussion Lab",
    category: "Jam Session",
    price: 550,
    capacity: 6,
    date: "2026-12-19",
    slot: "Morning",
    description: "Explore timing, grooves and percussion in a guided group session."
  },
  {
    id: "P301",
    name: "Studio Recording Clinic",
    category: "Performance",
    price: 400,
    capacity: 60,
    date: "2026-12-14",
    slot: "Morning",
    description: "See how the society prepares and records a live studio performance."
  },
  {
    id: "P302",
    name: "Annual Music Night (Performer)",
    category: "Performance",
    price: 1200,
    capacity: 3,
    date: "2026-12-18",
    slot: "Morning",
    description: "Perform a solo or group piece at the society's end-of-year concert."
  },
  {
    id: "P303",
    name: "Live Sound and Stagecraft Clinic",
    category: "Performance",
    price: 700,
    capacity: 45,
    date: "2026-12-19",
    slot: "Afternoon",
    description: "Learn microphone setup, sound checks and practical stage cues."
  }
];
