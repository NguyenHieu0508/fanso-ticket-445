import Analytics from 'analytics';
import googleTagManager from '@analytics/google-tag-manager';
import googleAnalytics from '@analytics/google-analytics';

function analytics(payload: any) {
  const { ga } = payload;

  return Analytics({

    app: 'booster',
    plugins: [
      googleTagManager({
        containerId: ga
      }),
      googleAnalytics({
        measurementIds: [ga]
      })
    ]
  });
}

export default analytics;
