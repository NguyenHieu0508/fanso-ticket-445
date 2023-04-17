import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';

const ContactForm = dynamic(() => import('@components/contact/contact-form'));

function ContactPage() {
  return (
    <div className="main-container">
      <PageTitle title="Contact Us" />
      <ContactForm />
    </div>
  );
}

ContactPage.authenticate = true;

ContactPage.noredirect = true;

export default ContactPage;
