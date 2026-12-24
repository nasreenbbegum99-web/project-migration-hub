/**
 * Edit this file to personalise every part of the invitation.
 * Dates use ISO format with Vijayawada's UTC+5:30 offset.
 */
export const wedding = {
  couple: {
    groom: "Mohammad Imran",
    groomShort: "Imran",
    bride: "Muskan",
    brideShort: "Muskan",
    monogram: "I · M",
  },
  host: {
    name: "Mr. Mohammad Rasheed",
    relationship: "Elder son",
  },
  brideFamily: {
    parent: "Late Abdul Rehamtunnisa",
    locality: "Sanath Nagar",
    relationship: "Elder daughter",
  },
  ceremony: {
    dateISO: "2027-01-10T10:30:00+05:30",
    displayDate: "10 January 2027",
    displayDay: "Sunday",
    displayTime: "10:30 a.m.",
    // Add the Hijri date here once confirmed; while null, nothing is shown.
    hijriDate: null as string | null,
    city: "Vijayawada",
  },
  messages: {
    greetingArabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    greetingEnglish: "In the Name of Allah, the Most Merciful, the Most Compassionate",
    announcement: "Together with the blessings of Allah",
    invitation: "We joyfully invite you to celebrate our wedding",
    welcome:
      "With the blessings of Allah and the love of our families, we request the honour of your presence at the celebration of our wedding.",
    family:
      "With the blessings of our parents and families, we begin this beautiful journey together. Your prayers and presence mean the world to us.",
    dua: "May Allah bless this union with endless love, mercy, happiness, and barakah.",
    closing: "Your presence will make our celebration more special.",
    gratitude: "JazakAllah Khair",
  },
  events: [
    {
      id: "nikah",
      name: "Nikah",
      eyebrow: "The sacred covenant",
      date: "Sunday, 10 January 2027",
      time: "10:30 a.m.",
      venue: "Near Aqsa Masjid",
      address: "Sanathnagar, Vijayawada",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Aqsa+Masjid+Sanathnagar+Vijayawada",
    },
    {
      id: "lunch",
      name: "Lunch",
      eyebrow: "A meal together",
      date: "Sunday, 10 January 2027",
      time: "12:30 p.m.",
      venue: "Near Aqsa Masjid",
      address: "Sanathnagar, Vijayawada",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Aqsa+Masjid+Sanathnagar+Vijayawada",
    },
    {
      id: "walima",
      name: "Walima Dinner",
      eyebrow: "An evening of celebration",
      date: "Monday, 11 January 2027",
      time: "7:30 p.m.",
      venue: "Saisudha Function Hall",
      address: "Mahadevapuram Colony, Vijayawada",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Saisudha+Function+Hall+Mahadevapuram+Colony+Vijayawada",
    },
  ],
  venue: {
    name: "Saisudha Function Hall",
    address: "Mahadevapuram Colony, Vijayawada",
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Saisudha+Function+Hall+Mahadevapuram+Colony+Vijayawada",
    embedUrl:
      "https://www.google.com/maps?q=Saisudha%20Function%20Hall%20Mahadevapuram%20Colony%20Vijayawada&output=embed",
  },
  music: {
    // The nasheed audio file; set to null to turn the music and its control off.
    // The file is stored with the site in public/audio, so it is part of every deployment.
    src: "/audio/wedding-nasheed.m4a" as string | null,
    // Playback loudness from 0 (silent) to 1 (full).
    volume: 0.6,
  },
  site: {
    // The final web address of the invitation, such as "https://imran-muskan.vercel.app" (no slash at the end).
    // Add it once the hosting gives the site its address; while null, the sharing picture uses whatever address the site is opened from.
    url: null as string | null,
  },
  photos: {
    // Optional: add a licensed couple portrait URL to use in the couple section.
    couple: null as string | null,
  },
} as const;

export type WeddingEvent = (typeof wedding.events)[number];
