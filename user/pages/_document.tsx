import { settingService } from '@services/setting.service';
import Document, {
  DocumentContext,
  Head, Html, Main, NextScript
} from 'next/document';
import { StyleProvider, createCache } from '@ant-design/cssinjs';
import { doExtraStyle } from '../scripts/genAntdCss';

interface P {
  favicon: string;
}

function CustomDocument({ favicon }: P) {
  return (
    <Html>
      <Head>
        <link rel="icon" type="image/x-icon" href={favicon || '/favicon.ico'} sizes="64x64" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge,chrome=1" />
        <meta charSet="utf-8" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

CustomDocument.getInitialProps = async (ctx: DocumentContext) => {
  const cache = createCache();
  let fileName = '';
  const originalRenderPage = ctx.renderPage;
  ctx.renderPage = () => originalRenderPage({
    enhanceApp: (App) => (props) => (
      <StyleProvider cache={cache}>
        <App {...props} />
      </StyleProvider>
    )
  });

  const [initialProps, meta] = await Promise.all([
    Document.getInitialProps(ctx),
    settingService.valueByKeys([
      'favicon'
    ])
  ]);
  // 1.1 extract style which had been used
  fileName = doExtraStyle({
    cache
  });
  return {
    ...initialProps,
    favicon: meta.favicon,
    styles: (
      <>
        {initialProps.styles}
        {/* 1.2 inject css */}
        {fileName && <link rel="stylesheet" href={`/${fileName}`} />}
      </>
    )
  };
};

export default CustomDocument;
