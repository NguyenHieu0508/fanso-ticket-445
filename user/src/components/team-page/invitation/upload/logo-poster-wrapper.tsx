import { AvatarUpload } from '@components/user/avatar-upload';
import { CoverUpload } from '@components/user/cover-upload';
import { useEffect, useState } from 'react';
import style from './logo-poster-wrapper.module.scss';

type Props = {
  getAvatarFile: Function,
  getPosterFile: Function;
  isResetPhoto: boolean;
};

export default function LogoAndCoverWrapper({ getAvatarFile, getPosterFile, isResetPhoto }: Props) {
  const [posterUrl, setPosterUrl] = useState('/default-banner.jpeg');

  useEffect(() => {
    if (isResetPhoto) {
      setPosterUrl('/default-banner.jpeg');
    }
  }, [isResetPhoto]);

  const onAvatarUploaded = (data: any) => {
    getAvatarFile(data.file);
  };

  const onPosterUploaded = (data: any) => {
    setPosterUrl(data.base64);
    getPosterFile(data.file);
  };

  return (
    <div className={style['performer-profile']}>
      <div
        className={style['top-profile']}
        style={{
          backgroundImage: `url(${posterUrl})`
        }}
      >
        <div className={style['cover-upload']}>
          <CoverUpload
            onUploaded={onPosterUploaded}
            image={posterUrl}
            options={{ fieldName: 'cover' }}
          />
        </div>
      </div>
      <div className={style['main-profile']}>
        <div className={style['avatar-upload']}>
          <AvatarUpload
            onUploaded={onAvatarUploaded}
            image="/no-avatar.jpg"
            isResetPhoto={isResetPhoto}
          />
        </div>
        {/* <div className={style['m-user-name']}>
          <div className={style.username}>
            @n/a
          </div>
          <div className={style.name}>
            N/A
          </div>
        </div> */}
      </div>
    </div>
  );
}
