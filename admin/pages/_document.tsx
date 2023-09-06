import {
  Html, Head, Main, NextScript
} from 'next/document';
import { settingService } from '@services/setting.service';

interface IProps{
  settings: any;
}

function CustomDocument({ settings }: IProps) {
  return (
    <Html>
      <Head>
        <link rel="icon" href={settings?.favicon} sizes="64x64" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

export const getServerSideProps = async () => {
  const resp = await settingService.public();
  return {
    props: { settings: resp?.data }
  };
};

export default CustomDocument;
