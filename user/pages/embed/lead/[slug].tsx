import dynamic from 'next/dynamic';
import { NextPageContext } from 'next';
import style from './index.module.scss';
import SeoMetaHead from '@components/common/seo-meta-head';
import { leadEventService } from '@services/lead-event.service';
import { IError } from '@interfaces/setting';

const LeadForm = dynamic(() => import('@components/lead/lead-form'), { ssr: false });

type IProps = {
  event: any;
  error: IError;
};

function EmbedPage({ event, error }: IProps) {
  if (error) {
    return null;
  }

  return (
    <div className={style['lead-embed-wrapper']}>
      <SeoMetaHead pageTitle={`${event?.name}` || "Lead Embed"} />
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

EmbedPage.layout = 'blank';
EmbedPage.authenticate = false;

export default EmbedPage;
