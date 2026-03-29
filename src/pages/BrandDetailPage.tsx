import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Search } from "lucide-react";
import { api } from "../lib/api";

interface CollectionCar {
  id: string;
  name: string;
  brand: string;
  year: number;
  image: string;
  price: string;
  engine: string;
  transmission: string;
  location: string;
  generation?: string;
  era?: string;
}

const BRAND_THEMES: Record<string, { subtitle: string; heroImage: string }> = {
  "ford": {
    subtitle: "From first-generation muscle to Mustang II icons, a timeline collection from 1970 to 1978.",
    heroImage: "/assets/Brands/Ford-collections/1970-Mustang.jpg"
  },
  "rolls-royce": {
    subtitle: "Coachbuilt elegance, silent V8 power, and handcrafted British prestige.",
    heroImage: "/assets/Brands/b-rr.jpg"
  },
  "porsche": {
    subtitle: "Air-cooled legends and motorsport DNA distilled into timeless silhouettes.",
    heroImage: "/assets/Brands/b-porche.avif"
  },
  "dodge-kingsway": {
    subtitle: "Post-war American touring style with chrome-rich character and road presence.",
    heroImage: "/assets/Brands/b-Dodge-Kingsway.jpg"
  },
  "jaguar": {
    subtitle: "Grace, pace, and heritage-driven grand touring craftsmanship.",
    heroImage: "/assets/Brands/b-jaguar.jpg"
  },
  "mercedes-benz": {
    subtitle: "Precision engineering lineage from early supercars to luxury benchmarks.",
    heroImage: "/assets/Brands/b-mercedes-benz.webp"
  },
  "honda": {
    subtitle: "Reliable innovation and compact engineering excellence across eras.",
    heroImage: "/assets/Brands/b-honda.jpg"
  },
  "cadillac": {
    subtitle: "Bold American luxury with unmistakable design signatures.",
    heroImage: "/assets/Brands/b-Cadillac.jpg"
  },
  "chevrolet": {
    subtitle: "Performance heritage and design icons that shaped global car culture.",
    heroImage: "/assets/Brands/b-Chevrolet.jpg"
  },
  "volkswagen": {
    subtitle: "People-first engineering with enduring utility and charm.",
    heroImage: "/assets/Brands/b-Volkswagen.png"
  },
  "lancia": {
    subtitle: "Italian ingenuity and rally-bred spirit in collector-friendly forms.",
    heroImage: "/assets/Brands/b-Lancia.webp"
  },
  "contessa": {
    subtitle: "An Indian classic remembered for comfort, stature, and enduring nostalgia.",
    heroImage: "/assets/Brands/b-Contessa.jpg"
  },
  "ambassador": {
    subtitle: "A national icon of Indian roads with unmatched recognizability.",
    heroImage: "/assets/Brands/b-Ambassador.avif"
  },
  "premier-padmini": {
    subtitle: "Compact city legend with unmistakable period style and utility.",
    heroImage: "/assets/Brands/b-Premier-Padmini.jpeg"
  }
};

const MOCK_CARS_BY_BRAND: Record<string, CollectionCar[]> = {
  "ford": [
    {
      id: "ford-1970",
      name: "Mustang SportsRoof",
      brand: "Ford",
      year: 1970,
      image: "/assets/Brands/Ford-collections/1970-Mustang.jpg",
      price: "₹52,00,000",
      engine: "5.8L 351 Cleveland V8",
      transmission: "4-Speed Manual",
      location: "Dearborn, Michigan, USA",
      generation: "Gen 1",
      era: "1969-1970"
    },
    {
      id: "ford-1973",
      name: "Mustang Mach 1",
      brand: "Ford",
      year: 1973,
      image: "/assets/Brands/Ford-collections/1973-Mustang.jpg",
      price: "₹58,50,000",
      engine: "5.8L 351 Cleveland V8",
      transmission: "3-Speed Automatic",
      location: "San Jose, California, USA",
      generation: "Gen 1",
      era: "1971-1973"
    },
    {
      id: "ford-1977",
      name: "Mustang II Cobra II",
      brand: "Ford",
      year: 1977,
      image: "/assets/Brands/Ford-collections/1977-Mustang.jpg",
      price: "₹31,75,000",
      engine: "4.9L 302 Windsor V8",
      transmission: "4-Speed Manual",
      location: "Metuchen, New Jersey, USA",
      generation: "Gen 2",
      era: "1974-1978"
    },
    {
      id: "ford-1978",
      name: "Mustang II King Cobra",
      brand: "Ford",
      year: 1978,
      image: "/assets/Brands/Ford-collections/1978-Mustang.webp",
      price: "₹36,40,000",
      engine: "4.9L 302 Windsor V8",
      transmission: "3-Speed Automatic",
      location: "Dearborn, Michigan, USA",
      generation: "Gen 2",
      era: "1974-1978"
    }
  ],
  "rolls-royce": [
    {
      id: "rr-1",
      name: "Silver Cloud II",
      brand: "Rolls Royce",
      year: 1960,
      image: "/assets/Brands/b-rr.jpg",
      price: "₹89,25,000",
      engine: "6.2L V8",
      transmission: "Automatic",
      location: "London, UK",
      generation: "Cloud Series",
      era: "Post-War Luxury"
    },
    {
      id: "rr-2",
      name: "Rolls-Royce Corniche",
      brand: "Rolls-Royce",
      year: 1972,
      image: "/assets/Brands/RR-collections/Corniche.jpg",
      price: "₹125,50,000",
      engine: "6.7L V8",
      transmission: "3-Speed Automatic",
      location: "London, England",
      generation: "Corniche",
      era: "Convertible Luxury"
    },
    {
      id: "rr-3",
      name: "Rolls-Royce Shadow",
      brand: "Rolls-Royce",
      year: 1980,
      image: "/assets/Brands/RR-collections/Silver-Shadow.jpg",
      price: "₹98,40,000",
      engine: "6.7L V8",
      transmission: "3-Speed Automatic",
      location: "Manchester, England",
      generation: "Shadow Series",
      era: "Executive Luxury"
    },
    {
      id: "rr-4",
      name: "Rolls-Royce Spur",
      brand: "Rolls-Royce",
      year: 1985,
      image: "/assets/Brands/RR-collections/Silver-spur.jpg",
      price: "₹92,15,000",
      engine: "6.7L V8",
      transmission: "3-Speed Automatic",
      location: "Edinburgh, Scotland",
      generation: "Spur",
      era: "Modern Luxury"
    },
    {
      id: "rr-5",
      name: "Rolls-Royce Silver Seraph",
      brand: "Rolls-Royce",
      year: 1998,
      image: "/assets/Brands/RR-collections/Silver Seraph.jpg",
      price: "₹85,50,000",
      engine: "5.4L V12",
      transmission: "5-Speed Automatic",
      location: "Vienna, Austria",
      generation: "Silver Seraph",
      era: "Contemporary Luxury"
    }
  ],
  "porsche": [
    {
      id: "mock-5",
      name: "911 Carrera RS",
      brand: "Porsche",
      year: 1973,
      image: "/assets/Brands/b-porche.avif",
      price: "₹2,20,50,000",
      engine: "2.7L Flat-6 Air-cooled",
      transmission: "5-Speed Manual",
      location: "Stuttgart, Germany",
      generation: "911 Classic",
      era: "Homologation Legend"
    },
    {
      id: "porsche-2",
      name: "Porsche 356A",
      brand: "Porsche",
      year: 1958,
      image: "/assets/Brands/Porsche-collections/1948-porsche-356.avif",
      price: "₹65,30,000",
      engine: "1.6L Air-cooled Flat-4",
      transmission: "4-Speed Manual",
      location: "Stuttgart, Germany",
      generation: "356 Silver Age",
      era: "Origin Legend"
    },
    {
      id: "porsche-3",
      name: "Porsche Carrera GTS",
      brand: "Porsche",
      year: 1965,
      image: "/assets/Brands/Porsche-collections/1964-porsche-carrera-GTS.jpg",
      price: "₹78,50,000",
      engine: "2.0L Air-cooled Flat-6",
      transmission: "5-Speed Manual",
      location: "Grenoble, France",
      generation: "Competition",
      era: "Race Heritage"
    },
    {
      id: "porsche-4",
      name: "Porsche 911S",
      brand: "Porsche",
      year: 1970,
      image: "/assets/Brands/Porsche-collections/porsche-911.webp",
      price: "₹72,30,000",
      engine: "2.2L Air-cooled Flat-6",
      transmission: "5-Speed Manual",
      location: "Cologne, Germany",
      generation: "911 Golden Era",
      era: "Icon Evolution"
    },
    {
      id: "porsche-5",
      name: "Porsche 928S",
      brand: "Porsche",
      year: 1984,
      image: "/assets/Brands/Porsche-collections/porsche-928.webp",
      price: "₹54,75,000",
      engine: "4.7L V8",
      transmission: "4-Speed Manual",
      location: "Barcelona, Spain",
      generation: "Grand Tourer",
      era: "V8 Innovation"
    },
    {
      id: "porsche-6",
      name: "Porsche 944",
      brand: "Porsche",
      year: 1988,
      image: "/assets/Brands/Porsche-collections/porsche-944.jpg",
      price: "₹38,60,000",
      engine: "2.5L Turbocharged I4",
      transmission: "5-Speed Manual",
      location: "Amsterdam, Netherlands",
      generation: "Affordable Sports",
      era: "Turbo Evolution"
    }
  ],
  "dodge-kingsway": [
    {
      id: "dodge-1",
      name: "Kingsway Touring Sedan",
      brand: "Dodge Kingsway",
      year: 1954,
      image: "/assets/Brands/b-Dodge-Kingsway.jpg",
      price: "₹23,50,000",
      engine: "3.8L Inline-6",
      transmission: "3-Speed Manual",
      location: "Toronto, Canada",
      generation: "Post-War Export",
      era: "1950s Cruiser"
    },
    {
      id: "dodge-2",
      name: "Dodge Charger RT",
      brand: "Dodge",
      year: 1968,
      image: "/assets/Brands/Dodge-collections/1968-chager.webp",
      price: "₹54,90,000",
      engine: "7.0L 440 Magnum V8",
      transmission: "4-Speed Manual",
      location: "Nashville, Tennessee, USA",
      generation: "2nd Gen",
      era: "Muscle Car Peak"
    },
    {
      id: "dodge-3",
      name: "Dodge Challenger R/T",
      brand: "Dodge",
      year: 1970,
      image: "/assets/Brands/Dodge-collections/1970-Dodge-Challenger.webp",
      price: "₹62,85,000",
      engine: "7.2L 426 Hemi V8",
      transmission: "4-Speed Manual",
      location: "Mopar Headquarters, Michigan",
      generation: "1st Gen",
      era: "Hemi Legend"
    },
    {
      id: "dodge-4",
      name: "Dodge Challenger 426",
      brand: "Dodge",
      year: 1969,
      image: "/assets/Brands/Dodge-collections/1969-dodge-charger.jpg",
      price: "₹58,50,000",
      engine: "7.2L 426 Hemi V8",
      transmission: "3-Speed Automatic",
      location: "Detroit, Michigan, USA",
      generation: "1st Gen",
      era: "Muscle Icon"
    },
    {
      id: "dodge-5",
      name: "Dodge Charger",
      brand: "Dodge",
      year: 1971,
      image: "/assets/Brands/Dodge-collections/1970-Dodge-Challenger-RT-426-Hemi.webp",
      price: "₹41,20,000",
      engine: "6.0L 383 cu in V8",
      transmission: "3-Speed Automatic",
      location: "Syracuse, New York, USA",
      generation: "3rd Gen",
      era: "Muscle Evolution"
    }
  ],
  "jaguar": [
    {
      id: "mock-6",
      name: "E-Type Series 1",
      brand: "Jaguar",
      year: 1961,
      image: "/assets/Brands/b-jaguar.jpg",
      price: "₹89,25,000",
      engine: "3.8L Straight-6",
      transmission: "4-Speed Manual",
      location: "London, UK",
      generation: "Series 1",
      era: "1960s Icon"
    },
    {
      id: "jaguar-2",
      name: "Jaguar E-Type",
      brand: "Jaguar",
      year: 1963,
      image: "/assets/Brands/Jaguar-collections/1966-jaguar-f-type.jpg",
      price: "₹87,50,000",
      engine: "3.8L Inline-6",
      transmission: "4-Speed Manual",
      location: "Coventry, England",
      generation: "Series 1 Classic",
      era: "Golden Era"
    },
    {
      id: "jaguar-3",
      name: "Jaguar 420",
      brand: "Jaguar",
      year: 1967,
      image: "/assets/Brands/Jaguar-collections/1967-jaguar-420-g-mkx.jpg",
      price: "₹48,75,000",
      engine: "4.2L Inline-6",
      transmission: "4-Speed Manual",
      location: "London, England",
      generation: "XK Heritage",
      era: "Luxury Sport"
    },
    {
      id: "jaguar-4",
      name: "Jaguar XJS",
      brand: "Jaguar",
      year: 1985,
      image: "/assets/Brands/Jaguar-collections/1989-jaguar-xjs.avif",
      price: "₹58,20,000",
      engine: "5.3L V12",
      transmission: "3-Speed Automatic",
      location: "Sussex, England",
      generation: "HE V12",
      era: "Grand Touring"
    },
    {
      id: "jaguar-5",
      name: "Jaguar XK8",
      brand: "Jaguar",
      year: 1998,
      image: "/assets/Brands/Jaguar-collections/Jaguar-xk8.avif",
      price: "₹72,45,000",
      engine: "4.0L AJ-V8",
      transmission: "5-Speed Automatic",
      location: "Munich, Germany",
      generation: "Modern AJ-V8",
      era: "Contemporary Legend"
    }
  ],
  "mercedes-benz": [
    {
      id: "mb-1",
      name: "300SL Gullwing",
      brand: "Mercedes Benz",
      year: 1955,
      image: "/assets/Brands/b-mercedes-benz.webp",
      price: "₹10,80,00,000",
      engine: "3.0L I6",
      transmission: "Manual",
      location: "Stuttgart, Germany",
      generation: "W198",
      era: "1950s Supercar"
    },
    {
      id: "mercedes-2",
      name: "Mercedes-Benz 380 SL",
      brand: "Mercedes-Benz",
      year: 1982,
      image: "/assets/Brands/Mercedes-collections/mercedes-380sl.jpg",
      price: "₹68,50,000",
      engine: "3.8L V8",
      transmission: "4-Speed Automatic",
      location: "Stuttgart, Germany",
      generation: "R107 Evolution",
      era: "Roadster Heritage"
    },
    {
      id: "mercedes-3",
      name: "Mercedes-Benz R107",
      brand: "Mercedes-Benz",
      year: 1975,
      image: "/assets/Brands/Mercedes-collections/mercedes-r107.jpg",
      price: "₹62,40,000",
      engine: "4.5L V8",
      transmission: "3-Speed Automatic",
      location: "Munich, Germany",
      generation: "Classic SL",
      era: "Legendary Roadster"
    },
    {
      id: "mercedes-4",
      name: "Mercedes-Benz W123",
      brand: "Mercedes-Benz",
      year: 1979,
      image: "/assets/Brands/Mercedes-collections/mercedes-w123.jpg",
      price: "₹18,20,000",
      engine: "2.0L Diesel I4",
      transmission: "4-Speed Automatic",
      location: "Berlin, Germany",
      generation: "W123 Taxi",
      era: "Immortal Durability"
    },
    {
      id: "mercedes-5",
      name: "Mercedes-Benz W201",
      brand: "Mercedes-Benz",
      year: 1988,
      image: "/assets/Brands/Mercedes-collections/mercedes-w201.jpg",
      price: "₹22,50,000",
      engine: "2.3L I4",
      transmission: "5-Speed Manual",
      location: "Frankfurt, Germany",
      generation: "Baby Benz",
      era: "Compact Luxury"
    }
  ],
  "honda": [
    {
      id: "honda-1",
      name: "Civic RS Classic",
      brand: "Honda",
      year: 1978,
      image: "/assets/Brands/b-honda.jpg",
      price: "₹14,60,000",
      engine: "1.5L SOHC I4",
      transmission: "5-Speed Manual",
      location: "Osaka, Japan",
      generation: "Civic Gen 1",
      era: "Late 1970s"
    },
    {
      id: "honda-2",
      name: "Honda Domani",
      brand: "Honda",
      year: 1995,
      image: "/assets/Brands/Honda-collections/domani.jpg",
      price: "₹12,50,000",
      engine: "1.6L SOHC I4",
      transmission: "5-Speed Manual",
      location: "Tokyo, Japan",
      generation: "Civic-Derived",
      era: "Japan Market"
    },
    {
      id: "honda-3",
      name: "Honda CR-X Si",
      brand: "Honda",
      year: 1987,
      image: "/assets/Brands/Honda-collections/Honda_CR-X_1987.jpg",
      price: "₹18,75,000",
      engine: "1.5L SOHC I4",
      transmission: "5-Speed Manual",
      location: "Los Angeles, California, USA",
      generation: "2nd Gen",
      era: "Sports Coupe"
    },
    {
      id: "honda-4",
      name: "Honda NSX",
      brand: "Honda",
      year: 2000,
      image: "/assets/Brands/Honda-collections/Honda-NSX.webp",
      price: "₹95,20,000",
      engine: "3.2L DOHC V6 VTEC",
      transmission: "5-Speed Manual",
      location: "Stuttgart, Germany",
      generation: "Supercar Legend",
      era: "Aluminum Revolution"
    },
    {
      id: "honda-5",
      name: "Honda Civic CVCC",
      brand: "Honda",
      year: 1973,
      image: "/assets/Brands/Honda-collections/Honda-1981.jpg",
      price: "₹11,75,000",
      engine: "1.2L CVCC I4",
      transmission: "5-Speed Manual",
      location: "Osaka, Japan",
      generation: "Civic Gen 1",
      era: "CVCC Innovation"
    }
  ],
  "cadillac": [
    {
      id: "cadillac-1",
      name: "DeVille Series",
      brand: "Cadillac",
      year: 1967,
      image: "/assets/Brands/b-Cadillac.jpg",
      price: "₹48,25,000",
      engine: "7.0L V8",
      transmission: "Automatic",
      location: "Detroit, Michigan, USA",
      generation: "DeVille",
      era: "American Luxury"
    },
    {
      id: "cadillac-2",
      name: "Cadillac Series 62",
      brand: "Cadillac",
      year: 1956,
      image: "/assets/Brands/Cadillac-collections/1956-cadillac-s62.jpg",
      price: "₹45,50,000",
      engine: "5.4L V8",
      transmission: "3-Speed Automatic",
      location: "Detroit, Michigan, USA",
      generation: "Series 62",
      era: "Post-War Premium"
    },
    {
      id: "cadillac-3",
      name: "Cadillac Calais",
      brand: "Cadillac",
      year: 1976,
      image: "/assets/Brands/Cadillac-collections/1976-cadillac-calais.jpg",
      price: "₹38,75,000",
      engine: "8.2L V8",
      transmission: "3-Speed Automatic",
      location: "Los Angeles, California, USA",
      generation: "Calais",
      era: "1970s Excess"
    },
    {
      id: "cadillac-4",
      name: "Cadillac Fleetwood",
      brand: "Cadillac",
      year: 1980,
      image: "/assets/Brands/Cadillac-collections/Cadillac-fleetwood.webp",
      price: "₹42,30,000",
      engine: "6.0L V8",
      transmission: "Automatic",
      location: "New York, USA",
      generation: "Fleetwood",
      era: "Executive Heritage"
    },
    {
      id: "cadillac-5",
      name: "Cadillac Sixty-Special",
      brand: "Cadillac",
      year: 1962,
      image: "/assets/Brands/Cadillac-collections/Cadillac-sixty-special.webp",
      price: "₹51,80,000",
      engine: "6.4L V8",
      transmission: "4-Speed Automatic",
      location: "Boston, Massachusetts, USA",
      generation: "Sixty-Special",
      era: "1960s Zenith"
    }
  ],
  "chevrolet": [
    {
      id: "chevy-1",
      name: "Bel Air Heritage",
      brand: "Chevrolet",
      year: 1957,
      image: "/assets/Brands/b-Chevrolet.jpg",
      price: "₹41,40,000",
      engine: "4.6L V8",
      transmission: "3-Speed Manual",
      location: "Nevada, USA",
      generation: "Tri-Five",
      era: "1950s Classic"
    },
    {
      id: "chevy-2",
      name: "Chevrolet Nomad Tri-Five",
      brand: "Chevrolet",
      year: 1955,
      image: "/assets/Brands/Chevrolet-collections/Chevrolet-nomad.webp",
      price: "₹48,60,000",
      engine: "4.3L 265 cu in V8",
      transmission: "3-Speed Automatic",
      location: "Portland, Oregon, USA",
      generation: "Nomad 1st Gen",
      era: "Wagon Classic"
    },
    {
      id: "chevy-3",
      name: "Chevrolet Townsman",
      brand: "Chevrolet",
      year: 1970,
      image: "/assets/Brands/Chevrolet-collections/Chevrolet-townsman.webp",
      price: "₹34,25,000",
      engine: "7.0L 454 cu in V8",
      transmission: "3-Speed Automatic",
      location: "Seattle, Washington, USA",
      generation: "Townsman",
      era: "Family Hauler"
    },
    {
      id: "chevy-4",
      name: "Chevrolet Brookwood",
      brand: "Chevrolet",
      year: 1962,
      image: "/assets/Brands/Chevrolet-collections/Chevrolet-brookwood.jpg",
      price: "₹26,40,000",
      engine: "3.8L 230 cu in I6",
      transmission: "3-Speed Automatic",
      location: "Chicago, Illinois, USA",
      generation: "Brookwood",
      era: "Mid-Size Wagon"
    },
    {
      id: "chevy-5",
      name: "Chevrolet Corvair",
      brand: "Chevrolet",
      year: 1966,
      image: "/assets/Brands/Chevrolet-collections/Chevrolet-corvair.jpg",
      price: "₹22,50,000",
      engine: "2.7L 164 cu in Flat-6",
      transmission: "4-Speed Manual",
      location: "San Francisco, California, USA",
      generation: "Corvair",
      era: "Innovative Compact"
    }
  ],
  "volkswagen": [
    {
      id: "mock-1",
      name: "Manta Ray Beach Buggy",
      brand: "Volkswagen",
      year: 1970,
      image: "/assets/Brands/b-Volkswagen.png",
      price: "₹5,25,000",
      engine: "1300cc Air-cooled Flat-4",
      transmission: "4-Speed Manual",
      location: "Market Drayton, UK",
      generation: "Beetle Platform",
      era: "1970s Lifestyle"
    },
    {
      id: "vw-1",
      name: "Volkswagen Dasher",
      brand: "Volkswagen",
      year: 1975,
      image: "/assets/Brands/Volkswagen-collections/Volkswagen-dasher.jpg",
      price: "₹16,80,000",
      engine: "1.5L I4",
      transmission: "4-Speed Manual",
      location: "Hannover, Germany",
      generation: "Golf Predecessor",
      era: "Practical Sedan"
    },
    {
      id: "vw-2",
      name: "Volkswagen K70",
      brand: "Volkswagen",
      year: 1972,
      image: "/assets/Brands/Volkswagen-collections/Volkswagen-k70.jpg",
      price: "₹18,50,000",
      engine: "1.6L I4",
      transmission: "4-Speed Manual",
      location: "Wolfsburg, Germany",
      generation: "K70 Innovation",
      era: "Forward-Engine"
    },
    {
      id: "vw-3",
      name: "Volkswagen Type 4",
      brand: "Volkswagen",
      year: 1970,
      image: "/assets/Brands/Volkswagen-collections/Volkswagen-type-4.jpg",
      price: "₹14,75,000",
      engine: "1.7L Air-cooled Flat-4",
      transmission: "3-Speed Automatic",
      location: "Leipzig, Germany",
      generation: "Type 4",
      era: "Family Sedan"
    },
    {
      id: "vw-4",
      name: "Volkswagen SP2",
      brand: "Volkswagen",
      year: 1973,
      image: "/assets/Brands/Volkswagen-collections/VW-SP2_3.jpg",
      price: "₹22,40,000",
      engine: "1.6L Air-cooled Flat-4",
      transmission: "4-Speed Manual",
      location: "São Paulo, Brazil",
      generation: "SP2 Sports",
      era: "Brazilian Exclusive"
    }
  ],
  "lancia": [
    {
      id: "mock-2",
      name: "Delta GT ie 1600",
      brand: "Lancia",
      year: 1989,
      image: "/assets/Brands/b-Lancia.webp",
      price: "₹2,34,000",
      engine: "1585cc Twin-Cam i.e.",
      transmission: "5-Speed Manual",
      location: "Turin, Italy",
      generation: "Delta",
      era: "1980s Rally DNA"
    },
    {
      id: "lancia-2",
      name: "Lancia Flaminia",
      brand: "Lancia",
      year: 1959,
      image: "/assets/Brands/Lancia-collections/Lancia-flaminia.webp",
      price: "₹42,50,000",
      engine: "2.5L V6",
      transmission: "4-Speed Manual",
      location: "Turin, Italy",
      generation: "Flaminia Berlina",
      era: "Italian Elegance"
    },
    {
      id: "lancia-3",
      name: "Lancia Kappa",
      brand: "Lancia",
      year: 1994,
      image: "/assets/Brands/Lancia-collections/Lancia-kappa.jpg",
      price: "₹18,40,000",
      engine: "1.8L I4",
      transmission: "5-Speed Manual",
      location: "Bologna, Italy",
      generation: "Kappa Modern",
      era: "Sport Sedan"
    },
    {
      id: "lancia-4",
      name: "Lancia Prisma",
      brand: "Lancia",
      year: 1983,
      image: "/assets/Brands/Lancia-collections/Lancia-prisma.webp",
      price: "₹14,50,000",
      engine: "1.5L I4",
      transmission: "5-Speed Manual",
      location: "Turin, Italy",
      generation: "Prisma Design",
      era: "Hatchback Innovation"
    },
    {
      id: "lancia-5",
      name: "Lancia Trevi",
      brand: "Lancia",
      year: 1978,
      image: "/assets/Brands/Lancia-collections/Lancia-trevi.jpg",
      price: "₹15,60,000",
      engine: "1.6L I4",
      transmission: "5-Speed Manual",
      location: "Milan, Italy",
      generation: "Trevi Classic",
      era: "1970s Style"
    }
  ],
  "contessa": [
    {
      id: "contessa-1",
      name: "Contessa Classic",
      brand: "Contessa",
      year: 1988,
      image: "/assets/Brands/Hindustan-Contessa-collections/Contessa-1.8 GL_GLX.JPG",
      price: "₹9,75,000",
      engine: "1.8L Isuzu Inline-4",
      transmission: "5-Speed Manual",
      location: "New Delhi, India",
      generation: "HM Contessa",
      era: "Indian Executive"
    }
  ],
  "ambassador": [
    {
      id: "ambassador-1",
      name: "Ambassador Mark IV",
      brand: "Ambassador",
      year: 1979,
      image: "/assets/Brands/b-Ambassador.avif",
      price: "₹7,90,000",
      engine: "1.5L BMC B-Series",
      transmission: "4-Speed Manual",
      location: "Kolkata, India",
      generation: "Mark IV",
      era: "Indian Motoring Icon"
    }
  ],
  "premier-padmini": [
    {
      id: "padmini-1",
      name: "Premier Padmini Deluxe",
      brand: "Premier Padmini",
      year: 1974,
      image: "/assets/Brands/Padmini-collections/Premier Padmini BE Deluxe.webp",
      price: "₹6,40,000",
      engine: "1.1L Inline-4",
      transmission: "4-Speed Manual",
      location: "Mumbai, India",
      generation: "Fiat 1100D Legacy",
      era: "Urban Classic"
    }
  ]
};

function formatBrandName(slug?: string) {
  if (!slug) return "Brand";
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function BrandDetailPage() {
  const { brandName } = useParams();
  const [cars, setCars] = useState<CollectionCar[]>([]);
  const [loading, setLoading] = useState(true);

  const normalizedBrand = brandName || "";
  const formattedBrandName = formatBrandName(brandName);
  const isFordCollection = normalizedBrand === "ford";
  const theme = BRAND_THEMES[normalizedBrand] || {
    subtitle: `Discover our curated selection of classic ${formattedBrandName} vehicles, each representing a unique chapter in automotive history.`,
    heroImage: "/assets/Brands/bg.webp"
  };

  useEffect(() => {
    const fetchCars = async () => {
      setLoading(true);
      try {
        const allCars = await api.cars.getAll();
        const dbCars = allCars.filter((c: any) => {
          const cBrand = (c.brand || "").toLowerCase();
          const expected = formattedBrandName.toLowerCase();
          return cBrand === expected;
        });

        const mockCars = MOCK_CARS_BY_BRAND[normalizedBrand] || [];
        const combined: CollectionCar[] = [...dbCars];

        mockCars.forEach((mc) => {
          if (!combined.find((c: any) => c.name === mc.name || c.id === mc.id)) {
            combined.push(mc);
          }
        });

        setCars(combined);
      } catch (error) {
        console.error("Error fetching brand cars:", error);
        setCars(MOCK_CARS_BY_BRAND[normalizedBrand] || []);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, [formattedBrandName, normalizedBrand]);

  return (
    <div className="bg-zinc-950 min-h-screen pb-24">
      <div className="max-w-7xl mx-auto px-4 pt-12">
        <Link to="/brands" className="inline-flex items-center text-amber-500 mb-8 hover:text-amber-400 transition-colors">
          <ArrowLeft className="mr-2 w-5 h-5" /> Back to Brands
        </Link>

        <div className="relative rounded-[2rem] overflow-hidden border border-white/10 mb-12">
          <img
            src={theme.heroImage}
            alt={formattedBrandName}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className={`absolute inset-0 ${isFordCollection ? "bg-gradient-to-r from-black/85 via-black/60 to-amber-900/40" : "bg-gradient-to-r from-black/85 via-black/55 to-black/20"}`} />

          <div className="relative p-8 md:p-12 lg:p-14 min-h-[260px] flex flex-col justify-end">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="max-w-3xl">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-black uppercase tracking-[0.22em] text-zinc-200 mb-4">
                  {isFordCollection ? "Ford Timeline Collection" : "Brand Collection"}
                </span>
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white tracking-tight leading-none">
                  {formattedBrandName}
                </h1>
                <p className="text-zinc-300 mt-5 max-w-2xl text-sm md:text-base leading-relaxed">
                  {theme.subtitle}
                </p>
              </div>

              <div className="bg-zinc-900/65 border border-white/10 px-6 py-4 rounded-2xl backdrop-blur-sm">
                <span className="text-zinc-500 text-xs uppercase tracking-widest font-bold">Collection Size</span>
                <div className="text-3xl font-bold text-white leading-none mt-1">{cars.length}</div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-widest mt-1">Vehicles</div>
              </div>
            </div>

            {isFordCollection && cars.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-6">
                {cars
                  .map((car) => car.year)
                  .sort((a, b) => a - b)
                  .map((year) => (
                    <span key={year} className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-black tracking-widest uppercase">
                      {year}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-[40vh]">
            <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : cars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {cars.map((car) => (
              <motion.div
                key={car.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-zinc-900/30 border border-white/5 rounded-3xl overflow-hidden hover:border-amber-500/30 transition-all"
              >
                <Link to={`/cars/${car.id}`}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={car.image}
                      alt={car.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.src = theme.heroImage;
                      }}
                    />
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10">
                      <span className="text-xs text-white font-bold">{car.year}</span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap gap-2 mb-3">
                      {car.generation && (
                        <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] text-zinc-300 font-bold uppercase tracking-wider">
                          {car.generation}
                        </span>
                      )}
                      {car.era && (
                        <span className="px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-300 font-bold uppercase tracking-wider">
                          {car.era}
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-serif font-bold text-white mb-3 group-hover:text-amber-500 transition-colors">
                      {car.name}
                    </h3>

                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="text-[10px] text-zinc-400 uppercase tracking-widest">Engine</div>
                      <div className="text-[10px] text-zinc-400 uppercase tracking-widest text-right">Transmission</div>
                      <div className="text-xs text-zinc-200 font-semibold truncate">{car.engine}</div>
                      <div className="text-xs text-zinc-200 font-semibold text-right truncate">{car.transmission}</div>
                    </div>

                    <div className="text-zinc-500 text-xs mb-4 truncate">{car.location}</div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <span className="text-xl font-bold text-white">{car.price}</span>
                      <span className="text-amber-500 text-xs font-bold uppercase tracking-widest">View Details</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-zinc-900/20 rounded-3xl border border-dashed border-white/10">
            <Search className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
            <h2 className="text-2xl font-serif text-zinc-500">No vehicles found in this collection</h2>
            <p className="text-zinc-600 mt-2">Check back soon as we frequently update our inventory.</p>
          </div>
        )}
      </div>
    </div>
  );
}
