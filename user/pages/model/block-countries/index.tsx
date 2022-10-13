import { StopOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import {
  PerformerBlockCountriesForm
} from '@components/performer';
import { updateUserSuccess } from '@redux/user/actions';
import {
  blockService
} from '@services/index';
import { Layout, message } from 'antd';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import {
  IBlockCountries,
  ICountry, IPerformer
} from 'src/interfaces';

interface IProps {
  performer: IPerformer;
  countries: ICountry[];
  updateUserSuccess: Function;
}

class BlockCountries extends PureComponent<IProps> {
  static authenticate = true;

  static onlyPerformer = true;

  state = {
    submiting: false
  };

  async handleUpdateBlockCountries(data: IBlockCountries) {
    const { performer, updateUserSuccess: onUpdateSuccess } = this.props;
    try {
      this.setState({ submiting: true });
      const resp = await blockService.blockCountries(data);
      onUpdateSuccess({ ...performer, blockCountries: resp.data });
      this.setState({ submiting: false });
      message.success('Changes saved');
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try againl later');
      this.setState({ submiting: false });
    }
  }

  render() {
    const {
      performer, countries
    } = this.props;
    const { submiting } = this.state;
    return (
      <Layout>
        <PageTitle title="Block Countries" />
        <div className="main-container user-account">
          <PageHeading title="Block Countries" icon={<StopOutlined />} />
          <PerformerBlockCountriesForm
            onFinish={this.handleUpdateBlockCountries.bind(this)}
            updating={submiting}
            blockCountries={performer?.blockCountries || { countryCodes: [] }}
            countries={countries}
          />
        </div>
      </Layout>
    );
  }
}

const mapStates = (state: any) => ({
  currentUser: state.user.current,
  countries: state.utils.countries
});
const mapDispatch = {
  updateUserSuccess
};
export default connect(mapStates, mapDispatch)(BlockCountries);
