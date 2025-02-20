import Analytics from 'analytics';
import googleTagManager from '@analytics/google-tag-manager';

function analytics(payload: any) {
  const { ga } = payload;

  return Analytics({

    app: 'booster',
    plugins: [
      googleTagManager({
        containerId: ga
      })
    ]
  });
}

export default analytics;
