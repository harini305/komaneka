export const RESORTS = [
  { id: "kmf", name: "Monkey Forest", full: "Komaneka at Monkey Forest", line: "This is a very special oasis.", text: "Steps from Jalan Monkey Forest in the middle of Ubud, with suites that open onto the river and a garden pool.", rooms: ["Monkey Forest Suite", "Monkey Forest River Suite"], img: "/img/r-kmf.webp", tel: "+62 361 4792518", emblem: "/img/e-kmf.webp", emblemAlt: "Carved bronze disc" },
  { id: "kty", name: "Tanggayuda", full: "Komaneka at Tanggayuda", line: "A hidden sanctuary.", text: "At a slightly higher elevation than Ubud, the air is fresh and invigorating, with tiered pools above the valley.", rooms: ["Bale Daja", "Garden Villa"], img: "/img/r-kty.webp", tel: "+62 361 978123", emblem: "/img/e-kty.webp", emblemAlt: "Carved wooden tree" },
  { id: "kbm", name: "Bisma", full: "Komaneka at Bisma", line: "The soul of Bali in the heart of Ubud.", text: "Set on a slope overlooking the Campuhan river valley, with views of a tropical forest and the resort's own rice fields.", rooms: ["Bisma Residence", "Two Bedroom Pool Villa"], img: "/img/r-kbm.webp", tel: "+62 361 971933", emblem: "/img/e-kbm.webp", emblemAlt: "Carved Balinese door" },
  { id: "krs", name: "Rasa Sayang", full: "Komaneka at Rasa Sayang", line: "Rooftop gardens in Ubud.", text: "Villas crowned with their own rooftop gardens on Jl. Monkey Forest, a short walk from the palace and the market.", rooms: ["Rooftop Garden Villa", "Two Bedroom Rooftop Garden Villa"], img: "/img/r-krs.webp", tel: "+62 361 975491", emblem: "/img/e-krs.webp", emblemAlt: "Carved Garuda figure" },
  { id: "kmk", name: "Keramas Beach", full: "Komaneka at Keramas Beach", line: "Where the sun meets the sea.", text: "Volcanic sands and a crystal clear ocean on the Keramas coast, with pool villas on the hilltop and by the water.", rooms: ["Hilltop Two Bedroom Pool Villa", "Ocean Pool Villa"], img: "/img/r-kmk.webp", tel: "+62 361 4794462", emblem: "/img/e-kmk.webp", emblemAlt: "Carved Balinese mask" },
];

export const HERO = [
  { img: "/img/hero-kty.webp", name: "Tanggayuda", o: [20, 85] },
  { img: "/img/hero-kbm.webp", name: "Bisma", o: [50, 55] },
  { img: "/img/hero-kmf.webp", name: "Monkey Forest", o: [82, 70] },
  { img: "/img/hero-krs.webp", name: "Rasa Sayang", o: [50, 10] },
  { img: "/img/hero-kmk.webp", name: "Keramas Beach", o: [35, 100] },
];

export const KITCHENS = [
  { name: "Garden Terrace Kitchen", where: "Tanggayuda", img: "/img/d-garden.webp", text: "An intimate open pavilion shaded by trees and surrounded by tropical gardens, serving savory Indonesian and Western cuisine for breakfast, lunch and dinner.", fact: "Up to 24 guests" },
  { name: "Madu Manis Kitchen", where: "Bisma", img: "/img/d-madu.webp", text: "A spacious terrace with smart modern architecture over the main pool and lush vegetation, serving Balinese and Mediterranean cuisine with elegance in simplicity.", fact: "Up to 76 guests" },
  { name: "Timur Kitchen", where: "Keramas Beach", img: "/img/d-timur.webp", text: "A stand-alone restaurant facing volcanic sands and a crystal clear ocean, serving Balinese and modern international cuisine with Indonesian ingredients and local spices.", fact: "70 seats by the sea" },
];
export const SPAS = [
  { name: "Akar Wangi Spa", where: "Ubud", img: "/img/s-akar.webp", text: "Named for the sweet-smelling roots of the akar wangi plant, an ingredient used in temple offerings and traditional Balinese beauty treatments.", fact: "At the Ubud resorts" },
  { name: "Segara Wangi Spa", where: "Keramas Beach", img: "/img/s-segara.webp", text: "A luxury escape for those seeking the utmost relaxation in the midst of natural wonders, where the sun meets the sea.", fact: "At Keramas Beach" },
];

export const CELEBRATIONS = [
  { name: "Weddings by the sea", img: "/img/c-wed.webp", back: "Sacred wedding rituals or a lavish celebration on the Keramas coast, with venues chosen to suit your day.", topic: "Wedding" },
  { name: "Private weddings in Ubud", img: "/img/c-wed2.webp", back: "Four venues for small private weddings, with wedding experts handling logistics, flowers, music, the feast and the ceremony.", topic: "Wedding" },
  { name: "Meetings", img: "/img/c-meet.webp", back: "Spacious venues and an artistic modern function room with fully adaptable equipment, for business meetings or a special soirée.", topic: "Meeting" },
  { name: "Floating lunch", img: "/img/c-float.webp", back: "Lunch served on a tray that floats across your own pool, one of the resorts' special offers.", topic: "Floating lunch" },
  { name: "Coastal dinner", img: "/img/c-coast.webp", back: "Dinner by the ocean at Keramas Beach, from the resorts' special offers. Ask us for this season's menu and price.", topic: "Coastal dinner" },
];

export const REVIEWS = [
  { q: "Extremely nice staff and great location in the middle of Ubud. This place is an A plus hotel.", n: "Yoshihiko", r: "Monkey Forest" },
  { q: "Very good location in Ubud. The staff were very nice and welcoming. The site and room were clean and chic.", n: "Richie", r: "Monkey Forest" },
  { q: "If your preference is more towards quiet elegance, expansive valley views and impeccable service, this hotel is an easy recommendation.", n: "EYeo", r: "Tanggayuda" },
  { q: "Stayed at Komaneka Tanggayuda again after 10 years and everything was just perfect.", n: "Binayak", r: "Tanggayuda" },
  { q: "Perfect location, good room condition, kind staffs, tasty breakfast, lovely views from everywhere in the hotel.", n: "Sukyung", r: "Bisma" },
  { q: "The hotel is amazing, the room amazing, the staff excellent.", n: "David", r: "Bisma" },
  { q: "Room was very spacious and beautifully designed. Staff were super polite and accommodating. Very serene atmosphere.", n: "Selvi", r: "Rasa Sayang" },
  { q: "The location of the accommodation was great and the staff were really friendly!", n: "Lee", r: "Rasa Sayang" },
  { q: "Amazing staff. Good food. Nice beach.", n: "Abdullah", r: "Keramas Beach" },
  { q: "Staff were very friendly and helpful. Food was great and the room was amazing. Will be back soon.", n: "Munhin", r: "Keramas Beach" },
];
