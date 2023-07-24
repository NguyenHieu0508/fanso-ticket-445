import { formatDate } from '@lib/date';
import { Collapse, Descriptions } from 'antd';
import { useMemo } from 'react';
import { IPerformer } from 'src/interfaces';
import { COUNTRIES } from 'src/constants/countries';
import classNames from 'classnames';
import { useSelector } from 'react-redux';
import { checkDarkmode } from '@lib/string';
import style from './table-info.module.scss';

type IProps = {
  performer: IPerformer;
  theme: string;
}

export function PerformerInfo({
  performer,
  theme
}: IProps) {
  const country = useMemo(() => {
    const res = COUNTRIES.find((c) => c.code === performer?.country);
    return res;
  }, [performer.country]);

  // const detectURLs = (str: string) => {
  //   const urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
  //   return str.match(urlRegex);
  // };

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

  const renderCountry = () => {
    if (!performer.country || !country?.flag) return 'BIOGRAPHY';

    return (
      <>
        {country && <img alt="flag" src={country.flag} width="25px" />}
        &nbsp;
        {country.name}
      </>
    );
  };

  return (
    <div className={classNames(
      style['per-info'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <Collapse defaultActiveKey={['1']} bordered={false} accordion>
        <Collapse.Panel
          header={renderCountry()}
          key="1"
        >
          <p
            className={style.bio}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: replaceURLs(performer?.bio) }}
          />
          <Descriptions className={style['performer-info']}>
            {performer?.gender && (
              <Descriptions.Item label="Gender">
                {performer?.gender}
              </Descriptions.Item>
            )}
            {performer?.sexualOrientation && <Descriptions.Item label="Sexual orientation">{performer?.sexualOrientation}</Descriptions.Item>}
            {performer?.dateOfBirth && <Descriptions.Item label="Date of Birth">{formatDate(performer?.dateOfBirth, 'DD/MM/YYYY')}</Descriptions.Item>}
            {performer?.bodyType && <Descriptions.Item label="Body Type">{performer?.bodyType}</Descriptions.Item>}
            {performer?.state && <Descriptions.Item label="State">{performer?.state}</Descriptions.Item>}
            {performer?.city && <Descriptions.Item label="City">{performer?.city}</Descriptions.Item>}
            {performer?.height && <Descriptions.Item label="Height">{performer?.height}</Descriptions.Item>}
            {performer?.weight && <Descriptions.Item label="Weight">{performer?.weight}</Descriptions.Item>}
            {performer?.eyes && <Descriptions.Item label="Eye color">{performer?.eyes}</Descriptions.Item>}
            {performer?.ethnicity && <Descriptions.Item label="Ethnicity">{performer?.ethnicity}</Descriptions.Item>}
            {performer?.hair && <Descriptions.Item label="Hair color">{performer?.hair}</Descriptions.Item>}
            {performer?.butt && <Descriptions.Item label="Butt size">{performer?.butt}</Descriptions.Item>}
          </Descriptions>
        </Collapse.Panel>
      </Collapse>
    </div>
  );
}

export default PerformerInfo;
