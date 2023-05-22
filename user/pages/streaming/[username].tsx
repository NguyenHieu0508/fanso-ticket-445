import nextCookie from 'next-cookies';
import { performerService } from '@services/performer.service';
import { redirect404, redirectTo } from '@lib/utils';
import { streamService } from '@services/stream.service';
import PageTitle from '@components/common/page-title';
import ModelLiveWrapper from '@components/streaming/viewer/model-live-wrapper';

function ModelLiveStream({
  performer,
  stream
}) {
  return (
    <>
      <PageTitle title={`View live stream of ${performer.username}`} />
      <ModelLiveWrapper performer={performer} stream={stream} />
    </>
  );
}

ModelLiveStream.layout = 'stream';
ModelLiveStream.authenticate = true;
ModelLiveStream.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const headers = { Authorization: token };
    const resp = await performerService.findOne(
      query.username,
      headers
    );
    const performer = resp.data;

    if (!performer.isSubscribed) {
      redirectTo(`/${performer.username}?msg=${encodeURI('Please subscribe to join live chat!')}`, ctx);
      return;
    }

    const stream = await streamService.joinPublicChat(performer._id, headers);
    return {
      performer,
      stream: stream.data
    };
  } catch (e) {
    redirect404(ctx);
  }
}

export default ModelLiveStream;
