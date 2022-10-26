import {
  FireOutlined,
  PictureOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import FeedForm from '@components/post/form';
import { IPerformer, ISettings } from '@interfaces/index';
import {
  Layout, message
} from 'antd';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';

import style from './create.module.less';

interface IProps {
  user: IPerformer;
  settings: ISettings;
}

function CreatePost(props: IProps) {
  const [chosenType, setChosenType] = useState(false);
  const [type, setType] = useState('');

  useEffect(() => {
    const { user, settings } = props;
    if (!user || !user.verifiedDocument) {
      message.warning('Your ID documents are not verified yet! You could not post any content right now.');
      Router.back();
    }
    // if (settings.paymentGateway === 'stripe' && !user?.stripeAccount?.payoutsEnabled) {
    //   message.warning('You have not connected with stripe. So you cannot post any content right now!');
    //   Router.push('/model/banking');
    // }
  }, []);

  return (
    <Layout>
      <PageTitle title="New Post" />
      <div className="main-container">
        <PageHeading icon={<FireOutlined />} title={` New ${type} Post`} />
        <div>
          {!chosenType ? (
            <div className={style['story-switch-type']}>
              <div aria-hidden className={`${style['type-item']} ${style.left}`} onClick={() => { setType('photo'); setChosenType(true); }}>
                <span><PictureOutlined /></span>
                <p>Create a Photo post</p>
              </div>
              <div aria-hidden className={`${style['type-item']} ${style.right}`} onClick={() => { setType('video'); setChosenType(true); }}>
                <span><VideoCameraOutlined /></span>
                <p>Create a Video post</p>
              </div>
              <div aria-hidden className={`${style['type-item']} ${style.middle}`} onClick={() => { setType('text'); setChosenType(true); }}>
                <span>Aa</span>
                <p>Create a Text post</p>
              </div>
            </div>
          ) : (<FeedForm type={type} discard={() => { setType(''); setChosenType(false); }} />)}
        </div>
      </div>
    </Layout>
  );
}

CreatePost.authenticate = true;

CreatePost.onlyPerformer = true;

const mapStates = (state) => ({
  user: { ...state.user.current },
  settings: { ...state.settings }
});
export default connect(mapStates)(CreatePost);
