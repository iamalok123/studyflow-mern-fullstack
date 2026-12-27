import LegalLayout from '@/components/home/LegalLayout';

const TermsPage = () => (
  <LegalLayout
    title='Terms of Service'
    intro='StudyFlow is provided as a learning assistant. Users are responsible for the documents they upload and for verifying AI-generated study material before relying on it.'
    sections={[
      { heading: 'Acceptable use', body: 'Do not upload content you do not have permission to use. Do not attempt to abuse, overload, reverse engineer, or bypass access controls for the service.' },
      { heading: 'AI content', body: 'AI responses may be incomplete or incorrect. Treat generated flashcards, quizzes, summaries, and chat answers as study aids, not as authoritative professional advice.' },
    ]}
  />
);

export default TermsPage;
