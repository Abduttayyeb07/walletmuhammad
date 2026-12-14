import { site } from '../config/site'
import { formatPrice } from '../utils/format'

const d = site.delivery

export const faqGroups = [
  {
    title: 'Products',
    items: [
      {
        q: 'Is the leather real?',
        a: 'Yes. Every product is made by hand from 100% real cowhide leather. Some pieces use full-grain leather, which is the top layer of the hide and the most durable. The product page says which.',
      },
      {
        q: 'Will the colour change over time?',
        a: 'Lighter leathers darken and develop a shine as they are handled. This is normal and is part of why people like leather. Dark and black leathers change less.',
      },
      {
        q: 'How do I care for my wallet or bag?',
        a: 'Keep it away from long periods of direct sun and heat. Wipe off water with a dry cloth and let it air dry. Every few months, rub in a small amount of leather conditioner.',
      },
      {
        q: 'Why are your prices lower than other local leather brands?',
        a: 'We sell only through our own website and WhatsApp, work directly with the workshop, and keep packaging simple.',
      },
    ],
  },
  {
    title: 'Engraving',
    items: [
      {
        q: 'What can you engrave?',
        a: `Up to ${site.engraving.maxLength} letters, numbers or spaces, for example a name or initials. Engraving costs ${formatPrice(site.engraving.price)} per item and adds about ${site.engraving.extraDays} working days.`,
      },
      {
        q: 'Can I return an engraved item?',
        a: 'Engraved items are made for you, so we can only accept a return if the item is faulty or the engraving is wrong.',
      },
    ],
  },
  {
    title: 'Orders and delivery',
    items: [
      {
        q: 'How much is delivery?',
        a: `Delivery is ${formatPrice(d.fee)} anywhere in Pakistan, and free on orders over ${formatPrice(d.freeOver)}.`,
      },
      {
        q: 'How long will my order take?',
        a: `In-stock items reach Karachi, Lahore, Islamabad and Rawalpindi in ${d.majorCities}, and other cities in ${d.otherCities}. Pre-order items ship in ${d.preorderLead}.`,
      },
      {
        q: 'Can I pay cash on delivery?',
        a: 'Yes. Cash on delivery is available across Pakistan. We call or message you on WhatsApp to confirm your order before it ships.',
      },
      {
        q: 'How do I pay with Easypaisa or NayaPay?',
        a: `Choose Easypaisa or NayaPay at checkout and place your order. You get ${site.onlineDiscountPct}% off the products. We show you the account number and the exact amount. Send the money from your app, then upload a screenshot of the payment. Our team checks it and confirms your order.`,
      },
      {
        q: 'How do I track my order?',
        a: 'After you order, you get an order number. Enter it with your phone number on the Track order page. Once the courier collects your parcel, we also send the courier tracking number on WhatsApp.',
      },
      {
        q: 'What does pre-order mean?',
        a: `The item is being made in the next batch. You order now and we ship it in ${d.preorderLead}. With cash on delivery you pay nothing until it arrives.`,
      },
    ],
  },
  {
    title: 'Returns',
    items: [
      {
        q: 'What is your return policy?',
        a: `You can return or exchange any unused, unengraved item within ${site.returnsDays} days of delivery. Message us on WhatsApp and we arrange the pickup.`,
      },
      {
        q: 'When do I get my refund?',
        a: 'Within 5 working days after we receive and check the returned item, by bank transfer or mobile wallet such as JazzCash or Easypaisa.',
      },
    ],
  },
]

export const productFaqs = [faqGroups[0].items[0], faqGroups[2].items[0], faqGroups[2].items[1], faqGroups[3].items[0]]
