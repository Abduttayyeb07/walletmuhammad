// Business settings in one place. Change values here and the whole site updates.
// TEAM: replace the contact details and social links below with your real ones before submitting.

export const site = {
  name: 'Chamra',
  legalName: 'Chamra Leather Co.',
  tagline: 'Genuine leather, fairly priced.',
  currency: 'PKR',

  contact: {
    whatsapp: '+92 300 1234567', // TEAM: your real WhatsApp business number
    whatsappLink: 'https://wa.me/923001234567',
    email: 'hello@chamra.pk', // TEAM: your real support inbox
    hours: 'Monday to Saturday, 10am to 7pm',
    city: 'Karachi, Pakistan',
  },

  social: {
    instagram: 'https://www.instagram.com/chamra.pk', // TEAM: your real handle
    facebook: 'https://www.facebook.com/chamra.pk',
    tiktok: 'https://www.tiktok.com/@chamra.pk',
  },

  delivery: {
    fee: 250,
    freeOver: 5000,
    majorCities: '2 to 4 working days',
    otherCities: '4 to 6 working days',
    preorderLead: '10 to 14 days',
  },

  engraving: {
    price: 300,
    maxLength: 12,
    extraDays: 2,
  },

  returnsDays: 7,
}

export const cities = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
  'Peshawar', 'Quetta', 'Hyderabad', 'Sialkot', 'Gujranwala', 'Other city',
]

export const majorCities = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi']
