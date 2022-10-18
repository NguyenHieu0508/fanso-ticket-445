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
import { useState } from 'react';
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

function BlockCountries(props: IProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleUpdateBlockCountries = async (data: IBlockCountries) => {
    const { performer, updateUserSuccess: onUpdateSuccess } = props;
    try {
      setSubmitting(true);
      const resp = await blockService.blockCountries(data);
      onUpdateSuccess({ ...performer, blockCountries: resp.data });
      message.success('Changes saved');
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const {
    performer, countries
  } = props;

  return (
    <Layout>
      <PageTitle title="Block Countries" />
      <div className="main-container user-account">
        <PageHeading title="Block Countries" icon={<StopOutlined />} />
        <PerformerBlockCountriesForm
          onFinish={handleUpdateBlockCountries}
          updating={submitting}
          blockCountries={performer?.blockCountries || { countryCodes: [] }}
          countries={countries}
        />
      </div>
    </Layout>
  );
}

BlockCountries.authenticate = true;
BlockCountries.onlyPerformer = true;

const mapStates = (state: any) => ({
  currentUser: state.user.current,
  countries: state.utils.countries
});
const mapDispatch = {
  updateUserSuccess
};
export default connect(mapStates, mapDispatch)(BlockCountries);
