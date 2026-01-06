import { hubPageService } from '@services/hub-page.service';
import { NextPageContext } from 'next/types';

export const getServerSideProps = async (ctx: NextPageContext) => {
  const { query } = ctx;
  const slug = query.slug as string;

  try {
    const resp = await hubPageService.findBySlug(slug);
    // Redirect to target URL
    return {
      redirect: {
        destination: resp.data.targetUrl,
        permanent: false,
      },
    };
  } catch (e) {
    return { notFound: true };
  }
};

export default function RedirectPage() {
  return null;
}
