import {
  FireOutlined, PictureOutlined, VideoCameraOutlined, AudioOutlined, VideoCameraAddOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import FeedForm from '@components/post/form';
import { IPerformer } from '@interfaces/index';
import { message } from 'antd';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import SeoMetaHead from '@components/common/seo-meta-head';
import { checkDarkmode } from '@lib/index';
import classNames from 'classnames';
import style from './create.module.scss';

function CreatePost() {
  const router = useRouter();
  const theme = useSelector((state: any) => state.ui.theme);
  const user: IPerformer = useSelector((state: any) => state.user.current);

  const [chosenType, setChosenType] = useState(false);
  const [type, setType] = useState('');

  useEffect(() => {
    if (!user || !user.verifiedDocument) {
      message.warning('Your ID documents are not verified yet! You could not post any content right now.');
      router.back();
    }
  }, []);

  return (
    <>
      <SeoMetaHead pageTitle="New Post" />
      <div className="main-container">
        <PageHeading icon={<FireOutlined />} title={` New ${type} Post`} action={() => router.push('/creator/my-post')} />
        <div>
          {!chosenType ? (
            <div className={classNames(
              style['story-switch-type'],
              { [style.darkmode]: checkDarkmode(theme) }
            )}
            >
              <div aria-hidden className={`${style['type-item']} ${style.left}`} onClick={() => { setType('photo'); setChosenType(true); }}>
                <span><PictureOutlined /></span>
                <p>Create a Photo post</p>
              </div>
              <div aria-hidden className={`${style['type-item']} ${style.right}`} onClick={() => { setType('video'); setChosenType(true); }}>
                <span><VideoCameraOutlined /></span>
                <p>Create a Video post</p>
              </div>
              <div aria-hidden className={`${style['type-item']} ${style.right_bottom}`} onClick={() => { setType('text'); setChosenType(true); }}>
                <span>Aa</span>
                <p>Create a Text post</p>
              </div>
              <div aria-hidden className={`${style['type-item']} ${style.right_bottom}`} onClick={() => { setType('audio'); setChosenType(true); }}>
                <span><AudioOutlined /></span>
                <p>Create a Audio post</p>
              </div>
              <div aria-hidden className={`${style['type-item']} ${style.left_bottom}`} onClick={() => { setType('scheduled-streaming'); setChosenType(true); }}>
                <span><VideoCameraAddOutlined /></span>
                <p>Create a Scheduled stream</p>
              </div>
            </div>
          ) : (<FeedForm type={type} discard={() => { setType(''); setChosenType(false); }} />)}
        </div>
      </div>
    </>
  );
}

CreatePost.authenticate = true;

CreatePost.onlyPerformer = true;

export default CreatePost;
