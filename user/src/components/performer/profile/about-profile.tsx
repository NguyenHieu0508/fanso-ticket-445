import { Collapse, Descriptions } from 'antd';
import { IPerformer, IUser } from 'src/interfaces';
import classNames from 'classnames';
import {
  InstagramOutlined, TikTokOutlined, XOutlined
} from '@ant-design/icons';
import style from './about-profile.module.scss';

type IProps = {
  performer: IPerformer;
  defaultActiveKey?: any;
  user?: IUser;
}

export function AboutPerformer({
  performer, defaultActiveKey, user
}: IProps) {
  if (!performer) return null;
  const replaceURLs = (str: string) => {
    if (!str || str === '<p><br></p>') return 'No bio yet';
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

  const renderHeader = () => (
    <div>
      <Descriptions className={style['performer-info']}>
        <Descriptions.Item>
          {`${performer.firstName} ${performer.lastName}`}
          {' '}
          {(performer.education || performer.team) && '('}
          {performer.education && (
          <>
            {' '}
            {performer.education.displayName}
            {' '}
            {performer.education.nickName}
            -
          </>
          )}
          {!!performer.team && performer.team.sport}
          {(performer.education || performer.team) && ')'}
        </Descriptions.Item>
      </Descriptions>
    </div>
  );

  return (
    <div className={classNames(
      style['about-block']
    )}
    >
      <Collapse defaultActiveKey={defaultActiveKey} bordered={false} accordion>
        <Collapse.Panel
          header={renderHeader()}
          key="1"
        >
          <Descriptions className={style['performer-info']}>
            <Descriptions.Item span={3}>
              <p
                className={style.bio}
            // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: (user._id === performer._id || performer.bio) ? replaceURLs(performer.bio || 'No bio yet...') : '' }}
              />
            </Descriptions.Item>
            <Descriptions.Item span={3}>
              {performer.city}
              {performer.state && performer.city
            && (
            <>
              ,
              &nbsp;
            </>
            )}
              {performer.state}
              &nbsp;
              { performer.country !== 'US'
             && (
             <>
               {' '}
               {performer.country}
             </>
             )}
            </Descriptions.Item>
            {!!performer.jersey && (
            <Descriptions.Item span={3}>
              {performer.jersey}
              &nbsp;
              -
              &nbsp;
              {performer.position}
            </Descriptions.Item>
            )}
            {!!performer.previousSchoolName && <Descriptions.Item label="Previously" span={3}>{performer.previousSchoolName}</Descriptions.Item>}
            {performer.instagram && (
            <Descriptions.Item>
              <InstagramOutlined />
              &nbsp;
              {/* <a href={`https://instagram.com/${performer.instagram}`} target="_blank" rel="noopener noreferrer nofollow" className="atlaskit-smart-link">
                {performer.instagram}
              </a> */}
              <a href={`https://instagram.com/${performer.instagram}`} target="_blank" rel="noopener noreferrer nofollow" className={style['custom-instagram-link']}>
                <div className={style['custom-instagram-card']}>
                  <div className={style['custom-instagram-info']}>
                    <div className={style['custom-instagram-username']}>{performer.instagram}</div>
                  </div>
                </div>
              </a>
            </Descriptions.Item>
            )}
            {performer.tiktok && (
            <Descriptions.Item>
              <TikTokOutlined />
              &nbsp;
              <a href={`https://www.tiktok.com/${performer.tiktok}`} target="_blank" rel="noopener noreferrer">
                {performer.tiktok}
              </a>
            </Descriptions.Item>
            )}
            {performer.twitter && (
            <Descriptions.Item>
              <XOutlined />
              &nbsp;
              <a href={`https://x.com/${performer.twitter}`} target="_blank" rel="noopener noreferrer">
                {' '}
                {performer.twitter}
              </a>
            </Descriptions.Item>
            )}
            {performer.personalWeb && (
            <Descriptions.Item>
              <a href={`https://${performer.personalWeb}`} target="_blank" rel="noopener noreferrer">
                {' '}
                {performer.personalWeb}
              </a>
            </Descriptions.Item>
            )}
          </Descriptions>
        </Collapse.Panel>
      </Collapse>
    </div>
  );
}

AboutPerformer.defaultProps = {
  defaultActiveKey: null,
  user: null
};

export default AboutPerformer;
