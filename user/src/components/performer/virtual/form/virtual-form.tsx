import { AvatarUpload } from '@components/user/avatar-upload';
import { CoverUpload } from '@components/user/cover-upload';
import { Alert, message } from 'antd';
import { IPerformer, ISettings } from 'src/interfaces';
import { useSelector } from 'react-redux';
import analytics from '@lib/analytics';
import { teamService } from '@services/team.service';
import { useState } from 'react';
import style from './virtual-form.module.scss';

type Props = {
  virtualPerformer: IPerformer;
};

export function VirtualPerformerForm({ virtualPerformer }: Props) {
  const { gaCode }: ISettings = useSelector((state: any) => state.settings);
  const getAnalytics = analytics({ ga: gaCode });
  const [coverUrl, setCoverUrl] = useState(virtualPerformer?.cover || '/default-banner.jpeg');

  const onAvatarUploaded = (data: any) => {
    message.success('Avatar uploaded successful');
    getAnalytics.track('Upload Photo For Virtual Member', {
      user_id: virtualPerformer._id,
      photo_id: data.response.data._id
    });
  };

  const onCoverUploaded = (data: any) => {
    setCoverUrl(data.response.data.url);
    message.success('Cover uploaded successfully');
    getAnalytics.track('Upload Cover For Virtual Member', {
      user_id: virtualPerformer._id,
      photo_id: data.response.data._id
    });
  };

  return (
    <div className={style['performer-profile']}>
      <div
        className={style['top-profile']}
        style={{
          backgroundImage: `url(${coverUrl})`
        }}
      >
        <div className={style['cover-upload']}>
          <CoverUpload
            uploadUrl={teamService.uploadCoverForMember(virtualPerformer._id)}
            onUploaded={onCoverUploaded}
            image={virtualPerformer.cover}
            options={{ fieldName: 'cover' }}
          />
        </div>
      </div>
      <div className={style['main-profile']}>
        <div className={style['avatar-upload']}>
          <AvatarUpload
            uploadUrl={teamService.uploadAvatarForMember(virtualPerformer._id)}
            onUploaded={onAvatarUploaded}
            image={virtualPerformer.avatar}
          />
        </div>
        <div className={style['m-user-name']}>
          <div className={style.name}>
            {virtualPerformer?.name || 'N/A'}
          </div>
          <div className={style.username}>
            {`@${virtualPerformer.username || 'n/a'}`}
          </div>
        </div>
      </div>
      <Alert
        type="info"
        message={(
          <div className="text-center">
            You can upload avatar and cover for this member
          </div>
        )}
      />
    </div>
  );
}

export default VirtualPerformerForm;
