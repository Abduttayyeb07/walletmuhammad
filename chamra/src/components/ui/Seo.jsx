import { site } from '../../config/site'

// React 19 moves <title> and <meta> into <head> automatically.
export default function Seo({ title, description }) {
  const full = title ? `${title} | ${site.name}` : `${site.name} | Genuine leather wallets, card holders and bags`
  return (
    <>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
    </>
  )
}
