import dynamic from 'next/dynamic';

const CollectInfoForm = dynamic(() => import('@components/auth/collect-info-form'));

function InfoForm() {
  return (
    <CollectInfoForm />
  );
}

InfoForm.layout = 'public';
InfoForm.authenticate = false;

export default CollectInfoForm;
