import PageHeader from '../components/PageHeader.jsx'
import BookCTA from '../components/BookCTA.jsx'
import ClientStories from '../components/ClientStory.jsx'
import MillerBuilds from '../components/MillerBuilds.jsx'

export default function Work() {
  return (
    <>
      <PageHeader eyebrow="Our work" title="What our teams and we have built"
        lead="We don't ship apps to clients. Their own people build them, with our training and consulting." />
      <ClientStories eyebrow="Latest work" />
      <MillerBuilds />
      <BookCTA title="Want your team to build the next one?" />
    </>
  )
}
