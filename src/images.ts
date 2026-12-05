const photo = (file: string, alt: string) => ({ src: `/images/${file}.webp`, alt });

export const images = {
  homeHero: photo("hero-apartments", "Leafy street with contemporary apartments"),
  process: photo("property-assessment", "House keys beside a model home"),
  consultation: photo("property-meeting", "Property documents being reviewed together"),
  tenants: photo("brick-street", "Brick homes along a quiet residential street"),
  personalApproach: photo("personal-approach", "A light-filled space for a personal conversation"),
  howHero: photo("how-it-works", "Residential home framed by mature trees"),
  propertiesHero: photo("properties-overview", "Modern apartment building in Berlin"),
  rentedHome: photo("rented-home", "Contemporary home with a private garden"),
  aboutHero: photo("about-workspace", "Bright workspace with glass meeting rooms"),
  faqHero: photo("questions-interior", "Welcoming living room with natural materials"),
  offer: photo("offer-interior", "Spacious residential interior with natural light"),
  contactHero: photo("contact-workspace", "Calm meeting space with natural light"),
};

export const propertyCardImages = [
  photo("apartment-facade", "Apartment balconies viewed from the street"),
  photo("family-house", "Traditional brick house in Germany"),
  photo("residential-block", "Contemporary brick apartment building"),
  photo("portfolio-architecture", "Residential apartments with glass balconies in Berlin"),
  photo("inherited-house", "Traditional residential building beside trees and water"),
];

export const categoryImages = [
  photo("apartment-interior", "Bright apartment with an open-plan dining area"),
  photo("family-home-interior", "Family home with a landscaped garden"),
  photo("multi-family-building", "Berlin apartment building with individual balconies"),
  photo("portfolio-interior", "Residential kitchen and breakfast counter"),
  photo("inherited-home-interior", "Quiet living space opening onto a balcony"),
];

export const processImages = [
  photo("property-details", "Light-filled residential interior"),
  photo("assessment-documents", "Careful review of written documents"),
  photo("next-chapter", "A fountain pen and handwritten notes"),
];
