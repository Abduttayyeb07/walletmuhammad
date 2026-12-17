import { useState } from 'react'
import Seo from '../components/ui/Seo'
import PageHeader from '../components/ui/PageHeader'
import Field from '../components/ui/Field'
import Icon from '../components/ui/Icon'
import { site } from '../config/site'

const topics = ['Question about a product', 'My order', 'Return or exchange', 'Corporate or bulk gifts', 'Something else']

export default function Contact() {
  const [form, setForm] = useState({ name: '', topic: topics[0], message: '' })
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  // The enquiry opens WhatsApp with the message filled in, which is how we handle support.
  const handleSubmit = (e) => {
    e.preventDefault()
    const found = {}
    if (!form.name.trim()) found.name = 'Enter your name.'
    if (form.message.trim().length < 5) found.message = 'Write a short message.'
    setErrors(found)
    if (Object.keys(found).length) return
    const text = `Hi ${site.name}, I'm ${form.name.trim()}.\nTopic: ${form.topic}\n\n${form.message.trim()}`
    window.open(`${site.contact.whatsappLink}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }

  return (
    <>
      <Seo title="Contact us" description="Contact Hide-N-Stitch on WhatsApp or email about products, orders, returns and corporate gifts." />
      <PageHeader title="Contact us" intro={`We reply on WhatsApp ${site.contact.hours.toLowerCase()}, usually within a few hours.`} />

      <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <a href={site.contact.whatsappLink} target="_blank" rel="noreferrer" className="flex items-start gap-4 rounded-2xl bg-forest p-5 text-paper hover:bg-forest-deep">
            <Icon name="chat" className="size-7 shrink-0 text-thread" />
            <span>
              <span className="block font-semibold">WhatsApp helpline</span>
              <span className="block text-paper/80">{site.contact.whatsapp}</span>
              <span className="mt-1 block text-sm text-paper/70">Fastest for orders and returns</span>
            </span>
          </a>
          <dl className="space-y-4 text-[0.9375rem]">
            <div><dt className="font-semibold">Email</dt><dd><a className="text-forest underline underline-offset-4" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></dd></div>
            <div><dt className="font-semibold">Hours</dt><dd>{site.contact.hours}</dd></div>
            <div><dt className="font-semibold">Based in</dt><dd>{site.contact.city}. We sell online only.</dd></div>
            <div>
              <dt className="font-semibold">Instagram</dt>
              <dd>
                <a className="text-forest underline underline-offset-4" href={site.social.instagram} target="_blank" rel="noreferrer">{site.social.instagramHandle}</a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Facebook</dt>
              <dd>
                <a className="text-forest underline underline-offset-4" href={site.social.facebook} target="_blank" rel="noreferrer">{site.social.facebookHandle}</a>
              </dd>
            </div>
          </dl>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-2xl border-[1.5px] border-line bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold">Send a message</h2>
          <Field id="c-name" label="Your name" error={errors.name}>
            {(p) => <input {...p} className="field" autoComplete="name" value={form.name} onChange={set('name')} />}
          </Field>
          <Field id="c-topic" label="What is it about?">
            {(p) => (
              <select {...p} className="field" value={form.topic} onChange={set('topic')}>
                {topics.map((t) => <option key={t}>{t}</option>)}
              </select>
            )}
          </Field>
          <Field id="c-message" label="Message" error={errors.message} hint="Include your order number if you have one.">
            {(p) => <textarea {...p} className="field min-h-32" value={form.message} onChange={set('message')} />}
          </Field>
          <button type="submit" className="btn btn-primary w-full sm:w-auto"><Icon name="chat" /> Send on WhatsApp</button>
          <p className="text-sm text-stone">This opens WhatsApp with your message filled in. We don’t store anything you type here.</p>
        </form>
      </div>
    </>
  )
}
