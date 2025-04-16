import Analytics from 'analytics';
import googleAnalytics from '@analytics/google-analytics';

function analytics(payload: any) {
  const { ga } = payload;

  return Analytics({
    app: 'booster',
    plugins: [
      googleAnalytics({
        measurementIds: [ga]
      })
    ]
  });
}

export default analytics;
