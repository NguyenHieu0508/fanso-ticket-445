import {
  PerformerBlockCountriesForm
} from '@components/performer/block-countries-form';
import { updateUserSuccess } from '@redux/user/actions';
import {
  blockService
} from '@services/index';
import { message } from 'antd';
import { useState } from 'react';
import { ConnectedProps, connect } from 'react-redux';
import useCountries from 'src/hooks/use-countries';
import {
  IBlockCountries,
  IPerformer
} from 'src/interfaces';

interface IProps {
  performer: IPerformer;
}

const mapStatesToProps = () => ({});

const mapDispatchToProps = {
  updateUserSuccess
};

const connector = connect(mapStatesToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

function PerformerBlockCountriesList(props: IProps & PropsFromRedux) {
  const countries = useCountries();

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
    performer
  } = props;

  return (
    <PerformerBlockCountriesForm
      onFinish={handleUpdateBlockCountries}
      updating={submitting}
      blockCountries={performer?.blockCountries || { countryCodes: [] }}
      countries={countries}
    />
  );
}

export default connector(PerformerBlockCountriesList);
