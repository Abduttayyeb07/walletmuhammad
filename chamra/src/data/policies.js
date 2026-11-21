import { site } from '../config/site'
import { formatPrice } from '../utils/format'

const d = site.delivery

export const policies = {
  shipping: {
    title: 'Delivery policy',
    intro: 'How and when we deliver across Pakistan.',
    sections: [
      { h: 'Delivery charges', p: [`Delivery is ${formatPrice(d.fee)} for any order anywhere in Pakistan. Orders over ${formatPrice(d.freeOver)} ship free.`] },
      { h: 'Delivery times', p: [
        `In-stock items: ${d.majorCities} to Karachi, Lahore, Islamabad and Rawalpindi, and ${d.otherCities} to other cities.`,
        `Pre-order items ship in ${d.preorderLead}. Engraved items take about ${site.engraving.extraDays} extra working days.`,
        'Couriers do not deliver on Sundays or public holidays.',
      ] },
      { h: 'Order confirmation', p: ['After you order, we call or WhatsApp you to confirm your address. Cash-on-delivery orders that we cannot confirm within 48 hours are cancelled.'] },
      { h: 'Tracking', p: ['When the courier collects your parcel, we send you the courier tracking number on WhatsApp. You can also check your order on the Track order page.'] },
    ],
  },
  returns: {
    title: 'Returns and exchanges',
    intro: `Unused items can be returned or exchanged within ${site.returnsDays} days of delivery.`,
    sections: [
      { h: 'What you can return', p: [`Any unused item in its original packaging, within ${site.returnsDays} days of delivery. Engraved items can only be returned if they are faulty or the engraving is wrong.`] },
      { h: 'How to return', p: ['Message us on WhatsApp with your order number and the reason. We arrange a courier pickup from your address.'] },
      { h: 'Refunds', p: ['We refund within 5 working days of receiving and checking the item, by bank transfer, JazzCash or Easypaisa. The original delivery charge is refunded only if the item was faulty or wrong.'] },
      { h: 'Exchanges', p: ['You can exchange for a different colour or product. If the new item costs more, you pay the difference on delivery.'] },
      { h: 'Cancellations', p: ['You can cancel any order free of charge before it is handed to the courier. Message us on WhatsApp with your order number.'] },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'We collect only what we need to deliver your order.',
    sections: [
      { h: 'What we collect', p: ['Your name, mobile number, delivery address and, if you give it, your email. We do not collect card numbers or bank details on this site.'] },
      { h: 'How we use it', p: ['To confirm and deliver your order, arrange returns and answer your questions. We share your name, phone and address only with our courier.'] },
      { h: 'Where it is stored', p: ['In this class demo, orders and your cart are saved only in your own browser (localStorage). Nothing is sent to a server. You can delete them by clearing your browser’s site data.'] },
      { h: 'Marketing', p: ['We will not send you promotional messages unless you ask to join our WhatsApp broadcast list. You can leave it at any time.'] },
      { h: 'Your rights', p: [`You can ask us what we hold about you, or ask us to delete it, by emailing ${site.contact.email}.`] },
    ],
  },
  terms: {
    title: 'Terms of sale',
    intro: 'The basics of buying from us.',
    sections: [
      { h: 'About this store', p: ['This website is a student project for the AF4711 E-Commerce and MIS course at SZABIST. Orders placed here are simulated, nothing is shipped and no payment is taken.'] },
      { h: 'Prices', p: ['Prices are in Pakistani rupees and include all taxes. Prices are approximate until our manufacturer confirms rates and may change. The price you see at checkout is the price you pay.'] },
      { h: 'Product descriptions', p: ['Leather is a natural material, so colour and grain vary slightly from piece to piece and from photos. Product photos are stand-ins until we photograph our own samples.'] },
      { h: 'Availability', p: ['Stock levels are planning assumptions. If an item becomes unavailable after you order, we will contact you to offer an alternative or cancel.'] },
    ],
  },
}
