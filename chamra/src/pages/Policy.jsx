import { Link, useParams } from 'react-router'
import Seo from '../components/ui/Seo'
import PageHeader from '../components/ui/PageHeader'
import NotFound from './NotFound'
import { policies } from '../data/policies'

const order = ['shipping', 'returns', 'privacy', 'terms']

export default function Policy() {
  const { slug } = useParams()
  const policy = policies[slug]
  if (!policy) return <NotFound />

  return (
    <>
      <Seo title={policy.title} description={policy.intro} />
      <PageHeader title={policy.title} intro={policy.intro} />
      <div className="container-page grid gap-10 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Policies" className="order-last lg:order-first">
          <ul className="space-y-1 border-l-2 border-line">
            {order.map((s) => (
              <li key={s}>
                <Link to={`/policies/${s}`} aria-current={s === slug ? 'page' : undefined} className={`-ml-0.5 block border-l-2 py-1.5 pl-4 ${s === slug ? 'border-forest font-semibold text-forest' : 'border-transparent text-stone hover:text-ink'}`}>
                  {policies[s].title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl space-y-8">
          {policy.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-bold">{s.h}</h2>
              <div className="prose-serif mt-2 text-ink/85">
                {s.p.map((t) => <p key={t}>{t}</p>)}
              </div>
            </section>
          ))}
          <p className="text-sm text-stone">Last updated 21 November 2026.</p>
        </div>
      </div>
    </>
  )
}
