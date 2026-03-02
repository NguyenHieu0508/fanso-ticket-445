import dynamic from 'next/dynamic';
import { NextPageContext } from 'next';
import { leadEventService } from '@services/lead-event.service';
import { IError } from '@interfaces/setting';
import SeoMetaHead from '@components/common/seo-meta-head';
import { Result } from 'antd';

const LeadForm = dynamic(() => import('@components/lead/lead-form'), { ssr: false });

type IProps = {
  event: any;
  error: IError;
};

function EmbedPage({ event, error }: IProps) {
  if (error) {
    return (
      <Result
        status={error?.statusCode as any || 404}
        title={error?.message || 'Not found'}
      />
    );
  }

  return (
    <div className="main-container">
      <SeoMetaHead pageTitle={`${event?.name}` || "Lead Embed"} />
      {event?.name && <h1 style={{ textAlign: 'center' }}>{event.name}</h1>}
      <LeadForm event={event} />
    </div>
  );
}

export const getServerSideProps = async (ctx: NextPageContext) => {
  const { slug } = ctx.query;
  try {
    const resp = await leadEventService.getEventBySlug(slug as string);
    const event = resp.data;

    return {
      props: {
        event
      }
    };

  } catch (e) {
    return {
      props: {
        error: await e
      }
    };
  }
};

export default EmbedPage;
