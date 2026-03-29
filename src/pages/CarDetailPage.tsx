import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Globe, Zap, Settings, History, Calendar, ChevronLeft, ChevronRight, Camera, MessageSquare, Heart, CheckCircle2, Info, Star, Tag, Car, X, Send, Phone, User, MapPin } from "lucide-react";
import { api } from "../lib/api";

interface Car {
  id: string;
  name: string;
  brand: string;
  year: number;
  description: string;
  image: string;
  gallery?: string[];
  specs: {
    engine: string;
    origin: string;
    transmission: string;
    topSpeed: string;
  };
  highlights?: string[];
  history: string;
  paperwork?: string;
  price?: string;
  bids?: number;
  timeLeft?: string;
  location?: string;
  reserveMet?: boolean;
  endingTime?: string;
  commentsCount?: number;
  savedCount?: number;
}

const BRAND_COLLECTION_FOLDERS: Record<string, string> = {
  "cadillac": "Cadillac-collections",
  "chevrolet": "Chevrolet-collections",
  "dodge": "Dodge-collections",
  "dodge kingsway": "Dodge-collections",
  "ford": "Ford-collections",
  "ambassador": "Ambassador-collections",
  "contessa": "Hindustan-Contessa-collections",
  "honda": "Honda-collections",
  "jaguar": "Jaguar-collections",
  "lancia": "Lancia-collections",
  "mercedes benz": "Mercedes-collections",
  "mercedes-benz": "Mercedes-collections",
  "porsche": "Porsche-collections",
  "rolls royce": "RR-collections",
  "rolls-royce": "RR-collections",
  "premier padmini": "Padmini-collections",
  "volkswagen": "Volkswagen-collections"
};

function toFileSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getCollectionFolder(brand: string, imagePath: string) {
  const folderFromImage = imagePath.match(/\/assets\/Brands\/([^/]+-collections)\//i)?.[1];
  if (folderFromImage) return folderFromImage;

  const brandKey = (brand || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return BRAND_COLLECTION_FOLDERS[brandKey] || "Dodge-collections";
}

const MOCK_CARS: Record<string, any> = {
  "mock-1": {
    name: "Manta Ray Beach Buggy",
    brand: "Volkswagen",
    year: 1970,
    image: "/assets/Brands/b-Volkswagen.png",
    description: "A classic beach buggy with a unique design. This Manta Ray features a professionally built 1300cc engine and a reinforced chassis, making it as reliable as it is fun. Perfect for coastal cruising and vintage enthusiasts who want a car that stands out.",
    price: "₹5,25,000",
    bids: 16,
    timeLeft: "5h 10m 51s",
    location: "Market Drayton, UK",
    engine: "1300cc Air-cooled Flat-4",
    transmission: "4-Speed Manual",
    mileage: "4,378 miles",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "85 mph",
    bodyStyle: "Roadster",
    history: "This Manta Ray has been meticulously maintained by a single family for over 30 years. It recently underwent a light mechanical restoration to ensure it's ready for the road. The car has spent most of its life in a dry garage, preserving its fiberglass body and chassis. With its distinctive fiberglass body, the Manta Ray is instantly recognizable among beach buggy enthusiasts worldwide. The owner has documentation proving the restoration was done by certified specialists.",
    highlights: [
      "Professionally built 1300cc air-cooled engine",
      "Reinforced off-road chassis",
      "Period-correct bucket seats",
      "Custom chrome exhaust system",
      "Full weather equipment included",
      "Recently serviced and road-tested",
      "Original registration documents"
    ],
    paperwork: "The car comes with a comprehensive history file, including original build photos, maintenance invoices from the last three decades, and a valid technical inspection certificate. Complete set of workshop manuals and service records."
  },
  "mock-2": {
    name: "Delta GT ie 1600",
    brand: "Lancia",
    year: 1989,
    image: "/assets/Brands/b-Lancia.webp",
    description: "An iconic Italian hatchback with a sporty soul. The Delta GT ie offers a perfect blend of 80s style and driving dynamics. This particular example is remarkably original, showing minimal wear for its age and mileage. The paint still shines brilliantly and the interior is in exceptional condition.",
    price: "₹2,34,000",
    bids: 4,
    timeLeft: "1d 3h 00m",
    location: "Turin, Italy",
    engine: "1585cc Twin-Cam i.e.",
    transmission: "5-Speed Manual",
    mileage: "213,124 km",
    condition: "Restored",
    origin: "Italy",
    topSpeed: "125 mph",
    bodyStyle: "Hatchback",
    history: "Imported from Italy in 2022, this Delta has seen significant investment in its bodywork and interior. It remains a very usable and charming example of Lancia's engineering, having been serviced regularly by Italian car specialists. The car features all original panels and trim, making it extremely desirable to collectors. It has been dry-stored and well-maintained throughout its ownership history.",
    highlights: [
      "Fuel-injected 1.6L twin-cam engine",
      "Original Alcantara interior in great condition",
      "Factory-fitted alloy wheels",
      "Recent major service including timing belt",
      "Italian heritage and styling",
      "Complete history from Lancia specialists",
      "Factory specifications verified"
    ],
    paperwork: "Complete with Italian registration documents, a folder of recent service receipts, and the original Lancia owner's manual. Includes import documentation and EU registration papers."
  },
  "mock-3": {
    name: "Mustang V8 Coupe",
    brand: "Ford",
    year: 1965,
    image: "/assets/Brands/b-ford.avif",
    description: "The quintessential American muscle car. Finished in classic Wimbledon White with a red interior, this 'A-code' Mustang features the desirable 289 V8 and offers a truly authentic 60s driving experience. This is one of the most iconic first-generation Mustangs ever produced.",
    price: "₹37,80,000",
    bids: 0,
    timeLeft: "7d 12h",
    location: "London, UK",
    engine: "4.7L 289ci V8",
    transmission: "3-Speed Automatic",
    mileage: "47,020 miles",
    condition: "Pristine",
    origin: "USA",
    topSpeed: "120 mph",
    bodyStyle: "Coupe",
    history: "A highly original 'A-code' Mustang that has spent most of its life in a climate-controlled garage. It was imported to the UK in 2015 and has been used sparingly for shows and weekend drives since then. The car retains all original equipment and has never been modified, making it a perfect example of 1960s American automotive excellence. Documented provenance from new.",
    highlights: [
      "Desirable 'A-code' 289 cubic inch V8",
      "Factory Red Pony interior",
      "Original Wimbledon White paintwork",
      "Power steering and power brakes",
      "Period-correct AM radio",
      "Matching numbers throughout",
      "Original documentation from Ford"
    ],
    paperwork: "Includes the original US title, UK V5C, a Marti Report confirming its factory specifications, and a collection of show trophies. Complete service history and original factory paperwork."
  },
  "mock-4": {
    name: "Cadillac Eldorado Brougham",
    brand: "Cadillac",
    year: 1934,
    image: "/assets/Brands/b-Cadillac.jpg",
    description: "A rare pre-war luxury icon with dramatic styling and handcrafted details. This Eldorado Brougham blends classic American presence with a grand touring character and remains an eye-catching collector piece.",
    price: "₹44,82,000",
    bids: 0,
    timeLeft: "14d 2h",
    location: "Munich, Germany",
    engine: "972cc Overhead Cam",
    transmission: "4-Speed Manual",
    mileage: "9,999 km",
    condition: "Original",
    origin: "USA",
    topSpeed: "95 mph",
    bodyStyle: "Roadster",
    history: "This Cadillac Eldorado Brougham has spent the last two decades in a private European collection and was preserved with a light mechanical recommissioning program. The vehicle retains period-correct styling elements, authentic trim finishes, and a collector-focused presentation. It has appeared at vintage events and remains one of the most distinctive examples in this segment.",
    highlights: [
      "Rare pre-war Cadillac luxury profile",
      "Original-style body and trim detailing",
      "Collector-preserved interior condition",
      "Manual gearbox for period-correct driving feel",
      "Low documented mileage",
      "Show-event participation history"
    ],
    paperwork: "Includes title history, collection documentation, restoration and service invoices, and an independent classic valuation report."
  },
  "mock-5": {
    name: "911 Carrera RS",
    brand: "Porsche",
    year: 1973,
    image: "/assets/Brands/b-porche.avif",
    description: "The ultimate classic 911. This Carrera RS 2.7 is one of the most sought-after collector cars in the world. Built to meet racing homologation requirements, it's a pure, lightweight driving machine. This is considered one of the greatest Porsches ever produced.",
    price: "₹2,20,50,000",
    bids: 12,
    timeLeft: "2d 5h",
    location: "Stuttgart, Germany",
    engine: "2.7L Flat-6 Air-cooled",
    transmission: "5-Speed Manual",
    mileage: "52,000 km",
    condition: "Pristine",
    origin: "Germany",
    topSpeed: "150 mph",
    bodyStyle: "Coupe",
    history: "This RS has a documented history from new, including participation in several prestigious European rallies in the late 70s. It underwent a total nut-and-bolt restoration by Porsche Classic in 2018. The restoration was approved by Porsche AG and represents museum-quality work. Every component has been inspected and restored to factory specifications.",
    highlights: [
      "Authentic Carrera RS 2.7 Lightweight",
      "Iconic 'ducktail' rear spoiler",
      "Matching numbers engine and gearbox",
      "Restored to concours standards",
      "Fuchs forged alloy wheels",
      "Porsche Classic restoration documented",
      "Competition history verified"
    ],
    paperwork: "Accompanied by a Porsche Certificate of Authenticity, a detailed restoration book with hundreds of photos, and a full FIA historic passport. Original factory build sheets and competition records included."
  },
  "mock-6": {
    name: "E-Type Series 1",
    brand: "Jaguar",
    year: 1961,
    image: "/assets/Brands/b-jaguar.jpg",
    description: "Enzo Ferrari called it 'the most beautiful car ever made.' This early Series 1 3.8-litre Roadster is a stunning example of British automotive art, offering a level of elegance that is simply unmatched. This is one of the rarest and most coveted British sports cars ever built.",
    price: "₹89,25,000",
    bids: 8,
    timeLeft: "12h 45m",
    location: "London, UK",
    engine: "3.8L Straight-6",
    transmission: "4-Speed Manual",
    mileage: "38,500 miles",
    condition: "Excellent",
    origin: "UK",
    topSpeed: "150 mph",
    bodyStyle: "Convertible",
    history: "Delivered new to New York in 1961, this E-Type returned to the UK in the 90s. It has been maintained by renowned Jaguar specialists and has won several club-level awards for its condition and originality. The car features the rare early-series characteristics including the flat floor, straight oil sump, and original interior trim. It represents one of the finest examples of early E-Type engineering.",
    highlights: [
      "Early 'flat floor' Series 1 Roadster",
      "3.8-litre triple-carburetted engine",
      "Opalescent Silver Blue over Dark Blue leather",
      "Chrome wire wheels with knock-off hubs",
      "Original tool kit and jack",
      "Matching numbers throughout",
      "Award-winning restoration"
    ],
    paperwork: "Includes a Jaguar Heritage Trust Certificate, a comprehensive file of service records spanning 40 years, and original sales literature. Complete restoration documentation and original factory records."
  },
  "rr-1": {
    name: "Silver Cloud II",
    brand: "Rolls Royce",
    year: 1960,
    image: "/assets/Brands/b-rr.jpg",
    description: "A masterpiece of British engineering and luxury. The Silver Cloud II introduced the legendary V8 engine to the Rolls-Royce lineup, providing a level of silent power that set a new global standard. This is the ultimate expression of post-war British automotive refinement.",
    price: "₹89,25,000",
    bids: 2,
    timeLeft: "3d 8h",
    location: "London, UK",
    engine: "6.2L V8",
    transmission: "4-Speed Automatic",
    mileage: "62,000 miles",
    condition: "Excellent",
    origin: "UK",
    topSpeed: "115 mph",
    bodyStyle: "Sedan",
    history: "Originally owned by a prominent British industrialist, this Silver Cloud II has been part of a significant private collection for the last 15 years. It has been maintained regardless of cost and remains in superb mechanical order. The car has been serviced every 1000 miles as per original Rolls-Royce recommendations and all work has been performed by official dealers.",
    highlights: [
      "Smooth 6.2-litre V8 engine",
      "Exquisite Connolly leather interior",
      "Polished walnut picnic tables",
      "Power-assisted steering",
      "Original radio with modern internals",
      "Complete climate control system",
      "Certified by Rolls-Royce Heritage Trust"
    ],
    paperwork: "The car comes with its original build sheets from the Crewe factory, a complete service history, and a recent appraisal report. Includes ownership documentation from new and factory-stamped service records."
  },
  "ford-1970": {
    name: "Mustang SportsRoof",
    brand: "Ford",
    year: 1970,
    image: "/assets/Brands/Ford-collections/1970-Mustang.jpg",
    description: "A late first-generation Mustang with the cleaner 1970 front-end styling and classic long-hood proportions. This SportsRoof captures the transition period where Ford refined the aggressive 1969 look while retaining serious V8 performance character.",
    price: "₹52,00,000",
    bids: 6,
    timeLeft: "2d 9h",
    location: "Dearborn, Michigan, USA",
    engine: "5.8L 351 Cleveland V8",
    transmission: "4-Speed Manual",
    mileage: "61,400 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "124 mph",
    history: "Based on period specs for 1970 Mustangs, this example represents the year Ford moved to single headlamps and continued the performance-focused SportsRoof formula. The car was restored in the early 2010s with a focus on period-correct trim, driveline setup, and factory-style detailing. It has since been maintained by classic Ford specialists and used primarily for weekend drives and concours displays.",
    highlights: [
      "1970 single-headlamp front fascia",
      "351 Cleveland V8 configuration",
      "SportsRoof body with classic fastback profile",
      "Factory-style interior and trim restoration",
      "Documented service and restoration invoices",
      "Period-correct wheel and badging setup"
    ],
    paperwork: "Includes title history, restoration invoice file, engine work documentation, and independent inspection report completed in 2025."
  },
  "ford-1973": {
    name: "Mustang Mach 1",
    brand: "Ford",
    year: 1973,
    image: "/assets/Brands/Ford-collections/1973-Mustang.jpg",
    description: "A final-year first-generation Mach 1 that reflects the end of the original pony-car era. The 1973 model is known for updated front-end safety styling and remains a sought-after bridge between classic Mustang design and 1970s regulations.",
    price: "₹58,50,000",
    bids: 9,
    timeLeft: "1d 14h",
    location: "San Jose, California, USA",
    engine: "5.8L 351 Cleveland V8",
    transmission: "3-Speed Automatic",
    mileage: "54,200 miles",
    condition: "Pristine",
    origin: "USA",
    topSpeed: "120 mph",
    history: "This car represents the final production year of the original Mustang generation before the Mustang II era. It has been preserved with matching-period components, including period-appropriate Mach 1 styling treatment and trim. A comprehensive mechanical refresh was completed in 2022 covering suspension, braking, cooling, and transmission service.",
    highlights: [
      "Final-year first-generation Mach 1",
      "351 Cleveland V8 setup",
      "Restored Mach 1 graphics and trim",
      "Rebuilt braking and cooling systems",
      "Collector-grade underbody preservation",
      "Strong provenance and ownership trail"
    ],
    paperwork: "Comes with restoration photo binder, ownership records, parts receipts, and valuation certificate from a classic car appraiser."
  },
  "ford-1977": {
    name: "Mustang II Cobra II",
    brand: "Ford",
    year: 1977,
    image: "/assets/Brands/Ford-collections/1977-Mustang.jpg",
    description: "A standout Mustang II-era Cobra II with period-correct appearance cues and a compact performance character tailored to the late-1970s market. This car reflects the fuel-conscious period while preserving Mustang's sporty identity.",
    price: "₹31,75,000",
    bids: 4,
    timeLeft: "3d 2h",
    location: "Metuchen, New Jersey, USA",
    engine: "4.9L 302 Windsor V8",
    transmission: "4-Speed Manual",
    mileage: "72,800 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "112 mph",
    history: "The 1977 Cobra II package became one of the visual highlights of the Mustang II run. This example was restored to factory-inspired specification and retains signature period details. It has been featured at regional Ford events and maintained with documented annual servicing, including recent carburetor tuning and ignition refresh.",
    highlights: [
      "Cobra II period styling package",
      "302 Windsor V8 pairing",
      "4-speed manual driver-focused setup",
      "Restored exterior striping and emblems",
      "Recent ignition and fuel-system service",
      "Event-displayed and enthusiast maintained"
    ],
    paperwork: "Includes service logbook, drivetrain tuning receipts, event participation documentation, and current roadworthiness certification."
  },
  "ford-1978": {
    name: "Mustang II King Cobra",
    brand: "Ford",
    year: 1978,
    image: "/assets/Brands/Ford-collections/1978-Mustang.webp",
    description: "A rare-style 1978-era Mustang II King Cobra presentation, inspired by Ford's final-year special package for the second generation. It combines bold graphics, low-slung stance, and V8 character in a distinctly late-1970s collector profile.",
    price: "₹36,40,000",
    bids: 5,
    timeLeft: "4d 6h",
    location: "Dearborn, Michigan, USA",
    engine: "4.9L 302 Windsor V8",
    transmission: "3-Speed Automatic",
    mileage: "68,100 miles",
    condition: "Restored",
    origin: "USA",
    topSpeed: "110 mph",
    history: "Built to represent the end of Mustang II production, the King Cobra became one of the most recognizable appearance-led trims of 1978. This car underwent a body and graphics restoration with emphasis on preserving original lines and finish quality. Mechanical refurbishment includes suspension bushings, brake overhaul, and transmission servicing.",
    highlights: [
      "1978 King Cobra style presentation",
      "302 V8 with smooth automatic drivetrain",
      "Distinctive hood and body graphics",
      "Refreshed suspension and braking components",
      "Collector-focused restoration approach",
      "Comprehensive photo and invoice record"
    ],
    paperwork: "Includes restoration ledger, paint and trim records, mechanical invoices, and authenticity notes from a specialist Mustang workshop."
  },
  "mb-1": {
    name: "300SL Gullwing",
    brand: "Mercedes Benz",
    year: 1955,
    image: "/assets/Brands/b-mercedes-benz.webp",
    description: "An engineering landmark that defined post-war performance prestige. The 300SL combined lightweight construction, direct fuel injection, and iconic gullwing doors into one of the most collectible classics ever built.",
    price: "₹10,80,00,000",
    bids: 3,
    timeLeft: "6d 1h",
    location: "Stuttgart, Germany",
    engine: "3.0L I6",
    transmission: "4-Speed Manual",
    mileage: "29,600 km",
    condition: "Pristine",
    origin: "Germany",
    topSpeed: "163 mph",
    history: "This Gullwing has been maintained to concours-level standards and remains mechanically correct to period specifications. It has appeared at European heritage events and has a traceable ownership record.",
    highlights: [
      "Iconic gullwing door architecture",
      "Direct fuel-injected inline-six",
      "Period-correct restoration quality",
      "Low documented mileage",
      "Highly collectible W198 platform"
    ],
    paperwork: "Includes chassis authentication, restoration logbook, and specialist inspection certificate."
  },
  "dodge-1": {
    name: "Kingsway Touring Sedan",
    brand: "Dodge Kingsway",
    year: 1954,
    image: "/assets/Brands/b-Dodge-Kingsway.jpg",
    description: "A representative post-war Dodge export model with strong road presence and simple, durable mechanical architecture suited for long-distance touring.",
    price: "₹23,50,000",
    bids: 1,
    timeLeft: "4d 10h",
    location: "Toronto, Canada",
    engine: "3.8L Inline-6",
    transmission: "3-Speed Manual",
    mileage: "81,000 miles",
    condition: "Excellent",
    origin: "Canada",
    topSpeed: "95 mph",
    history: "Restored as a period-correct touring sedan with emphasis on body integrity and drivability. The car has seen regular maintenance and occasional vintage-rally participation.",
    highlights: [
      "Rare Kingsway export lineage",
      "Classic 1950s chrome styling",
      "Manual transmission engagement",
      "Well-preserved cabin and trim"
    ],
    paperwork: "Includes ownership history, maintenance receipts, and restoration photos."
  },
  "honda-1": {
    name: "Civic RS Classic",
    brand: "Honda",
    year: 1978,
    image: "/assets/Brands/b-honda.jpg",
    description: "A lightweight late-70s Japanese classic that highlights Honda's efficiency-focused engineering and compact handling philosophy.",
    price: "₹14,60,000",
    bids: 2,
    timeLeft: "2d 11h",
    location: "Osaka, Japan",
    engine: "1.5L SOHC I4",
    transmission: "5-Speed Manual",
    mileage: "102,300 km",
    condition: "Restored",
    origin: "Japan",
    topSpeed: "102 mph",
    history: "Refinished and recommissioned with period-correct components, this Civic remains a faithful snapshot of Honda's first-wave global expansion era.",
    highlights: [
      "Classic compact Honda platform",
      "Fuel-efficient 1.5L setup",
      "Manual gearbox driving feel",
      "Collector-friendly restoration"
    ],
    paperwork: "Includes restoration ledger, Japanese export docs, and service logbook."
  },
  "cadillac-1": {
    name: "DeVille Series",
    brand: "Cadillac",
    year: 1967,
    image: "/assets/Brands/b-Cadillac.jpg",
    description: "A full-size American luxury statement known for smooth V8 torque, expansive cabin comfort, and unmistakable 1960s styling language.",
    price: "₹48,25,000",
    bids: 2,
    timeLeft: "5d 4h",
    location: "Detroit, Michigan, USA",
    engine: "7.0L V8",
    transmission: "Automatic",
    mileage: "57,000 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "118 mph",
    history: "A preserved DeVille restored with original-tone paint and interior trim, maintaining its grand-touring comfort and visual drama.",
    highlights: [
      "Large-displacement Cadillac V8",
      "Period luxury interior finish",
      "Smooth cruising character",
      "Strong collector appeal"
    ],
    paperwork: "Includes period brochure copy, appraisal certificate, and maintenance dossier."
  },
  "chevy-1": {
    name: "Bel Air Heritage",
    brand: "Chevrolet",
    year: 1957,
    image: "/assets/Brands/b-Chevrolet.jpg",
    description: "An American classic recognized for its elegant fins, chrome treatment, and role in defining 1950s custom and cruising culture.",
    price: "₹41,40,000",
    bids: 4,
    timeLeft: "3d 18h",
    location: "Nevada, USA",
    engine: "4.6L V8",
    transmission: "3-Speed Manual",
    mileage: "66,800 miles",
    condition: "Pristine",
    origin: "USA",
    topSpeed: "112 mph",
    history: "Professionally restored to emphasize period-accurate trim, wheel setup, and engine bay presentation. The car has been shown at multiple heritage events.",
    highlights: [
      "Tri-Five era styling",
      "Classic V8 character",
      "Show-ready body and chrome",
      "Strong provenance"
    ],
    paperwork: "Includes restoration documentation, title history, and concours judging sheets."
  },
  "contessa-1": {
    name: "Contessa Classic",
    brand: "Contessa",
    year: 1988,
    image: "/assets/Brands/b-Contessa.jpg",
    description: "A nostalgic Indian executive sedan with distinctive proportions and enduring enthusiast recognition across South Asian classic circles.",
    price: "₹9,75,000",
    bids: 1,
    timeLeft: "7d 6h",
    location: "New Delhi, India",
    engine: "1.8L Isuzu Inline-4",
    transmission: "5-Speed Manual",
    mileage: "94,000 km",
    condition: "Excellent",
    origin: "India",
    topSpeed: "102 mph",
    history: "Maintained by a long-term private owner, this Contessa has undergone sympathetic cosmetic restoration while keeping its period-correct mechanical setup.",
    highlights: [
      "Recognizable HM Contessa silhouette",
      "Original-style interior trim",
      "Manual transmission configuration",
      "Documented maintenance history"
    ],
    paperwork: "Includes registration trail, service invoices, and classic valuation note."
  },
  "ambassador-1": {
    name: "Ambassador Mark IV",
    brand: "Ambassador",
    year: 1979,
    image: "/assets/Brands/b-Ambassador.avif",
    description: "A landmark Indian sedan known for road durability, spacious comfort, and unmistakable heritage presence in government and family motoring history.",
    price: "₹7,90,000",
    bids: 2,
    timeLeft: "2d 22h",
    location: "Kolkata, India",
    engine: "1.5L BMC B-Series",
    transmission: "4-Speed Manual",
    mileage: "118,000 km",
    condition: "Restored",
    origin: "India",
    topSpeed: "86 mph",
    history: "Restored with focus on authenticity, this Mark IV retains stock lines and trim while receiving updated wear components for dependable running.",
    highlights: [
      "Historic Ambassador lineage",
      "Comfort-focused classic cabin",
      "Mechanical refresh completed",
      "High nostalgia collector value"
    ],
    paperwork: "Includes restoration notes, registration documents, and mechanical inspection report."
  },
  "padmini-1": {
    name: "Premier Padmini Deluxe",
    brand: "Premier Padmini",
    year: 1974,
    image: "/assets/Brands/b-Premier-Padmini.jpeg",
    description: "A compact Indian urban icon derived from Fiat roots, celebrated for practicality, character, and city-friendly proportions.",
    price: "₹6,40,000",
    bids: 1,
    timeLeft: "5d 12h",
    location: "Mumbai, India",
    engine: "1.1L Inline-4",
    transmission: "4-Speed Manual",
    mileage: "89,500 km",
    condition: "Excellent",
    origin: "India",
    topSpeed: "82 mph",
    history: "Kept in active enthusiast use with regular preventive maintenance, this Padmini remains an authentic period city classic with preserved styling details.",
    highlights: [
      "Iconic city-car proportions",
      "Simple and serviceable mechanicals",
      "Period-correct restoration approach",
      "Strong heritage recognition"
    ],
    paperwork: "Includes service record bundle, ownership history, and valuation sheet."
  },
  // Cadillac Collection
  "cadillac-2": {
    name: "Cadillac Series 62",
    brand: "Cadillac",
    year: 1956,
    image: "/assets/Brands/Cadillac-collections/1956-cadillac-s62.jpg",
    description: "A post-war luxury coupe with powerful V8 engine and distinctive Cadillac styling that defined mid-1950s American prestige.",
    price: "₹45,50,000",
    bids: 3,
    timeLeft: "3d 5h",
    location: "Detroit, Michigan, USA",
    engine: "5.4L V8",
    transmission: "3-Speed Automatic",
    mileage: "52,300 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "115 mph",
    bodyStyle: "Coupe",
    history: "This Series 62 represents Cadillac's golden era of post-war design. Meticulously maintained by a single collector, it showcases the finest craftsmanship of mid-century American luxury. The car retains its original interior and features the powerful V8 that defined the era.",
    highlights: [
      "Powerful 5.4L Cadillac V8 engine",
      "Original leather interior",
      "Distinctive 1950s chrome styling",
      "Smooth automatic transmission",
      "Collector-grade presentation",
      "Complete service history"
    ],
    paperwork: "Includes original factory documentation, maintenance records, and authenticity certificate."
  },
  "cadillac-3": {
    name: "Cadillac Calais",
    brand: "Cadillac",
    year: 1976,
    image: "/assets/Brands/Cadillac-collections/1976-cadillac-calais.jpg",
    description: "A full-size luxury sedan from the height of American automotive excess, featuring a commanding presence and advanced V8 power.",
    price: "₹38,75,000",
    bids: 2,
    timeLeft: "2d 18h",
    location: "Los Angeles, California, USA",
    engine: "8.2L V8",
    transmission: "3-Speed Automatic",
    mileage: "47,800 miles",
    condition: "Restored",
    origin: "USA",
    topSpeed: "118 mph",
    bodyStyle: "Sedan",
    history: "The 1976 Calais exemplified Cadillac's commitment to comfort and presence. This restored example features an 8.2-liter V8 that delivers the smooth, effortless power characteristic of 1970s Cadillac excellence. Recently returned to show-quality condition.",
    highlights: [
      "Massive 8.2L V8 power plant",
      "Full luxury comfort features",
      "Period-correct restoration",
      "Commanding road presence",
      "Smooth cruising character",
      "Quality documentation maintained"
    ],
    paperwork: "Restoration ledger with detailed invoices, service records, and compliance certification."
  },
  "cadillac-4": {
    name: "Cadillac Fleetwood",
    brand: "Cadillac",
    year: 1980,
    image: "/assets/Brands/Cadillac-collections/Cadillac-fleetwood.webp",
    description: "An ultimate American luxury car with commanding size, elegant interior appointments, and the refined power of a large-displacement V8.",
    price: "₹42,30,000",
    bids: 1,
    timeLeft: "4d 2h",
    location: "New York, USA",
    engine: "6.0L V8",
    transmission: "Automatic",
    mileage: "63,200 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "120 mph",
    bodyStyle: "Sedan",
    history: "The Fleetwood has long been recognized as the ultimate American luxury statement. This 1980 example showcases the final expression of full-size Cadillac elegance, with plush interior, smooth powertrain, and commanding presence on the road.",
    highlights: [
      "6.0L V8 luxury engine",
      "Spacious interior with luxury trim",
      "Power-assisted convenience features",
      "Fleetwood-exclusive appointments",
      "Well-maintained throughout ownership",
      "Strong collector appeal"
    ],
    paperwork: "Includes title history, service records, and appraisal documentation."
  },
  "cadillac-5": {
    name: "Cadillac Sixty-Special",
    brand: "Cadillac",
    year: 1962,
    image: "/assets/Brands/Cadillac-collections/Cadillac-sixty-special.webp",
    description: "A legendary luxury sedan from Cadillac's peak era, known for its distinctive design, exceptional comfort, and effortless power delivery.",
    price: "₹51,80,000",
    bids: 4,
    timeLeft: "2d 14h",
    location: "Boston, Massachusetts, USA",
    engine: "6.4L V8",
    transmission: "4-Speed Automatic",
    mileage: "58,900 miles",
    condition: "Pristine",
    origin: "USA",
    topSpeed: "125 mph",
    bodyStyle: "Sedan",
    history: "The Sixty-Special represents Cadillac at its zenith of design and engineering. This 1962 example has been beautifully preserved and showcases the elegant proportions that made Cadillac synonymous with American luxury. Every detail has been carefully maintained.",
    highlights: [
      "Imposing 6.4L V8 engine",
      "Exceptional 1960s styling",
      "Luxury leather and wood interior",
      "Advanced comfort features",
      "Rare model variant",
      "Show-quality condition"
    ],
    paperwork: "Complete documentation including original sales literature, service records, and certification."
  },
  // Chevrolet Collection (additional to Ford)
  "chevy-2": {
    name: "Chevrolet Nomad Tri-Five",
    brand: "Chevrolet",
    year: 1955,
    image: "/assets/Brands/Chevrolet-collections/Chevrolet-nomad.webp",
    description: "An iconic early station wagon combining the Tri-Five design with sporty styling and responsive V8 power. A collector's dream and design classic.",
    price: "₹48,60,000",
    bids: 6,
    timeLeft: "1d 22h",
    location: "Portland, Oregon, USA",
    engine: "4.3L 265 cu in V8",
    transmission: "3-Speed Automatic",
    mileage: "45,600 miles",
    condition: "Pristine",
    origin: "USA",
    topSpeed: "105 mph",
    bodyStyle: "Station Wagon",
    history: "The 1955 Tri-Five Nomad is considered one of the most beautiful station wagons ever produced. This example represents the pinnacle of mid-1950s American design with its low-slung body, distinctive two-door wagon configuration, and V8 performance. Meticulously restored and maintained.",
    highlights: [
      "Iconic Tri-Five design",
      "265 cubic inch V8 engine",
      "Period-correct restoration",
      "Rare 2-door wagon configuration",
      "Show-quality presentation",
      "Award-winning collector example"
    ],
    paperwork: "Includes Tri-Five registry documentation, restoration photos, and comprehensive service records."
  },
  "chevy-3": {
    name: "Chevrolet Townsman",
    brand: "Chevrolet",
    year: 1970,
    image: "/assets/Brands/Chevrolet-collections/Chevrolet-townsman.webp",
    description: "A full-size luxury station wagon from Chevrolet's peak, featuring V8 power, spacious interior, and commanding road presence.",
    price: "₹34,25,000",
    bids: 3,
    timeLeft: "3d 9h",
    location: "Seattle, Washington, USA",
    engine: "7.0L 454 cu in V8",
    transmission: "3-Speed Automatic",
    mileage: "68,500 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "125 mph",
    bodyStyle: "Station Wagon",
    history: "The 1970 Townsman represents the pinnacle of American station wagon design. With massive V8 power and spacious interior, it exemplifies the era's automotive confidence. This well-maintained example has been garage-stored and regularly serviced.",
    highlights: [
      "Massive 454 cubic inch V8",
      "Spacious 9-passenger capability",
      "Period-correct styling",
      "Full power convenience features",
      "Original interior preservation",
      "Strong mechanical condition"
    ],
    paperwork: "Service records, title history, and mechanical inspection report included."
  },
  "chevy-4": {
    name: "Chevrolet Brookwood",
    brand: "Chevrolet",
    year: 1962,
    image: "/assets/Brands/Chevrolet-collections/Chevrolet-brookwood.jpg",
    description: "A mid-size wagon that represented Chevrolet's practical family transportation with V8 availability and classic 1960s styling.",
    price: "₹26,40,000",
    bids: 2,
    timeLeft: "2d 11h",
    location: "Chicago, Illinois, USA",
    engine: "3.8L 230 cu in Inline-6",
    transmission: "3-Speed Automatic",
    mileage: "74,200 miles",
    condition: "Good",
    origin: "USA",
    topSpeed: "98 mph",
    bodyStyle: "Station Wagon",
    history: "The Brookwood provided practical family transportation with Chevrolet reliability. This 1962 example has been sympathetically restored, maintaining its period character while ensuring mechanical soundness. A true working-era classic.",
    highlights: [
      "Classic 1960s wagon proportions",
      "Reliable inline-6 engine",
      "Practical family configuration",
      "Original interior style",
      "Well-documented history",
      "Collector-friendly model"
    ],
    paperwork: "Includes registration history, restoration notes, and service records."
  },
  "chevy-5": {
    name: "Chevrolet Corvair",
    brand: "Chevrolet",
    year: 1966,
    image: "/assets/Brands/Chevrolet-collections/Chevrolet-corvair.jpg",
    description: "An innovative front-wheel-drive compact car with rear-mounted flat-six engine and responsive handling characteristics.",
    price: "₹22,50,000",
    bids: 1,
    timeLeft: "5d 1h",
    location: "San Francisco, California, USA",
    engine: "2.7L 164 cu in Air-cooled Flat-6",
    transmission: "4-Speed Manual",
    mileage: "59,300 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "108 mph",
    bodyStyle: "Coupe",
    history: "The Corvair was Chevrolet's adventurous venture into rear-engine design and front-wheel drive. This 1966 example showcases the innovative engineering that made the Corvair a drivers' car. Recently restored to original specifications with enthusiast focus.",
    highlights: [
      "Innovative rear-engine design",
      "Air-cooled flat-six power",
      "Front-wheel drive handling",
      "Period-correct manual transmission",
      "Detailed restoration work",
      "Enthusiast appreciation"
    ],
    paperwork: "Includes Corvair club documentation, restoration ledger, and technical records."
  },
  // Dodge Collection
  "dodge-2": {
    name: "Dodge Charger RT",
    brand: "Dodge",
    year: 1968,
    image: "/assets/Brands/Dodge-collections/1968-chager.webp",
    description: "A second-generation Dodge Charger representing the height of muscle car performance with aggressive styling and powerful V8 engine.",
    price: "₹54,90,000",
    bids: 5,
    timeLeft: "2d 7h",
    location: "Nashville, Tennessee, USA",
    engine: "7.0L 440 cu in Magnum V8",
    transmission: "4-Speed Manual",
    mileage: "61,200 miles",
    condition: "Restored",
    origin: "USA",
    topSpeed: "135 mph",
    bodyStyle: "Muscle Coupe",
    history: "The 1968 Charger RT was one of Chrysler's most iconic muscle cars. This example features the legendary 440 Magnum V8 paired with a manual transmission. Recently restored to factory specifications with correct paint, trim, and mechanical components.",
    highlights: [
      "Powerful 440 Magnum V8",
      "Manual transmission driver setup",
      "Aggressive muscle car styling",
      "Factory-correct restoration",
      "Documented performance specs",
      "Enthusiast-grade quality"
    ],
    paperwork: "Restoration documentation, factory build sheet reproduction, and service records included."
  },
  "dodge-3": {
    name: "Dodge Challenger R/T",
    brand: "Dodge",
    year: 1970,
    image: "/assets/Brands/Dodge-collections/1970-Dodge-Challenger.webp",
    description: "A first-generation Dodge Challenger combining legendary muscle car performance with iconic E-body styling and massive V8 power.",
    price: "₹62,85,000",
    bids: 7,
    timeLeft: "1d 19h",
    location: "Mopar Headquarters, Michigan, USA",
    engine: "7.2L 426 Hemi V8",
    transmission: "4-Speed Manual",
    mileage: "38,400 miles",
    condition: "Pristine",
    origin: "USA",
    topSpeed: "142 mph",
    bodyStyle: "Muscle Coupe",
    history: "The legendary 1970 Challenger R/T with the rare 426 Hemi engine represents one of history's greatest muscle cars. This exceptional example has been preserved in museum condition, retaining its original power, authenticity, and breathtaking performance capability.",
    highlights: [
      "Legendary 426 Hemi V8",
      "Original E-body proportions",
      "4-speed manual transmission",
      "Factory R/T package",
      "Museum-quality preservation",
      "Documented authenticity"
    ],
    paperwork: "Includes Hemi documentation, factory build records, Dodge Heritage Certificate, and complete service file."
  },
  "dodge-4": {
    name: "Dodge Challenger 426",
    brand: "Dodge",
    year: 1969,
    image: "/assets/Brands/Dodge-collections/1969-dodge-charger.jpg",
    description: "An iconic first-generation Challenger in rare 426 Hemi configuration, the ultimate expression of 1960s muscle car performance.",
    price: "₹58,50,000",
    bids: 6,
    timeLeft: "3d 4h",
    location: "Detroit, Michigan, USA",
    engine: "7.2L 426 Hemi V8",
    transmission: "3-Speed Automatic",
    mileage: "49,100 miles",
    condition: "Excellent",
    origin: "USA",
    topSpeed: "140 mph",
    bodyStyle: "Muscle Coupe",
    history: "The 1969 Challenger with 426 Hemi engine is one of the rarest and most desirable muscle cars ever produced. This documented example has been carefully maintained and shows the aggressive character that made Challengers legends.",
    highlights: [
      "Rare 426 Hemi V8",
      "First-generation Challenger body",
      "Powerful automatic transmission",
      "Authentic muscle car specification",
      "Well-documented provenance",
      "Strong investment grade"
    ],
    paperwork: "Factory build sheet, Dodge documentation, Heritage Certificate, and maintenance records."
  },
  "dodge-5": {
    name: "Dodge Charger",
    brand: "Dodge",
    year: 1971,
    image: "/assets/Brands/Dodge-collections/1970-Dodge-Challenger-RT-426-Hemi.webp",
    description: "A third-generation Dodge Charger representing the muscle car era evolution with bold B-platform engineering and V8 performance.",
    price: "₹41,20,000",
    bids: 3,
    timeLeft: "4d 10h",
    location: "Syracuse, New York, USA",
    engine: "6.0L 383 cu in V8",
    transmission: "3-Speed Automatic",
    mileage: "56,800 miles",
    condition: "Restored",
    origin: "USA",
    topSpeed: "128 mph",
    bodyStyle: "Muscle Coupe",
    history: "The 1971 Charger represents the muscle car evolution with updated B-platform engineering. This restored example features the 383 V8 and maintains the aggressive stance that defined the Charger lineage. A classic piece of American performance heritage.",
    highlights: [
      "383 cubic inch V8 muscle",
      "Third-generation Charger styling",
      "Smooth automatic drivetrain",
      "Period-correct restoration",
      "Strong collector appeal",
      "Documented service history"
    ],
    paperwork: "Includes restoration ledger, service records, and authenticity certification."
  },
  // Honda Collection
  "honda-2": {
    name: "Honda Domani",
    brand: "Honda",
    year: 1995,
    image: "/assets/Brands/Honda-collections/domani.jpg",
    description: "A compact Japanese sedan combining Honda's efficient engineering with comfortable interior and responsive handling characteristics.",
    price: "₹12,50,000",
    bids: 2,
    timeLeft: "3d 6h",
    location: "Tokyo, Japan",
    engine: "1.6L SOHC I4",
    transmission: "5-Speed Manual",
    mileage: "87,300 km",
    condition: "Excellent",
    origin: "Japan",
    topSpeed: "115 mph",
    bodyStyle: "Sedan",
    history: "The Domani was a Japan-market compact sedan that combined Civic underpinnings with distinctive styling. This example has been well-maintained and represents Honda's commitment to efficient, reliable compact transportation design.",
    highlights: [
      "Efficient 1.6L engine",
      "Manual transmission engagement",
      "Comfortable 4-door sedan",
      "Original interior preservation",
      "Well-documented service",
      "Collector-friendly Japanese classic"
    ],
    paperwork: "Japanese registration, service records, and maintenance ledger included."
  },
  "honda-3": {
    name: "Honda CR-X Si",
    brand: "Honda",
    year: 1987,
    image: "/assets/Brands/Honda-collections/Honda_CR-X_1987.jpg",
    description: "A legendary lightweight sports coupe known for exceptional fuel efficiency, responsive handling, and reliable Honda engineering.",
    price: "₹18,75,000",
    bids: 4,
    timeLeft: "2d 13h",
    location: "Los Angeles, California, USA",
    engine: "1.5L SOHC I4",
    transmission: "5-Speed Manual",
    mileage: "42,300 miles",
    condition: "Pristine",
    origin: "USA",
    topSpeed: "110 mph",
    bodyStyle: "Sports Coupe",
    history: "The CR-X Si is a legend among enthusiasts, winning multiple 10Best awards. This 1987 example showcases Honda's efficiency and handling philosophy in a lightweight, responsive package. Exceptionally preserved with full documentation.",
    highlights: [
      "Responsive 1.5L engine",
      "Legendary fuel efficiency",
      "Lightweight sports handling",
      "Manual transmission setup",
      "Award-winning design",
      "Collector-grade condition"
    ],
    paperwork: "Includes original owner's manual, service records, and award documentation."
  },
  "honda-4": {
    name: "Honda NSX",
    brand: "Honda",
    year: 2000,
    image: "/assets/Brands/Honda-collections/Honda-NSX.webp",
    description: "A supercar legend featuring aluminum monocoque construction, VTEC V6 engine, and precision handling that defined a generation.",
    price: "₹95,20,000",
    bids: 8,
    timeLeft: "1d 11h",
    location: "Stuttgart, Germany",
    engine: "3.2L DOHC V6 VTEC",
    transmission: "5-Speed Manual",
    mileage: "38,200 km",
    condition: "Pristine",
    origin: "Japan",
    topSpeed: "165 mph",
    bodyStyle: "Sports Coupe",
    history: "The NSX revolutionized supercar design with its aluminum chassis and accessible supercar performance. This immaculate 2000 example showcases the evolution of Honda's engineering brilliance with refined power and precision handling.",
    highlights: [
      "Advanced aluminum monocoque chassis",
      "3.2L VTEC V6 engine",
      "Precision handling dynamics",
      "Manual transmission engagement",
      "Legendary reliability",
      "Investment-grade condition"
    ],
    paperwork: "Complete service records, original documentation, and Acura NSX Registry certification."
  },
  "honda-5": {
    name: "Honda Civic CVCC",
    brand: "Honda",
    year: 1973,
    image: "/assets/Brands/Honda-collections/Honda-1981.jpg",
    description: "A pioneering compact car featuring Honda's innovative CVCC engine technology that proved efficiency and environmental friendliness.",
    price: "₹11,75,000",
    bids: 1,
    timeLeft: "5d 2h",
    location: "Osaka, Japan",
    engine: "1.2L CVCC I4",
    transmission: "5-Speed Manual",
    mileage: "62,400 km",
    condition: "Excellent",
    origin: "Japan",
    topSpeed: "100 mph",
    bodyStyle: "Hatchback",
    history: "The 1973 Civic introduced the revolutionary CVCC engine technology that balanced performance with environmental responsibility. This early example is a genuine milestone car representing Honda's innovation in the post-oil-crisis era.",
    highlights: [
      "Innovative CVCC technology",
      "Excellent fuel economy",
      "Lightweight design",
      "Manual transmission",
      "Historical significance",
      "Original condition preservation"
    ],
    paperwork: "Includes CVCC patent documentation, service records, and historical significance notes."
  },
  // Jaguar Collection
  "jaguar-2": {
    name: "Jaguar E-Type",
    brand: "Jaguar",
    year: 1963,
    image: "/assets/Brands/Jaguar-collections/1966-jaguar-f-type.jpg",
    description: "An iconic British sports car described by Enzo Ferrari as 'the most beautiful car ever made,' featuring inline-6 performance and legendary handling.",
    price: "₹87,50,000",
    bids: 9,
    timeLeft: "1d 5h",
    location: "Coventry, England",
    engine: "3.8L Inline-6",
    transmission: "4-Speed Manual",
    mileage: "35,800 miles",
    condition: "Pristine",
    origin: "UK",
    topSpeed: "150 mph",
    bodyStyle: "Roadster",
    history: "This 1963 E-Type Series 1 represents the pinnacle of British sports car design. Finished in British Racing Green with tan leather, it has been carefully preserved and represents a museum-quality example of automotive art.",
    highlights: [
      "Legendary 3.8L inline-6",
      "Iconic aerodynamic design",
      "Manual transmission precision",
      "Early Series 1 specification",
      "Award-winning condition",
      "Fully documented provenance"
    ],
    paperwork: "Jaguar Heritage Trust Certificate, complete service file, and contemporary documentation."
  },
  "jaguar-3": {
    name: "Jaguar 420",
    brand: "Jaguar",
    year: 1967,
    image: "/assets/Brands/Jaguar-collections/1967-jaguar-420-g-mkx.jpg",
    description: "A jewel of 1960s British luxury, combining the legendary XK inline-6 engine with elegant proportions and refined handling.",
    price: "₹48,75,000",
    bids: 3,
    timeLeft: "3d 8h",
    location: "London, England",
    engine: "4.2L Inline-6",
    transmission: "4-Speed Manual",
    mileage: "52,100 miles",
    condition: "Excellent",
    origin: "UK",
    topSpeed: "125 mph",
    bodyStyle: "Sedan",
    history: "The Jaguar 420 bridged the gap between sports and luxury with its 4.2L XK engine. This 1967 example is a pristine example of Jaguar's golden era, featuring the twin-carburetor 245 bhp engine with smooth manual transmission.",
    highlights: [
      "Twin-carb 4.2L XK engine",
      "245 horsepower British elegance",
      "Manual transmission craftsmanship",
      "1960s luxury appointments",
      "Well-documented history",
      "Investment-quality condition"
    ],
    paperwork: "Includes original build documentation, service history, and authenticity certification."
  },
  "jaguar-4": {
    name: "Jaguar XJS",
    brand: "Jaguar",
    year: 1985,
    image: "/assets/Brands/Jaguar-collections/1989-jaguar-xjs.avif",
    description: "A grand tourer powered by Jaguar's legendary V12 engine, combining refined luxury with a mythical power plant.",
    price: "₹58,20,000",
    bids: 5,
    timeLeft: "2d 9h",
    location: "Sussex, England",
    engine: "5.3L V12",
    transmission: "3-Speed Automatic",
    mileage: "68,400 miles",
    condition: "Excellent",
    origin: "UK",
    topSpeed: "140 mph",
    bodyStyle: "Coupe",
    history: "The XJS HE variant brought improved efficiency to Jaguar's V12 legend. This 1985 example showcases the grand touring character with refined V12 power and classic Jaguar proportions, recently serviced by Jaguar specialists.",
    highlights: [
      "Mythical 5.3L V12 engine",
      "High-efficiency fuel management",
      "Smooth automatic transmission",
      "Distinctive buttress design",
      "Luxury interior appointments",
      "Strong collector recognition"
    ],
    paperwork: "Service records, restoration documentation, and Jaguar specialist certificates included."
  },
  "jaguar-5": {
    name: "Jaguar XK8",
    brand: "Jaguar",
    year: 1998,
    image: "/assets/Brands/Jaguar-collections/Jaguar-xk8.avif",
    description: "A modern sports coupe featuring the advanced aluminum AJ8 V8 engine with precision Italian handling and British luxury.",
    price: "₹72,45,000",
    bids: 6,
    timeLeft: "2d 15h",
    location: "Munich, Germany",
    engine: "4.0L AJ-V8",
    transmission: "5-Speed Automatic",
    mileage: "44,600 miles",
    condition: "Pristine",
    origin: "UK",
    topSpeed: "155 mph",
    bodyStyle: "Coupe",
    history: "The 1998 XK8 represented Jaguar's return to supercar relevance with its advanced V8 engine and modern engineering. This exceptional example showcases the blend of contemporary performance with classic Jaguar proportions.",
    highlights: [
      "Advanced 4.0L AJ-V8 engine",
      "Precision 5-speed automatic",
      "Modern sports handling",
      "Timeless design proportions",
      "Jaguar contemporary technology",
      "Strong investment appreciation"
    ],
    paperwork: "Full service history, original documentation, and extended warranty records included."
  },
  // Lancia Collection (Continued models)
  "lancia-2": {
    name: "Lancia Flaminia",
    brand: "Lancia",
    year: 1959,
    image: "/assets/Brands/Lancia-collections/Lancia-flaminia.webp",
    description: "An elegant Italian grand tourer featuring a rear-mounted transaxle V6 engine and coachbuilt elegance characteristic of the late 1950s.",
    price: "₹42,50,000",
    bids: 4,
    timeLeft: "3d 12h",
    location: "Turin, Italy",
    engine: "2.5L V6",
    transmission: "4-Speed Manual",
    mileage: "48,500 km",
    condition: "Excellent",
    origin: "Italy",
    topSpeed: "130 mph",
    bodyStyle: "Berlina",
    history: "The 1959 Lancia Flaminia Berlina represents Italian elegance and engineering sophistication. With its innovative rear-transaxle mounting and V6 power, this example showcases Lancia's design philosophy and craftsmanship.",
    highlights: [
      "Innovative 2.5L V6 engine",
      "Rear-mounted transaxle design",
      "Elegant Pininfarina Berlina body",
      "Manual transmission engagement",
      "Italian coachbuilding quality",
      "Collector-grade preservation"
    ],
    paperwork: "Italian registration, service history, and Lancia documentation included."
  },
  "lancia-3": {
    name: "Lancia Kappa",
    brand: "Lancia",
    year: 1994,
    image: "/assets/Brands/Lancia-collections/Lancia-kappa.jpg",
    description: "A modern Italian sedan blending Lancia's sports heritage with contemporary sedan practicality and responsive performance.",
    price: "₹18,40,000",
    bids: 2,
    timeLeft: "4d 1h",
    location: "Bologna, Italy",
    engine: "1.8L I4",
    transmission: "5-Speed Manual",
    mileage: "76,200 km",
    condition: "Good",
    origin: "Italy",
    topSpeed: "125 mph",
    bodyStyle: "Sedan",
    history: "The Kappa represented Lancia's final generation sedan before the brand's market exit. This 1994 example showcases contemporary Italian engineering with sport tuning package and responsive characteristics.",
    highlights: [
      "Responsive 1.8L engine",
      "Manual transmission setup",
      "Contemporary Italian design",
      "Sport suspension package",
      "Comfortable sedan profile",
      "Enthusiast appreciation"
    ],
    paperwork: "Includes maintenance records, original documentation, and service history."
  },
  "lancia-4": {
    name: "Lancia Prisma",
    brand: "Lancia",
    year: 1983,
    image: "/assets/Brands/Lancia-collections/Lancia-prisma.webp",
    description: "An influential hatchback design that broke new ground in aerodynamics and cabin space efficiency.",
    price: "₹14,50,000",
    bids: 1,
    timeLeft: "5d 3h",
    location: "Turin, Italy",
    engine: "1.5L I4",
    transmission: "5-Speed Manual",
    mileage: "89,600 km",
    condition: "Excellent",
    origin: "Italy",
    topSpeed: "115 mph",
    bodyStyle: "Hatchback",
    history: "The Prisma was a space-efficient hatchback that gained recognition for its aerodynamic efficiency and practical interior design. This 1983 example has been carefully preserved with original specifications.",
    highlights: [
      "Efficient 1.5L engine",
      "Manual transmission engagement",
      "Innovative aerodynamic design",
      "Spacious hatchback interior",
      "Original condition preservation",
      "Design enthusiast appeal"
    ],
    paperwork: "Includes restoration notes, service records, and design documentation."
  },
  "lancia-5": {
    name: "Lancia Trevi",
    brand: "Lancia",
    year: 1978,
    image: "/assets/Brands/Lancia-collections/Lancia-trevi.jpg",
    description: "An elegant sedan with distinctive Lancia character, combining refined styling with dependable Italian engineering.",
    price: "₹15,60,000",
    bids: 2,
    timeLeft: "3d 7h",
    location: "Milan, Italy",
    engine: "1.6L I4",
    transmission: "5-Speed Manual",
    mileage: "72,400 km",
    condition: "Good",
    origin: "Italy",
    topSpeed: "120 mph",
    bodyStyle: "Sedan",
    history: "The Trevi was Lancia's refined sedan offering intermediate positioning between the Delta and Gamma. This 1978 example showcases 1970s Lancia design language with responsive engineering.",
    highlights: [
      "Responsive 1.6L engine",
      "Manual transmission control",
      "Distinctive Lancia styling",
      "Comfortable sedan proportions",
      "Well-maintained condition",
      "Classic Italian value"
    ],
    paperwork: "Service history, registration documents, and maintenance records included."
  },
  // Mercedes Collection
  "mercedes-2": {
    name: "Mercedes-Benz 380 SL",
    brand: "Mercedes-Benz",
    year: 1982,
    image: "/assets/Brands/Mercedes-collections/mercedes-380sl.jpg",
    description: "A legendary roadster combining powerful V8 performance with convertible elegance and Mercedes engineering excellence.",
    price: "₹68,50,000",
    bids: 5,
    timeLeft: "2d 18h",
    location: "Stuttgart, Germany",
    engine: "3.8L V8",
    transmission: "4-Speed Automatic",
    mileage: "52,300 miles",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "140 mph",
    bodyStyle: "Convertible",
    history: "The 1982 Mercedes 380 SL represented the pinnacle of convertible luxury with its powerful V8 engine and advanced engineering. This example showcases the perfect blend of performance and elegance.",
    highlights: [
      "Powerful 3.8L V8 engine",
      "Automatic transmission smoothness",
      "Iconic convertible design",
      "Mercedes precision engineering",
      "Removable hardtop included",
      "Collector-grade condition"
    ],
    paperwork: "Complete service records, original documentation, and Mercedes certification included."
  },
  "mercedes-3": {
    name: "Mercedes-Benz R107",
    brand: "Mercedes-Benz",
    year: 1975,
    image: "/assets/Brands/Mercedes-collections/mercedes-r107.jpg",
    description: "An iconic SL roadster featuring the legendary large-displacement V8 engine and timeless convertible proportions.",
    price: "₹62,40,000",
    bids: 4,
    timeLeft: "3d 14h",
    location: "Munich, Germany",
    engine: "4.5L V8",
    transmission: "3-Speed Automatic",
    mileage: "58,200 miles",
    condition: "Pristine",
    origin: "Germany",
    topSpeed: "135 mph",
    bodyStyle: "Convertible",
    history: "The R107 SL is one of the longest-running convertible designsproduced by Mercedes. This 1975 example features the 4.5L V8 and represents the German engineering excellence that defined an era.",
    highlights: [
      "Legendary 4.5L V8 engine",
      "Smooth automatic transmission",
      "Timeless SL styling",
      "Removable hardtop",
      "Mercedes build quality",
      "Investment-grade classic"
    ],
    paperwork: "Includes service history, original documentation, and authenticity certificate."
  },
  "mercedes-4": {
    name: "Mercedes-Benz W123",
    brand: "Mercedes-Benz",
    year: 1979,
    image: "/assets/Brands/Mercedes-collections/mercedes-w123.jpg",
    description: "The legendary taxi and family sedan known for bulletproof reliability and durability that defined Mercedes-Benz engineering.",
    price: "₹18,20,000",
    bids: 1,
    timeLeft: "4d 11h",
    location: "Berlin, Germany",
    engine: "2.0L Diesel I4",
    transmission: "4-Speed Automatic",
    mileage: "148,300 km",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "105 mph",
    bodyStyle: "Sedan",
    history: "The W123 was one of the most successful Mercedes-Benz models ever produced, known for legendary longevity. This 1979 example showcases the diesel reliability that made these cars legendary.",
    highlights: [
      "Legendary 2.0L diesel engine",
      "Bulletproof Mercedes reliability",
      "Simple, effective engineering",
      "Automatic transmission smoothness",
      "Well-documented longevity",
      "Collector interest growing"
    ],
    paperwork: "Service documentation, maintenance records, and authenticity verification."
  },
  "mercedes-5": {
    name: "Mercedes-Benz W201",
    brand: "Mercedes-Benz",
    year: 1988,
    image: "/assets/Brands/Mercedes-collections/mercedes-w201.jpg",
    description: "A compact executive sedan that pioneered a new class of luxury, combining performance and sophistication in an innovative package.",
    price: "₹22,50,000",
    bids: 2,
    timeLeft: "3d 22h",
    location: "Frankfurt, Germany",
    engine: "2.3L I4",
    transmission: "5-Speed Manual",
    mileage: "67,800 km",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "130 mph",
    bodyStyle: "Sedan",
    history: "The W201 was revolutionary in establishing the compact luxury segment. This 1988 example showcases the engineering excellence that made Mercedes-Benz a benchmark for quality and performance.",
    highlights: [
      "Responsive 2.3L engine",
      "Manual transmission engagement",
      "Innovative compact sedan design",
      "Mercedes precision engineering",
      "Collector recognition growing",
      "Strong mechanical condition"
    ],
    paperwork: "Original documentation, service records, and technical specifications included."
  },
  // Porsche Collection
  "porsche-2": {
    name: "Porsche 356A",
    brand: "Porsche",
    year: 1958,
    image: "/assets/Brands/Porsche-collections/1948-porsche-356.avif",
    description: "The legendary 356 that defined early Porsche character, combining lightweight construction with air-cooled flat-four performance.",
    price: "₹65,30,000",
    bids: 7,
    timeLeft: "1d 16h",
    location: "Stuttgart, Germany",
    engine: "1.6L Air-cooled Flat-4",
    transmission: "4-Speed Manual",
    mileage: "39,200 miles",
    condition: "Pristine",
    origin: "Germany",
    topSpeed: "115 mph",
    bodyStyle: "Coupe",
    history: "The 356A represents the second generation of Porsche's original sports car. This exceptional example has been meticulously restored to concours standards with matching numbers and complete documentation.",
    highlights: [
      "Legendary air-cooled flat-four",
      "Pure manual transmission engagement",
      "Iconic 356 design proportions",
      "Lightweight construction",
      "Award-winning restoration",
      "Museum-quality presentation"
    ],
    paperwork: "Includes Porsche Certificate of Authenticity, complete restoration file, and technical documentation."
  },
  "porsche-3": {
    name: "Porsche Carrera GTS",
    brand: "Porsche",
    year: 1965,
    image: "/assets/Brands/Porsche-collections/1964-porsche-carrera-GTS.jpg",
    description: "A competition-bred Porsche combining race-derived engineering with high-performance practicality for serious enthusiasts.",
    price: "₹78,50,000",
    bids: 6,
    timeLeft: "2d 8h",
    location: "Grenoble, France",
    engine: "2.0L Air-cooled Flat-6",
    transmission: "5-Speed Manual",
    mileage: "42,100 miles",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "135 mph",
    bodyStyle: "Coupe",
    history: "The Carrera GTS was Porsche's homologation special, bringing race-derived engineering to road use. This 1965 example showcases the performance heritage that defined the Porsche brand.",
    highlights: [
      "Powerful 2.0L flat-six engine",
      "Race-derived carburetor setup",
      "5-speed manual transmission",
      "Ducktail rear spoiler configuration",
      "Competition heritage",
      "Collector-grade appreciation"
    ],
    paperwork: "Includes original competition documentation, servicing records, and historic passport."
  },
  "porsche-4": {
    name: "Porsche 911S",
    brand: "Porsche",
    year: 1970,
    image: "/assets/Brands/Porsche-collections/porsche-911.webp",
    description: "An air-cooled icon combining the legendary flat-six engine with predictable handling and timeless design proportions.",
    price: "₹72,30,000",
    bids: 5,
    timeLeft: "2d 19h",
    location: "Cologne, Germany",
    engine: "2.2L Air-cooled Flat-6",
    transmission: "5-Speed Manual",
    mileage: "48,600 miles",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "140 mph",
    bodyStyle: "Coupe",
    history: "The 1970 911S represents Porsche's commitment to air-cooled performance and handling excellence. This well-preserved example showcases the legendary characteristics that made 911s enduring classics.",
    highlights: [
      "Powerful 2.2L flat-six",
      "Manual transmission precision",
      "Distinctive ducktail spoiler",
      "Iconic 911 proportions",
      "Excellent preservation condition",
      "Strong investment recognition"
    ],
    paperwork: "Service records, original documentation, and independent inspection report included."
  },
  "porsche-5": {
    name: "Porsche 928S",
    brand: "Porsche",
    year: 1984,
    image: "/assets/Brands/Porsche-collections/porsche-928.webp",
    description: "Porsche's front-engine grand tourer combining V8 power with sophisticated handling and innovative technology.",
    price: "₹54,75,000",
    bids: 3,
    timeLeft: "3d 5h",
    location: "Barcelona, Spain",
    engine: "4.7L V8",
    transmission: "4-Speed Manual",
    mileage: "62,400 miles",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "150 mph",
    bodyStyle: "Coupe",
    history: "The 928S brought V8 performance to Porsche in a grand touring format. This 1984 example showcases the sophisticated engineering and technology that made the 928 a unique performance statement.",
    highlights: [
      "Powerful 4.7L V8 engine",
      "Manual transmission engagement",
      "Advanced aluminum chassis",
      "Distinctive design proportions",
      "Sophisticated suspension technology",
      "Collector recognition increasing"
    ],
    paperwork: "Includes service records, technical documentation, and maintenance history."
  },
  "porsche-6": {
    name: "Porsche 944",
    brand: "Porsche",
    year: 1988,
    image: "/assets/Brands/Porsche-collections/porsche-944.jpg",
    description: "An accessible Porsche sports car combining turbocharged performance with balanced handling and modern comfort features.",
    price: "₹38,60,000",
    bids: 2,
    timeLeft: "4d 9h",
    location: "Amsterdam, Netherlands",
    engine: "2.5L Turbocharged I4",
    transmission: "5-Speed Manual",
    mileage: "71,200 miles",
    condition: "Good",
    origin: "Germany",
    topSpeed: "145 mph",
    bodyStyle: "Coupe",
    history: "The 944 Turbo represented an evolution of Porsche's entry-level sports car philosophy. This 1988 example showcases the turbo technology that brought affordable performance to a wider audience.",
    highlights: [
      "Turbocharged 2.5L engine",
      "Manual transmission sport setup",
      "Balanced chassis dynamics",
      "Modern comfort features",
      "Appreciating collector value",
      "Strong driving experience"
    ],
    paperwork: "Service records, turbo certification, and maintenance documentation included."
  },
  // Rolls-Royce Collection
  "rr-2": {
    name: "Rolls-Royce Corniche",
    brand: "Rolls-Royce",
    year: 1972,
    image: "/assets/Brands/RR-collections/Corniche.jpg",
    description: "An ultra-luxury convertible representing the pinnacle of 1970s British craftsmanship and silent V8 power delivery.",
    price: "₹125,50,000",
    bids: 7,
    timeLeft: "1d 14h",
    location: "London, England",
    engine: "6.7L V8",
    transmission: "3-Speed Automatic",
    mileage: "52,800 miles",
    condition: "Pristine",
    origin: "UK",
    topSpeed: "120 mph",
    bodyStyle: "Convertible",
    history: "The Corniche was Rolls-Royce's ultimate convertible statement, combining open-air luxury with silent V8 performance. This 1972 example represents the early generation with exceptional preservation.",
    highlights: [
      "Legendary 6.7L V8 engine",
      "Seamless automatic transmission",
      "Ultimate luxury convertible",
      "Hand-crafted British construction",
      "Iconic design proportions",
      "Investment-grade rarity"
    ],
    paperwork: "Includes complete Rolls-Royce documentation, service history, and authenticity certificate."
  },
  "rr-3": {
    name: "Rolls-Royce Shadow",
    brand: "Rolls-Royce",
    year: 1980,
    image: "/assets/Brands/RR-collections/Silver-Shadow.jpg",
    description: "An executive saloon combining ultimate luxury, presence, and the legendary Rolls-Royce engineering philosophy.",
    price: "₹98,40,000",
    bids: 4,
    timeLeft: "3d 2h",
    location: "Manchester, England",
    engine: "6.7L V8",
    transmission: "3-Speed Automatic",
    mileage: "68,500 miles",
    condition: "Excellent",
    origin: "UK",
    topSpeed: "120 mph",
    bodyStyle: "Sedan",
    history: "The Shadow was Rolls-Royce's ultimate executive statement. This 1980 example showcases the refined engineering and hand-crafted appointments that made Rolls-Royce legendary.",
    highlights: [
      "Silken 6.7L V8 engine",
      "Seamless power delivery",
      "Ultra-luxury interior appointments",
      "Hand-made craftsmanship",
      "Commanding road presence",
      "Strong investment protection"
    ],
    paperwork: "Full service history, original documentation, and Rolls-Royce Heritage verification."
  },
  "rr-4": {
    name: "Rolls-Royce Spur",
    brand: "Rolls-Royce",
    year: 1985,
    image: "/assets/Brands/RR-collections/Silver-spur.jpg",
    description: "A modernized Rolls-Royce combining contemporary technology with timeless luxury and commanding presence.",
    price: "₹92,15,000",
    bids: 3,
    timeLeft: "3d 18h",
    location: "Edinburgh, Scotland",
    engine: "6.7L V8",
    transmission: "3-Speed Automatic",
    mileage: "71,200 miles",
    condition: "Excellent",
    origin: "UK",
    topSpeed: "120 mph",
    bodyStyle: "Sedan",
    history: "The Spur represents the evolution of Rolls-Royce executive luxury into the modern era. This 1985 example showcases updated engineering while retaining the legendary Rolls-Royce character.",
    highlights: [
      "Advanced 6.7L V8 engine",
      "Modern suspension technology",
      "Contemporary luxury interior",
      "Rolls-Royce prestige",
      "Executive transportation excellence",
      "Collector appreciation growing"
    ],
    paperwork: "Service records, technical updates, and luxury documentation included."
  },
  "rr-5": {
    name: "Rolls-Royce Silver Seraph",
    brand: "Rolls-Royce",
    year: 1998,
    image: "/assets/Brands/RR-collections/Silver Seraph.jpg",
    description: "A modern Rolls-Royce combining BMW engineering platform with iconic Rolls-Royce design language and ultra-luxury appointments.",
    price: "₹85,50,000",
    bids: 2,
    timeLeft: "4d 7h",
    location: "Vienna, Austria",
    engine: "5.4L V12",
    transmission: "5-Speed Automatic",
    mileage: "43,600 miles",
    condition: "Pristine",
    origin: "UK",
    topSpeed: "130 mph",
    bodyStyle: "Sedan",
    history: "The Silver Seraph represented Rolls-Royce's transition into the modern era with BMW engineering. This 1998 example showcases contemporary technology wrapped in legendary Rolls-Royce luxury.",
    highlights: [
      "Advanced 5.4L V12 engine",
      "Modern automatic transmission",
      "Contemporary luxury interior",
      "Rolls-Royce design heritage",
      "BMW engineering excellence",
      "Collectible modern classic"
    ],
    paperwork: "Complete service records, original documentation, and high-end appraisal included."
  },
  // Volkswagen Collection
  "vw-1": {
    name: "Volkswagen Dasher",
    brand: "Volkswagen",
    year: 1975,
    image: "/assets/Brands/Volkswagen-collections/Volkswagen-dasher.jpg",
    description: "A practical European compact sedan from Volkswagen's practical design philosophy with reliable engineering.",
    price: "₹16,80,000",
    bids: 1,
    timeLeft: "5d 4h",
    location: "Hannover, Germany",
    engine: "1.5L I4",
    transmission: "4-Speed Manual",
    mileage: "78,300 km",
    condition: "Good",
    origin: "Germany",
    topSpeed: "110 mph",
    bodyStyle: "Sedan",
    history: "The Dasher was VW's compact sedan offering practical transportation with Volkswagen reliability. This 1975 example showcases the straightforward engineering that made VW respected worldwide.",
    highlights: [
      "Reliable 1.5L engine",
      "Manual transmission practicality",
      "Simple, effective design",
      "VW build quality",
      "Easy maintenance access",
      "Classic European value"
    ],
    paperwork: "Service history, registration documents, and maintenance records included."
  },
  "vw-2": {
    name: "Volkswagen K70",
    brand: "Volkswagen",
    year: 1972,
    image: "/assets/Brands/Volkswagen-collections/Volkswagen-k70.jpg",
    description: "An innovative compact car representing Volkswagen's departure from the Beetle with forward-engine design and contemporary features.",
    price: "₹18,50,000",
    bids: 2,
    timeLeft: "4d 10h",
    location: "Wolfsburg, Germany",
    engine: "1.6L I4",
    transmission: "4-Speed Manual",
    mileage: "64,200 km",
    condition: "Excellent",
    origin: "Germany",
    topSpeed: "118 mph",
    bodyStyle: "Sedan",
    history: "The K70 was VW's bold step away from the Beetle into modern sedan styling. This 1972 example showcases VW's engineering ambition and contemporary European sedan design.",
    highlights: [
      "Responsive 1.6L engine",
      "Manual transmission engagement",
      "Innovative design for period",
      "Forward-engine configuration",
      "VW reliability platform",
      "Growing enthusiast interest"
    ],
    paperwork: "Original documentation, service records, and restoration notes included."
  },
  "vw-3": {
    name: "Volkswagen Type 4",
    brand: "Volkswagen",
    year: 1970,
    image: "/assets/Brands/Volkswagen-collections/Volkswagen-type-4.jpg",
    description: "A larger Volkswagen combining practicality with more spacious proportions and air-cooled flat-four simplicity.",
    price: "₹14,75,000",
    bids: 1,
    timeLeft: "5d 6h",
    location: "Leipzig, Germany",
    engine: "1.7L Air-cooled Flat-4",
    transmission: "3-Speed Automatic",
    mileage: "82,100 km",
    condition: "Good",
    origin: "Germany",
    topSpeed: "112 mph",
    bodyStyle: "Sedan",
    history: "The Type 4 was VW's larger sedan offering more cabin space with the familiar air-cooled reliability. This 1970 example showcases practical European family transportation.",
    highlights: [
      "Reliable air-cooled flat-four",
      "Spacious sedan proportions",
      "Automatic transmission smoothness",
      "Simple engineering",
      "VW family transportation heritage",
      "Period charm preservation"
    ],
    paperwork: "Service records, registration documents, and maintenance history included."
  },
  "vw-4": {
    name: "Volkswagen SP2",
    brand: "Volkswagen",
    year: 1973,
    image: "/assets/Brands/Volkswagen-collections/VW-SP2_3.jpg",
    description: "A Brazilian-market sports car combining Beetle underpinnings with nimble handling and distinctive fiberglass body styling.",
    price: "₹22,40,000",
    bids: 3,
    timeLeft: "3d 21h",
    location: "São Paulo, Brazil",
    engine: "1.6L Air-cooled Flat-4",
    transmission: "4-Speed Manual",
    mileage: "58,600 km",
    condition: "Excellent",
    origin: "Brazil",
    topSpeed: "115 mph",
    bodyStyle: "Sports Coupe",
    history: "The SP2 was a unique Brazilian interpretation of sports car design using Beetle underpinnings with custom fiberglass bodywork. This 1973 example is an increasingly collected piece of automotive history.",
    highlights: [
      "Reliable air-cooled flat-four",
      "Manual transmission engagement",
      "Distinctive fiberglass body",
      "Nimble handling characteristics",
      "Unique market history",
      "Collector interest rising"
    ],
    paperwork: "Brazilian registration, service records, and restoration documentation included."
  }
};

const PART_VIEWPORTS = [
  { label: "Front", position: "50% 42%" },
  { label: "Cabin", position: "50% 32%" },
  { label: "Wheels", position: "50% 78%" },
  { label: "Side", position: "26% 52%" },
  { label: "Rear", position: "78% 52%" }
];

export default function CarDetailPage() {
  const { id } = useParams();
  const [car, setCar] = useState<Car | null>(null);
  const [relatedCars, setRelatedCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [dealerInfo, setDealerInfo] = useState({
    name: "Vintage Classics Ltd.",
    phone: "+91 555 123-4567",
    email: "classics@vintage.com",
    location: "Mumbai, Kalwa, IN"
  });

  // Inquiry Modal State
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [inquiryType, setInquiryType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCertifiedModalOpen, setIsCertifiedModalOpen] = useState(false);
  const [isInquiriesListModalOpen, setIsInquiriesListModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    message: "Interested in this car"
  });

  const handleInquiryClick = (type: string) => {
    setInquiryType(type);
    setIsInquiryModalOpen(true);
    setSubmitSuccess(false);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!car) return;

    setIsSubmitting(true);
    try {
      await api.inquiries.create({
        carId: car.id,
        carName: car.name,
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        message: formData.message,
        type: inquiryType
      });
      setSubmitSuccess(true);
      
      // Increment inquiry count locally
      setCar(prev => prev ? { ...prev, commentsCount: (prev.commentsCount || 0) + 1 } : null);

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        city: "",
        message: "Interested in this car"
      });
    } catch (error) {
      console.error("Error submitting inquiry:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSave = () => {
    setIsSaved(!isSaved);
    setCar(prev => {
      if (!prev) return null;
      return {
        ...prev,
        savedCount: isSaved ? (prev.savedCount || 1) - 1 : (prev.savedCount || 0) + 1
      };
    });
  };

  useEffect(() => {
    const fetchCar = async () => {
      if (!id) return;
      try {
        let data: any = null;
        try {
          data = await api.cars.getById(id);
        } catch (e) {
          if (MOCK_CARS[id]) {
            data = MOCK_CARS[id];
          }
        }

        if (data) {
          const modelSlug = toFileSlug(data.name || id || "model");
          const collectionFolder = getCollectionFolder(data.brand || "", data.image || "");
          const autoThumbnails = Array.from({ length: 4 }, (_, index) =>
            `/assets/Brands/${collectionFolder}/${modelSlug}-example-${index + 1}.png`
          );

          const manualGallery = Array.isArray(data.gallery)
            ? data.gallery.filter((img: string) => Boolean(img) && img !== data.image).slice(0, 4)
            : [];

          const gallery = [
            data.image,
            ...(manualGallery.length > 0 ? manualGallery : autoThumbnails)
          ];
          
          const carData = { 
            id: id, 
            ...data,
            gallery,
            specs: data.specs || {
              engine: data.engine || "N/A",
              origin: data.origin || "N/A",
              transmission: data.transmission || "N/A",
              topSpeed: data.topSpeed || "N/A"
            },
            price: data.price || "₹2,34,000",
            bids: data.bids || 4,
            timeLeft: data.timeLeft || "1d 2h 32m",
            location: data.location || "Italy",
            reserveMet: data.reserveMet ?? false,
            endingTime: data.endingTime || "13 March, 23:35",
            commentsCount: data.commentsCount || 0,
            savedCount: data.savedCount || 29,
            highlights: data.highlights || [
              "Original matching numbers engine",
              "Comprehensive service history from new",
              "Recent professional detailing and ceramic coating",
              "Rare factory color combination",
              "Fully functional period-correct electronics"
            ],
            paperwork: data.paperwork || "The car comes with a thick file of invoices dating back to the late 1980s, original owner's manual, and a stamped service book. It has a valid registration and recent technical inspection certificate."
          } as Car;
          
          setCar(carData);

          // Get related cars (same brand or similar era)
          const related = Object.entries(MOCK_CARS)
            .filter(([key, c]) => key !== id && (c.brand === data.brand || Math.abs(c.year - data.year) < 10))
            .slice(0, 3)
            .map(([key, c]) => ({ id: key, ...c }));
          setRelatedCars(related);
        }
      } catch (error) {
        console.error("Error fetching car details:", error);
      } finally {
        setLoading(false);
      }
    };
    const fetchDealer = async () => {
      try {
        const dealerData = await api.dealer.getInfo();
        if (dealerData) {
          setDealerInfo(dealerData);
        }
      } catch (error) {
        console.error("Error fetching dealer info:", error);
      }
    };

    fetchCar();
    fetchDealer();
  }, [id]);

  const nextImage = () => {
    if (car?.gallery) {
      setCurrentImageIndex((prev) => (prev + 1) % car.gallery!.length);
    }
  };

  const prevImage = () => {
    if (car?.gallery) {
      setCurrentImageIndex((prev) => (prev - 1 + car.gallery!.length) % car.gallery!.length);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh] bg-zinc-950">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-white p-4">
        <h1 className="text-4xl font-serif mb-4">Car Not Found</h1>
        <Link to="/cars" className="text-amber-500 hover:underline flex items-center">
          <ArrowLeft className="mr-2 w-5 h-5" /> Back to Collection
        </Link>
      </div>
    );
  }

  const hasSingleSourceGallery = !!car.gallery && car.gallery.length > 1 && new Set(car.gallery).size === 1;
  const getPartViewport = (index: number) => PART_VIEWPORTS[index % PART_VIEWPORTS.length];

  return (
    <div className="bg-zinc-950 min-h-screen pb-24 font-sans text-zinc-100">
      {/* Top Navigation Bar */}
      <div className="bg-zinc-900/50 backdrop-blur-md py-4 px-6 sticky top-0 z-50 border-b border-white/5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/cars" className="flex items-center text-zinc-400 hover:text-gold transition-colors text-sm font-medium">
            <ArrowLeft className="mr-2 w-4 h-4" /> Back to Collection
          </Link>
          <div className="flex items-center space-x-2">
            <span className="text-gold text-xs uppercase tracking-widest font-bold">{car.brand}</span>
            <span className="text-white font-serif font-bold">{car.name}</span>
          </div>
          <div className="w-20"></div> {/* Spacer */}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Image Slider */}
          <div className="lg:col-span-8 space-y-4">
            <div className="relative aspect-[16/10] bg-zinc-900 rounded-3xl overflow-hidden group shadow-2xl border border-white/5">
              <img
                src={car.gallery?.[currentImageIndex] || car.image}
                alt={car.name}
                className="w-full h-full object-cover"
                style={{ objectPosition: hasSingleSourceGallery ? getPartViewport(currentImageIndex).position : "center" }}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  // Fallback to brand image if collection image fails to load
                  if (img.src !== car.image) {
                    img.src = car.image;
                  }
                }}
              />
              
              {/* Navigation Arrows */}
              <button 
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 backdrop-blur-md text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-black/50"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 backdrop-blur-md text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-black/50"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Image Counter */}
              <div className="absolute bottom-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-md text-white rounded-xl flex items-center space-x-2 text-sm font-bold">
                <Camera className="w-4 h-4" />
                <span>{car.gallery?.length || 1}</span>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex space-x-4 overflow-x-auto pb-2 custom-scrollbar">
              {car.gallery?.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`relative flex-shrink-0 w-24 aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all ${currentImageIndex === idx ? 'border-gold scale-105' : 'border-transparent opacity-40 hover:opacity-100'}`}
                >
                  <img 
                    src={img} 
                    className="w-full h-full object-cover" 
                    style={{ objectPosition: hasSingleSourceGallery ? getPartViewport(idx).position : "center" }}
                    alt={`Thumb ${idx}`} 
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const imgEl = e.target as HTMLImageElement;
                      if (imgEl.src !== car.image) {
                        imgEl.src = car.image;
                      }
                    }}
                  />
                  {hasSingleSourceGallery && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-black/70 text-[9px] uppercase tracking-wider font-bold text-white">
                      {getPartViewport(idx).label}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Bidding Card */}
          <div className="lg:col-span-4">
            <div className="bg-zinc-900 rounded-[2rem] p-8 shadow-2xl border border-white/5 sticky top-24">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-zinc-500 text-xs font-black uppercase tracking-widest">Estimated Value</span>
                    <span className="px-3 py-1 bg-zinc-800 text-gold text-[10px] font-bold rounded-full border border-gold/20">
                      {car.reserveMet ? 'Reserve Met' : 'Reserve Not Met'}
                    </span>
                  </div>
                  <div className="text-5xl font-black text-white tracking-tight">{car.price}</div>
                </div>

                <div className="flex items-center space-x-3 text-zinc-400 font-medium">
                  <div className="w-3 h-3 bg-gold rounded-full animate-pulse"></div>
                  <span>{car.timeLeft}</span>
                  <span className="text-zinc-700">•</span>
                  <span className="text-sm">Ending {car.endingTime}</span>
                </div>

                <div className="pt-4 space-y-3">
                  <button 
                    onClick={() => handleInquiryClick("Price Request")}
                    className="w-full py-4 bg-gold hover:bg-gold-light text-zinc-950 rounded-2xl font-black text-lg transition-all shadow-lg shadow-gold/20 transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    REQUEST PRICE
                  </button>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleInquiryClick("Contact Dealer")}
                      className="py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-gold border border-gold/30 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Phone size={16} />
                      CONTACT
                    </button>
                    <button 
                      onClick={() => handleInquiryClick("Test Drive")}
                      className="py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-gold border border-gold/30 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Calendar size={16} />
                      TEST DRIVE
                    </button>
                  </div>

                  <button 
                    onClick={() => handleInquiryClick("General Inquiry")}
                    className="w-full py-3 bg-transparent hover:bg-gold/10 text-gold border border-gold/50 rounded-xl font-bold transition-all"
                  >
                    SEND INQUIRY
                  </button>
                </div>

                <div className="bg-zinc-800/30 rounded-2xl p-6 border border-white/5">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 bg-zinc-800 rounded-xl shadow-sm">
                      <Info className="w-6 h-6 text-gold" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-1">{dealerInfo.name}</h4>
                      <p className="text-xs text-zinc-500 leading-relaxed">
                        Our specialists at {dealerInfo.location} are available to assist with your inquiry. <span className="text-gold font-bold cursor-pointer hover:underline">Learn more</span>
                      </p>
                      <div className="mt-2 flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                          <Phone size={10} className="text-gold" />
                          <span>{dealerInfo.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                          <Globe size={10} className="text-gold" />
                          <span>{dealerInfo.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div 
                    onClick={() => setIsCertifiedModalOpen(true)}
                    className="flex items-center space-x-2 text-zinc-500 hover:text-gold cursor-pointer transition-colors"
                  >
                    <Star className="w-4 h-4" />
                    <span className="text-xs font-bold underline">Certified Classic</span>
                  </div>
                  <div 
                    onClick={() => setIsInquiriesListModalOpen(true)}
                    className="flex items-center space-x-2 text-zinc-500 hover:text-gold cursor-pointer transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-xs font-bold underline">{car.commentsCount} Inquiries</span>
                  </div>
                  <div 
                    onClick={toggleSave}
                    className={`flex items-center space-x-2 transition-colors cursor-pointer ${isSaved ? 'text-amber-500' : 'text-zinc-500 hover:text-gold'}`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-amber-500' : ''}`} />
                    <span className="text-xs font-bold underline">{car.savedCount} Saved</span>
                  </div>
                </div>

                <div className="flex items-center justify-center space-x-3 pt-4">
                  <span className="text-white font-bold underline">Excellent</span>
                  <div className="flex space-x-0.5">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="w-5 h-5 bg-[#00B67A] flex items-center justify-center">
                        <Star className="w-3 h-3 text-white fill-white" />
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center space-x-1 text-white font-bold">
                    <Star className="w-4 h-4 fill-white" />
                    <span>Trustpilot</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-16">
            {/* Description Section */}
            <section>
              <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-zinc-900 rounded-2xl shadow-sm border border-white/5">
                  <Info className="w-6 h-6 text-gold" />
                </div>
                <h2 className="text-3xl font-serif font-bold text-white">The Story</h2>
              </div>
              <div className="bg-zinc-900/50 rounded-3xl p-8 border border-white/5">
                <p className="text-zinc-400 leading-relaxed text-lg">
                  {car.description}
                </p>
              </div>
            </section>

            {/* Highlights */}
            <section>
              <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-zinc-900 rounded-2xl shadow-sm border border-white/5">
                  <Zap className="w-6 h-6 text-gold" />
                </div>
                <h2 className="text-3xl font-serif font-bold text-white">Highlights</h2>
              </div>
              <div className="bg-zinc-900/50 rounded-3xl p-8 border border-white/5">
                <ul className="space-y-4">
                  {car.highlights?.map((h, i) => (
                    <li key={i} className="flex items-start space-x-4">
                      <div className="mt-1.5 w-1.5 h-1.5 bg-gold rounded-full flex-shrink-0"></div>
                      <span className="text-zinc-300 leading-relaxed">{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* History and Paperwork */}
            <section>
              <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-zinc-900 rounded-2xl shadow-sm border border-white/5">
                  <History className="w-6 h-6 text-gold" />
                </div>
                <h2 className="text-3xl font-serif font-bold text-white">History and Paperwork</h2>
              </div>
              <div className="bg-zinc-900/50 rounded-3xl p-8 border border-white/5 space-y-6">
                <p className="text-zinc-400 leading-relaxed">
                  {car.history}
                </p>
                <div className="p-6 bg-zinc-800/50 rounded-2xl border border-white/5 italic text-zinc-500 text-sm">
                  {car.paperwork}
                </div>
              </div>
            </section>

            {/* Gallery Grid */}
            <section>
              <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-zinc-900 rounded-2xl shadow-sm border border-white/5">
                  <Camera className="w-6 h-6 text-gold" />
                </div>
                <h2 className="text-3xl font-serif font-bold text-white">Full Gallery</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {car.gallery?.map((img, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    className="aspect-[4/3] rounded-2xl overflow-hidden shadow-sm cursor-pointer border border-white/5"
                    onClick={() => setCurrentImageIndex(i)}
                  >
                    <img 
                      src={img} 
                      className="w-full h-full object-cover" 
                      style={{ objectPosition: hasSingleSourceGallery ? getPartViewport(i).position : "center" }}
                      alt={`Gallery ${i}`} 
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const imgEl = e.target as HTMLImageElement;
                        if (imgEl.src !== car.image) {
                          imgEl.src = car.image;
                        }
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar Specs (Repurposed) */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-zinc-900 rounded-3xl p-8 shadow-2xl border border-white/5">
              <h3 className="text-xl font-serif font-bold text-white mb-8 border-b border-white/5 pb-4 tracking-widest uppercase">Technical Specifications</h3>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-zinc-800 p-2 rounded-lg">
                    <Tag className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Brand</p>
                    <p className="text-white font-bold">{car.brand}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-zinc-800 p-2 rounded-lg">
                    <Car className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Model</p>
                    <p className="text-white font-bold">{car.name}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-zinc-800 p-2 rounded-lg">
                    <Zap className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Engine</p>
                    <p className="text-white font-bold">{car.specs?.engine}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-zinc-800 p-2 rounded-lg">
                    <Zap className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Top Speed</p>
                    <p className="text-white font-bold">{car.specs?.topSpeed}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-zinc-800 p-2 rounded-lg">
                    <Globe className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Origin</p>
                    <p className="text-white font-bold">{car.specs?.origin}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-zinc-800 p-2 rounded-lg">
                    <Settings className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Transmission</p>
                    <p className="text-white font-bold">{car.specs?.transmission}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-zinc-800 p-2 rounded-lg">
                    <Calendar className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Production Year</p>
                    <p className="text-white font-bold">{car.year}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Cars Section */}
        {relatedCars.length > 0 && (
          <div className="mt-24">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-4xl font-serif font-bold text-white">Related Classics</h2>
              <Link to="/cars" className="text-gold font-bold uppercase tracking-widest text-xs hover:text-gold-light transition-colors">
                View All Inventory
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedCars.map((rc) => (
                <motion.div
                  key={rc.id}
                  whileHover={{ y: -10 }}
                  className="group bg-zinc-900 rounded-3xl overflow-hidden border border-white/5 hover:border-gold/30 transition-all duration-500"
                >
                  <Link to={`/cars/${rc.id}`}>
                    <div className="aspect-[16/10] overflow-hidden">
                      <img 
                        src={rc.image} 
                        alt={rc.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          // For related cars, use a generic brand image if collection image fails
                          if (img.src.includes('collections')) {
                            img.src = `/assets/Brands/bg.webp`;
                          }
                        }}
                      />
                    </div>
                    <div className="p-6">
                      <div className="text-gold text-[10px] font-black uppercase tracking-widest mb-1">{rc.brand}</div>
                      <h3 className="text-xl font-serif font-bold text-white mb-4 group-hover:text-gold transition-colors">{rc.name}</h3>
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <span className="text-lg font-bold text-white">{rc.price}</span>
                        <span className="text-gold text-xs font-bold uppercase tracking-widest">Details</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Inquiry Modal */}
      <AnimatePresence>
        {isInquiryModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsInquiryModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-zinc-900 border border-gold/20 rounded-[2.5rem] overflow-hidden shadow-2xl"
            >
              {/* Modal Header */}
              <div className="bg-zinc-800/50 p-8 border-b border-white/5 relative">
                <button 
                  onClick={() => setIsInquiryModalOpen(false)}
                  className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
                <div className="text-gold text-xs font-black uppercase tracking-widest mb-2">{inquiryType}</div>
                <h2 className="text-3xl font-serif font-bold text-white">Inquire About</h2>
                <div className="text-zinc-400 font-medium mt-1">{car.brand} {car.name} <span className="text-zinc-600 text-sm ml-2">ID: {car.id}</span></div>
              </div>

              {/* Modal Body */}
              <div className="p-8">
                {submitSuccess ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-8"
                  >
                    <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 size={40} className="text-gold" />
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-white mb-4">Inquiry Sent!</h3>
                    <p className="text-zinc-400 leading-relaxed">
                      Your inquiry has been sent to the dealer. We will contact you soon.
                    </p>
                    <button 
                      onClick={() => setIsInquiryModalOpen(false)}
                      className="mt-8 px-8 py-3 bg-gold text-zinc-950 font-bold rounded-xl hover:bg-gold-light transition-colors"
                    >
                      Close
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleInquirySubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                          <input 
                            required
                            type="text"
                            placeholder="John Doe"
                            value={formData.fullName}
                            onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                            className="w-full bg-zinc-800 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-zinc-600 focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all outline-none"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Email Address</label>
                        <div className="relative">
                          <Send className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                          <input 
                            required
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full bg-zinc-800 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-zinc-600 focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                          <input 
                            required
                            type="tel"
                            placeholder="+1 (555) 000-0000"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            className="w-full bg-zinc-800 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-zinc-600 focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all outline-none"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">City</label>
                        <div className="relative">
                          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                          <input 
                            required
                            type="text"
                            placeholder="New York"
                            value={formData.city}
                            onChange={(e) => setFormData({...formData, city: e.target.value})}
                            className="w-full bg-zinc-800 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-zinc-600 focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Message</label>
                      <textarea 
                        required
                        rows={3}
                        placeholder="I'm interested in this car..."
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        className="w-full bg-zinc-800 border border-white/5 rounded-xl py-3 px-4 text-white placeholder:text-zinc-600 focus:border-gold/50 focus:ring-1 focus:ring-gold/50 transition-all outline-none resize-none"
                      />
                    </div>

                    <button 
                      disabled={isSubmitting}
                      type="submit"
                      className="w-full py-4 bg-gold hover:bg-gold-light text-zinc-950 font-black rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                    >
                      {isSubmitting ? (
                        <div className="w-6 h-6 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>SUBMIT INQUIRY</>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Certified Classic Modal */}
      <AnimatePresence>
        {isCertifiedModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCertifiedModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-zinc-900 border border-gold/20 rounded-[2.5rem] p-8 shadow-2xl"
            >
              <button 
                onClick={() => setIsCertifiedModalOpen(false)}
                className="absolute top-6 right-6 text-zinc-500 hover:text-white"
              >
                <X size={24} />
              </button>
              <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mb-6">
                <Star size={32} className="text-gold" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-white mb-4">Certified Classic</h2>
              <p className="text-zinc-400 leading-relaxed mb-6">
                This vehicle has passed our rigorous 150-point inspection process. Our certification ensures:
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "Verified matching numbers",
                  "Authenticity of all major components",
                  "Comprehensive mechanical inspection",
                  "Structural integrity verification",
                  "Detailed provenance research"
                ].map((item, i) => (
                  <li key={i} className="flex items-center text-zinc-300">
                    <CheckCircle2 size={16} className="text-gold mr-3" />
                    {item}
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => setIsCertifiedModalOpen(false)}
                className="w-full py-4 bg-gold text-zinc-950 font-black rounded-xl hover:bg-gold-light transition-colors"
              >
                GOT IT
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Inquiries List Modal */}
      <AnimatePresence>
        {isInquiriesListModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsInquiriesListModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-zinc-900 border border-gold/20 rounded-[2.5rem] p-8 shadow-2xl"
            >
              <button 
                onClick={() => setIsInquiriesListModalOpen(false)}
                className="absolute top-6 right-6 text-zinc-500 hover:text-white"
              >
                <X size={24} />
              </button>
              <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mb-6">
                <MessageSquare size={32} className="text-gold" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-white mb-4">Recent Activity</h2>
              <div className="space-y-4 mb-8">
                <div className="p-4 bg-zinc-800/50 rounded-2xl border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white font-bold">Total Inquiries</span>
                    <span className="text-gold font-black">{car.commentsCount}</span>
                  </div>
                  <p className="text-xs text-zinc-500">High interest level for this specific model.</p>
                </div>
                <div className="space-y-3">
                  {[
                    { user: "A. Thompson", time: "2 hours ago", type: "Price Request" },
                    { user: "M. Rossi", time: "5 hours ago", type: "General Inquiry" },
                    { user: "S. Chen", time: "Yesterday", type: "Test Drive" }
                  ].map((inq, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border-b border-white/5">
                      <div>
                        <div className="text-sm font-bold text-white">{inq.user}</div>
                        <div className="text-[10px] text-zinc-500 uppercase tracking-widest">{inq.type}</div>
                      </div>
                      <div className="text-[10px] text-zinc-400">{inq.time}</div>
                    </div>
                  ))}
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsInquiriesListModalOpen(false);
                  handleInquiryClick("General Inquiry");
                }}
                className="w-full py-4 bg-gold text-zinc-950 font-black rounded-xl hover:bg-gold-light transition-colors"
              >
                ADD YOUR INQUIRY
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

