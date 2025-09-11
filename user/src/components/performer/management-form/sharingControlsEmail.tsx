// components/support/SupportForm.tsx
import {
  Button, Input, Typography, Row, Col
} from 'antd';
import { CopyOutlined } from '@ant-design/icons';
import { IPerformer, ITeam } from 'src/interfaces';
import getConfig from 'next/config';
import { getPerformerLinkProps } from '@lib/common';
import style from './sharingControlsEmail.module.scss';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { publicRuntimeConfig } = getConfig();

interface IProps {
  performer: IPerformer;
  team?: ITeam
}

export default function sharingControlsEmail({ performer, team }: IProps) {
  const base = publicRuntimeConfig.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://booster.club';
  const { as } = getPerformerLinkProps(performer);
  const sharePath = `${as}`;
  const shareLink = `${base}${sharePath}`;
  const sampleText = `My team, the ${performer.teams[0]?.name}, has created a booster page. We'd love your support so our team can go to games, have equipment, and be successful. For becoming a supporter, you get behind-the-scenes access to our content feed and booster site.

${shareLink}

Thank you, ${performer.firstName}`;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  };

  return (
    <div className={style.container}>
      <Title level={2} className={style.pageTitle}>
        Send your booster link to family and friends
      </Title>
      {/* Share Link */}
      <Row gutter={12} align="middle" className={style.shareRow}>
        <Col span={24}>
          <Text strong className={style.label}>Share Link:</Text>
        </Col>
        <Col flex="auto">
          <Input
            value={shareLink}
            readOnly
            className={style.linkInput}
            aria-label="Share link"
          />
        </Col>
        <Col>
          <Button
            icon={<CopyOutlined />}
            aria-label="Copy link"
            onClick={() => copy(shareLink)}
          />
        </Col>
      </Row>
      {/* Sample text */}
      <div className={style.sampleWrap}>
        <Text strong className={style.label}>Sample text:</Text>
        <div className={style.sampleBox}>
          <TextArea
            value={sampleText}
            readOnly
            autoSize={{ minRows: 8 }}
            className={style.sampleText}
          />
          <Button
            className={style.copyCornerBtn}
            icon={<CopyOutlined />}
            onClick={() => copy(sampleText)}
            aria-label="Copy sample text"
          />
        </div>
      </div>

      <div className={style.helperNote}>
        You can text, email, or share the links or text to help boosters find you.
      </div>
    </div>
  );
}
