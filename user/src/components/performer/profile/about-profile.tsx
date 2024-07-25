import { formatDate } from '@lib/date';
import { Collapse, Descriptions } from 'antd';
import { IPerformer } from 'src/interfaces';
import { COUNTRIES } from 'src/constants/countries';
import classNames from 'classnames';
import style from './about-profile.module.scss';

type IProps = {
  performer: IPerformer;
  defaultActiveKey?: any;
}

export function AboutPerformer({
  performer, defaultActiveKey
}: IProps) {
  if (!performer) return null;
  const country = performer?.country && COUNTRIES.find((c) => c.code === performer.country);

  const replaceURLs = (str: string) => {
    if (!str) return 'No bio yet';

    const urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
    const result = str.replace(urlRegex, (url: string) => {
      let hyperlink = url;
      if (!hyperlink.match('^https?:\\/\\/')) {
        hyperlink = `http://${hyperlink}`;
      }
      return `<a href="${hyperlink}" target="_blank" rel="noopener noreferrer">${url}</a>`;
    });

    return result;
  };

  // const stringReplace = (str: string) => {
  //   if (!str) return '';
  //   const stringArray = str.split('-');
  //   const result = stringArray.map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  //   return result;
  // };

  const renderCountry = () => {
    if (!country) return 'BIOGRAPHY';

    return (
      <div>
        <p
          className={style.bio}
            // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: replaceURLs(performer.bio || 'No bio yet...') }}
        />
        {/* <p> */}
        <Descriptions className={style['performer-info']}>
          {(performer.firstName) && <Descriptions.Item label="First Name">{performer.firstName}</Descriptions.Item>}
          {(performer.lastName) && <Descriptions.Item label="Last Name">{performer.lastName}</Descriptions.Item>}
        </Descriptions>
        <Descriptions className={style['performer-info']}>
          {(performer.education) && (
          <Descriptions.Item label="School">
            {performer.education.charAt(0).toUpperCase() + performer.education.slice(1)}
          </Descriptions.Item>
          )}
          {(performer.team) && <Descriptions.Item label="Sport">{performer.team.charAt(0).toUpperCase() + performer.team.slice(1)}</Descriptions.Item>}
        </Descriptions>
      </div>
    );
  };

  return (
    <div className={classNames(
      style['about-block']
    )}
    >
      <Collapse defaultActiveKey={defaultActiveKey} bordered={false} accordion>
        <Collapse.Panel
          header={renderCountry()}
          key="1"
        >
          <Descriptions className={style['performer-info']}>
            {performer.position && <Descriptions.Item label="Position">{performer.position}</Descriptions.Item>}
            {performer.jersey && <Descriptions.Item label="Jersey">{performer.jersey}</Descriptions.Item>}
            {performer.state && <Descriptions.Item label="State">{performer.state}</Descriptions.Item>}
            {performer.city && <Descriptions.Item label="City">{performer.city}</Descriptions.Item>}
            {performer.previousSchoolName && <Descriptions.Item label="Previous School Name">{performer.previousSchoolName}</Descriptions.Item>}
            {performer.instagram && <Descriptions.Item label="Instagram">{performer.instagram}</Descriptions.Item>}
            {performer.tiktok && <Descriptions.Item label="TikTok">{performer.tiktok}</Descriptions.Item>}
            {performer.twitter && <Descriptions.Item label="Twitter/X">{performer.twitter}</Descriptions.Item>}
            {performer.personalWeb && <Descriptions.Item label="Website">{performer.personalWeb}</Descriptions.Item>}
          </Descriptions>

        </Collapse.Panel>
      </Collapse>
    </div>
  );
}

AboutPerformer.defaultProps = {
  defaultActiveKey: null
};

export default AboutPerformer;
