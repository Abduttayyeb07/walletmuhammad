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
      { h: 'Order confirmation', p: ['Cash on delivery: we call or WhatsApp you to confirm your address. Orders we cannot confirm within 48 hours are cancelled.', 'Easypaisa or NayaPay: your order is confirmed once our team has checked that your payment arrived.'] },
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
      { h: 'Cancellations', p: ['You can cancel any order free of charge before it is handed to the courier. Message us on WhatsApp with your order number. If you have already paid, we refund the full amount within 5 working days.'] },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'We collect only what we need to deliver your order.',
    sections: [
      { h: 'What we collect', p: ['Your name, mobile number, delivery address and, if you give it, your email. If you pay by Easypaisa or NayaPay, we also keep the payment screenshot you upload. We never ask for your PIN, OTP or card number.'] },
      { h: 'How we use it', p: ['To confirm and deliver your order, email you when it is confirmed, check your payment, arrange returns and answer your questions. We share your name, phone and address only with our courier.'] },
      { h: 'Where it is stored', p: ['Orders and payment screenshots are stored in a secure online database (Supabase) that only our team can open. Your cart, and the order numbers you placed, are also saved in your own browser so you can come back to them.'] },
      { h: 'Marketing', p: ['We will not send you promotional messages unless you ask to join our WhatsApp broadcast list. You can leave it at any time.'] },
      { h: 'Your rights', p: [`You can ask us what we hold about you, or ask us to delete it, by emailing ${site.contact.email}.`] },
    ],
  },
  terms: {
    title: 'Terms of sale',
    intro: 'The basics of buying from us.',
    sections: [
      { h: 'Payment', p: [
        'You can pay cash on delivery, or send the total to our Easypaisa or NayaPay account and upload a screenshot of the payment.',
        `Paying by Easypaisa or NayaPay takes ${site.onlineDiscountPct}% off the price of the products. The discount does not apply to delivery or to cash on delivery. If you return an item, we refund what you paid for it.`,
        'An order paid online is confirmed only after our team has checked that the money arrived. If we cannot find your payment, we tell you and you can send the screenshot again.',
        'Only send money to the account numbers shown on this website.',
      ] },
      { h: 'Prices', p: ['Prices are in Pakistani rupees and include all taxes. Prices may change, but the price you see at checkout is the price you pay.'] },
      { h: 'Product descriptions', p: ['Leather is a natural material, so colour and grain vary slightly from piece to piece and from photos. Some photos are for illustration, so please ask us on WhatsApp for pictures of the exact piece before you order if you would like them.'] },
      { h: 'Availability', p: ['If an item becomes unavailable after you order, we contact you to offer an alternative or a full refund.'] },
    ],
  },
}
