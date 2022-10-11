import { utilsService } from '@services/index';
import { createRef, useEffect, useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { ISettings } from 'src/interfaces';

interface IProps {
  settings: ISettings;
  handleVerify: Function;
}

export function GoogleReCaptcha(props: IProps) {
  let reCaptchaRef: any;

  useEffect(() => {
    if (!reCaptchaRef) {
      reCaptchaRef = createRef();
    }
  }, []);

  const handleVerifyCaptcha = async (token: string) => {
    const { handleVerify } = props;
    if (token) {
      const resp = await utilsService.verifyRecaptcha(token);
      handleVerify(resp);
    } else {
      handleVerify({ success: false });
    }
  };

  const { settings } = props;
  if (!reCaptchaRef) {
    reCaptchaRef = useRef();
  }
  return (
    <div className="recaptcha-box">
      {settings?.enableGoogleReCaptcha && (
        <ReCAPTCHA
          ref={reCaptchaRef}
          sitekey={settings?.googleReCaptchaSiteKey}
          onChange={(token) => handleVerifyCaptcha(token)}
        />
      )}
    </div>
  );
}
