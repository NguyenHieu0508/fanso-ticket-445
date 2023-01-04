import { IUIConfig } from '@interfaces/ui-config';
import { truncate } from 'lodash';
import Head from 'next/head';
import { connect } from 'react-redux';

export interface IPageTitleProps {
  title: string;
  ui?: IUIConfig;
}

function PageTitle({
  title,
  ui
}: IPageTitleProps) {
  const itemTitle = `${ui.siteName} | ${truncate(title)} `;

  return (
    <Head>
      <title>{itemTitle}</title>
    </Head>
  );
}

PageTitle.defaultProps = {
  ui: {} as any
};

const mapStates = (state: any) => ({
  ui: state.ui
});

export default connect(mapStates)(PageTitle);
