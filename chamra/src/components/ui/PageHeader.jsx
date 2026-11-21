export default function PageHeader({ title, intro, children }) {
  return (
    <header className="container-page pt-10 pb-8 sm:pt-14">
      <h1 className="text-4xl font-bold tracking-tight text-forest sm:text-5xl">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl font-serif text-lg leading-relaxed text-stone">{intro}</p>}
      {children}
    </header>
  )
}
