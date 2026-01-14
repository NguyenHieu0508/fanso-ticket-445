import Head from 'next/head';
import { message, Spin } from 'antd';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Page from '@components/common/layout/page';
import { BreadcrumbComponent } from '@components/common';
import { FormSuggestedTopic } from '@components/suggested-topic';
import { suggestedTopicService } from '@services/suggested-topic.service';
import { ISuggestedTopic } from 'src/interfaces';

function UpdateSuggestedTopicPage() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<ISuggestedTopic | null>(null);

  const fetchTopic = async () => {
    try {
      setLoading(true);
      const resp = await suggestedTopicService.findById(id as string);
      setTopic(resp.data);
    } catch (e) {
      message.error('Failed to load topic');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTopic();
    }
  }, [id]);

  return (
    <>
      <Head>
        <title>Update Suggested Topic</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Suggested Topics', href: '/suggested-topics' },
          { title: 'Update' }
        ]}
      />
      <Page>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 50 }}>
            <Spin size="large" />
          </div>
        ) : (
          topic && <FormSuggestedTopic topic={topic} />
        )}
      </Page>
    </>
  );
}

export default UpdateSuggestedTopicPage;
