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
import { PureComponent } from 'react';
import { connect } from 'react-redux';

import style from './create.module.less';

interface IProps {
  user: IPerformer;
  settings: ISettings;
}

class CreatePost extends PureComponent<IProps> {
  static authenticate = true;

  static onlyPerformer = true;

  state = {
    chosenType: false,
    type: ''
  };

  componentDidMount() {
    const { user, settings } = this.props;
    if (!user || !user.verifiedDocument) {
      message.warning('Your ID documents are not verified yet! You could not post any content right now.');
      Router.back();
    }
    // if (settings.paymentGateway === 'stripe' && !user?.stripeAccount?.payoutsEnabled) {
    //   message.warning('You have not connected with stripe. So you cannot post any content right now!');
    //   Router.push('/model/banking');
    // }
  }

  render() {
    const { chosenType, type } = this.state;
    return (
      <Layout>
        <PageTitle title="New Post" />
        <div className="main-container">
          <PageHeading icon={<FireOutlined />} title={` New ${type} Post`} />
          <div>
            {!chosenType ? (
              <div className={style['story-switch-type']}>
                <div aria-hidden className={`${style['type-item']} ${style.left}`} onClick={() => this.setState({ type: 'photo', chosenType: true })}>
                  <span><PictureOutlined /></span>
                  <p>Create a Photo post</p>
                </div>
                <div aria-hidden className={`${style['type-item']} ${style.right}`} onClick={() => this.setState({ type: 'video', chosenType: true })}>
                  <span><VideoCameraOutlined /></span>
                  <p>Create a Video post</p>
                </div>
                <div aria-hidden className={`${style['type-item']} ${style.middle}`} onClick={() => this.setState({ type: 'text', chosenType: true })}>
                  <span>Aa</span>
                  <p>Create a Text post</p>
                </div>
              </div>
            ) : (<FeedForm type={type} discard={() => this.setState({ chosenType: false, type: '' })} />)}
          </div>
        </div>
      </Layout>
    );
  }
}
const mapStates = (state) => ({
  user: { ...state.user.current },
  settings: { ...state.settings }
});
export default connect(mapStates)(CreatePost);
