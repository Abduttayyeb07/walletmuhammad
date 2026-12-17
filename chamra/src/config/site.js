// Business settings in one place. Change values here and the whole site updates.
// Delivery fee, free-delivery limit, online discount, engraving price and product prices are also checked
// by the database: after changing them, open /admin and press "Update prices".

export const site = {
  name: 'Hide-N-Stitch',
  legalName: 'Hide-N-Stitch',
  tagline: '100% real leather, made by hand.',
  currency: 'PKR',

  contact: {
    whatsapp: '+92 330 6182197',
    whatsappLink: 'https://wa.me/923306182197',
    email: 'hideandstitch259@gmail.com',
    hours: 'Monday to Saturday, 10am to 7pm',
    city: 'Karachi, Pakistan',
  },

  social: {
    instagram: 'https://www.instagram.com/hide_n_stitch',
    instagramHandle: '@hide_n_stitch',
    // Opens a Facebook search until we have the page's exact address. Replace it with
    // https://www.facebook.com/your.page when you know it.
    facebook: 'https://www.facebook.com/search/top?q=Hide%20n%20Stitch',
    facebookHandle: 'Hide n Stitch',
  },

  // Accounts customers send money to. Double-check every digit before changing these.
  // accountTitle is the name the customer's app shows for the account; it's hidden while empty.
  payments: {
    easypaisa: { name: 'Easypaisa', number: '0331 2767450', accountTitle: '' },
    nayapay: { name: 'NayaPay', number: '0330 6182197', accountTitle: '' },
  },

  // Percentage off the products (not delivery) when paying online instead of on delivery.
  onlineDiscountPct: 5,

  // Supabase project for orders. This key is meant to be public: it can only place an
  // order, look one up by order number + phone, and upload a payment screenshot.
  backend: {
    url: 'https://afgbsibtrelrsmkfjiok.supabase.co',
    publicKey: 'sb_publishable_nq0DYSCZ0rnBW0TJjgtodg_bO09wsvJ',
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
