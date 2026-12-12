import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import BookCTA from '../components/BookCTA.jsx'
import { Stagger } from '../components/Reveal.jsx'
import { ApiError, Skeleton } from '../components/Status.jsx'
import { useApi } from '../api.js'

export default function Services() {
  const { data, loading, error } = useApi('/services/')
  return (
    <>
      <PageHeader eyebrow="Services" title="We teach your team to do it all"
        lead="We don't build for you. Through workshops, training and consulting, your own people learn to build, launch and test their software and AI agents." />
      <section className="container section-tight">
        {loading ? <Skeleton count={4} height={260} /> : error ? <ApiError /> : (
          <Stagger className="grid grid-2">
            {data.map((s, i) => (
              <Card key={s.slug} className={s.slug === 'workshops' ? 'card-wide card-dark' : ''}>
                <div className="card-top">
                  <div className="card-icon"><Icon name={s.icon} /></div>
                  <span className="card-num">0{i + 1}</span>
                </div>
                <h3>{s.title}</h3>
                <p className="muted">{s.summary}</p>
                {s.example && <p className="example"><strong>Example:</strong> {s.example}</p>}
              </Card>
            ))}
          </Stagger>
        )}
      </section>
      <BookCTA title="Not sure which service fits?" text="Book a free 30-minute call and we'll help you choose what to build first." />
    </>
  )
}
