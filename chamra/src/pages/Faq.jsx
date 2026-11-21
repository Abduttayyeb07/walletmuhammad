import { Link } from 'react-router'
import Seo from '../components/ui/Seo'
import PageHeader from '../components/ui/PageHeader'
import Accordion from '../components/ui/Accordion'
import { faqGroups } from '../data/faqs'

export default function Faq() {
  return (
    <>
      <Seo title="Frequently asked questions" description="Answers about our leather, engraving, delivery, cash on delivery and returns." />
      <PageHeader title="Questions and answers" intro="About our leather, engraving, delivery and returns. Can’t find your answer? Contact us." />
      <div className="container-page space-y-12">
        {faqGroups.map((g) => (
          <section key={g.title} aria-labelledby={`faq-${g.title}`} className="grid gap-4 lg:grid-cols-[1fr_2.5fr]">
            <h2 id={`faq-${g.title}`} className="text-2xl font-bold">{g.title}</h2>
            <Accordion items={g.items} />
          </section>
        ))}
        <p className="font-serif text-lg">
          Still have a question? <Link to="/contact" className="text-forest underline underline-offset-4">Send us a message</Link>.
        </p>
      </div>
    </>
  )
}
