import Document, {
  Html, Head, Main, NextScript, DocumentContext
} from 'next/document';
import { settingService } from '@services/setting.service';
import { StyleProvider, createCache, extractStyle } from '@ant-design/cssinjs';

interface IProps{
  favicon: string;
}

function CustomDocument({ favicon }: IProps) {
  return (
    <Html>
      <Head>
        <link rel="icon" href={favicon || '/favicon.ico'} sizes="64x64" />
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
  const originalRenderPage = ctx.renderPage;
  ctx.renderPage = () => originalRenderPage({
    enhanceApp: (App) => (props) => (
      <StyleProvider cache={cache}>
        <App {...props} />
      </StyleProvider>
    )
  });

  const [initialProps, settings] = await Promise.all([
    Document.getInitialProps(ctx),
    settingService.valueByKeys([
      'favicon'
    ])
  ]);
  // 1.1 extract style which had been used
  const style = extractStyle(cache, true);
  return {
    ...initialProps,
    favicon: settings?.favicon,
    styles: (
      <>
        {initialProps.styles}
        {/* 1.2 inject css */}
        {/* eslint-disable-next-line react/no-danger */}
        <style dangerouslySetInnerHTML={{ __html: style }} />
      </>
    )
  };
};

export default CustomDocument;
