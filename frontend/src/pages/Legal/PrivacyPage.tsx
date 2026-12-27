import LegalLayout from '@/components/home/LegalLayout';

const PrivacyPage = () => (
  <LegalLayout
    title='Privacy Policy'
    intro='StudyFlow stores account details, uploaded document metadata, extracted document text, generated study materials, quiz results, and chat history so the app can provide its learning features.'
    sections={[
      { heading: 'Uploaded documents', body: 'PDFs are uploaded to cloud storage and processed by the backend to extract text for study features. Avoid uploading highly sensitive personal, financial, medical, or confidential documents.' },
      { heading: 'Third-party services', body: 'The app integrates with cloud storage, MongoDB, Google OAuth, Gemini AI, and Cloudflare Turnstile, which checks sign-ups and logins for bots. Data needed for each feature may be sent to those services according to their respective policies.' },
    ]}
  />
);

export default PrivacyPage;
