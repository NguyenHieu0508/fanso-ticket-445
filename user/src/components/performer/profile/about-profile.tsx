import { Collapse, Descriptions } from 'antd';
import {
  IPerformer, ISettings, ITeam, IUser
} from 'src/interfaces';
import classNames from 'classnames';
import {
  InstagramOutlined, TikTokOutlined, XOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import { useInView } from 'react-intersection-observer';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import analytics from '@lib/analytics';
import { useRouter } from 'next/router';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';
import style from './about-profile.module.scss';

type IProps = {
  performer: IPerformer;
  defaultActiveKey?: any;
  user?: IPerformer | IUser;
};

export function AboutPerformer({
  performer, defaultActiveKey, user
}: IProps) {
  if (!performer) return null;
  const router = useRouter();
  const { gaCode }: ISettings = useSelector((state: any) => state.settings);
  const { ref, inView } = useInView({
    threshold: 1
  });

  useEffect(() => {
    if (inView) {
      const getAnalytics = analytics({ ga: gaCode });
      getAnalytics.track('Bio Viewed', {
        user_id: user?._id || 'non login',
        profile_id: performer._id
      });
    }
  }, [inView]);

  const replaceURLs = (str: string) => {
    if (!str || str === '<p><br></p>') return 'No bio yet';
    // Todo - need better regex
    const urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
    const result = str.replace(urlRegex, (url: string) => {
      const hrefPattern = new RegExp(`href=["']${url.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}`);
      if (!hrefPattern.test(str)) {
        let hyperlink = url;
        if (!hyperlink.match('^https?:\\/\\/')) {
          hyperlink = `http://${hyperlink}`;
        }
        return `<a href="${hyperlink}" target="_blank" rel="noopener noreferrer">${url}</a>`;
      }
      return url;
    });
    return result;
  };

  const renderHeader = () => (
    <div>
      <Descriptions className={style['performer-info']}>
        <Descriptions.Item>
          {`${performer.firstName} ${performer.lastName}`}
          {' '}
          {(performer.educationInfo || performer.sport) && '('}
          {performer.educationInfo && (
            <>
              {performer.educationInfo.displayName}
              {' '}
              {performer.educationInfo.nickName}
              -
            </>
          )}
          {!!performer.sport && performer.sport.sport}
          {(performer.educationInfo || performer.sport) && ')'}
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
              {performer.bio && (
                <p
                  className={style.bio}
                  // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: replaceURLs(performer.bio) }}
                  ref={ref}
                />
              )}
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
              {performer.country !== 'US'
                && (
                  <>
                    {' '}
                    {performer.country}
                  </>
                )}
            </Descriptions.Item>
            {(!!performer.jersey && !!performer.position) && (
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
                {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                <a href={`https://www.instagram.com/${performer.instagram}`} target="_blank" rel="noreferrer noopener" className="atlaskit-smart-link">
                  <div className="js-react-root">
                    <span className="loader-wrapper">
                      <span>
                        <span aria-expanded="false" aria-haspopup="true" data-testid="hover-card-trigger-wrapper">
                          <a href={`https://www.instagram.com/${performer.instagram}`} target="_blank" rel="noreferrer noopener" role="button" data-testid="inline-card-resolved-view" className="css-118vsk3">
                            <span data-testid="inline-card-icon-and-title" className="css-1cwva94">
                              <span className="smart-link-title-wrapper css-0">
                                &nbsp;
                                Instagram (@
                                {performer.instagram}
                                )
                              </span>
                            </span>
                          </a>
                        </span>
                      </span>
                    </span>
                  </div>
                </a>
              </Descriptions.Item>
            )}
            {performer.tiktok && (
              <Descriptions.Item>
                <TikTokOutlined />
                &nbsp;
                <a href={`https://www.tiktok.com/${performer.tiktok.charAt(0) === '@' ? performer.tiktok : `@${performer.tiktok}`}`} target="_blank" rel="noopener noreferrer">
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
                Website :
                <a href={`https://${performer.personalWeb}`} target="_blank" rel="noopener noreferrer">
                  &nbsp;
                  {performer.personalWeb}
                </a>
              </Descriptions.Item>
            )}
          </Descriptions>
          {!!performer?.teams?.length && (
            <Descriptions.Item span={3}>
              <h4>Teams</h4>
              {performer.teams.map((team: ITeam) => {
                const { pathname, query, as } = getTeamLinkProps(team);

                return (
                  <div key={`${team._id}`}>
                    <Link href={{ pathname: `${pathname}/${team.slug || team._id}`, query }} as={`${as}/${team.slug || team._id}`}>
                      {team.name}
                    </Link>
                  </div>
                );
              })}

            </Descriptions.Item>
          )}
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
