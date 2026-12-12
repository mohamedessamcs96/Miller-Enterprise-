import PageHeader from '../components/PageHeader.jsx'
import BookCTA from '../components/BookCTA.jsx'
import ClientStories from '../components/ClientStory.jsx'

export default function Work() {
  return (
    <>
      <PageHeader eyebrow="Our work" title="Solutions built by non-technical teams"
        lead="We don't ship apps to clients. Their own people build them, with our training and consulting." />
      <ClientStories eyebrow="Latest work" />
      <BookCTA title="Want your team to build the next one?" />
    </>
  )
}
