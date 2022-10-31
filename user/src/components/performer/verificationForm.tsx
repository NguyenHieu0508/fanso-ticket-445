import { ImageUpload } from '@components/file';
import { authService, performerService } from '@services/index';
import {
  Button, Col, Form, Image,
  message, Row
} from 'antd';
import { useEffect, useState } from 'react';
import { IPerformer } from 'src/interfaces';

import style from './verificationForm.module.less';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

interface IProps {
  onFinish: Function;
  user: IPerformer;
  updating: boolean;
}

export function PerformerVerificationForm(props: IProps) {
  let idVerificationFileId: string;

  let documentVerificationFileId: string;

  const [idImage, setIdImage] = useState('');
  const [documentImage, setDocumentImage] = useState('');

  useEffect(() => {
    const { user } = props;
    if (user.documentVerification) {
      documentVerificationFileId = user?.documentVerification?._id;
      setDocumentImage(user?.documentVerification?.url);
    }
    if (user.idVerification) {
      idVerificationFileId = user?.idVerification?._id;
      setIdImage(user?.idVerification?.url);
    }
  }, []);

  const onFileUploaded = (type, file) => {
    if (file && type === 'idFile') {
      idVerificationFileId = file?.response?.data?._id;
      setIdImage(file?.response?.data.url);
    }
    if (file && type === 'documentFile') {
      documentVerificationFileId = file?.response?.data?._id;
      setDocumentImage(file?.response?.data.url);
    }
  };

  const {
    onFinish, updating
  } = props;

  const documentUploadUrl = performerService.getDocumentUploadUrl();
  const headers = {
    authorization: authService.getToken()
  };
  return (
    <Form
      {...layout}
      name="nest-messages"
      onFinish={(values) => {
        if (!idVerificationFileId || !documentVerificationFileId) {
          return message.error('ID documents are required', 5);
        }
        const data = { ...values };
        data.idVerificationId = idVerificationFileId;
        data.documentVerificationId = documentVerificationFileId;
        return onFinish(data);
      }}
      labelAlign="left"
      className="account-form"
    >
      <Row>
        <Col xs={24} sm={24} md={12}>
          <Form.Item
            labelCol={{ span: 24 }}
            label="Your government issued ID"
            className={style['model-photo-verification']}
          >
            <div className={style['document-upload']}>
              <ImageUpload accept="image/*" headers={headers} uploadUrl={documentUploadUrl} onUploaded={() => onFileUploaded('idFile', documentUploadUrl)} />
              {idImage ? (
                <Image alt="id-img" src={idImage} style={{ margin: 5, height: '150px' }} />
              ) : <img src="/front-id.png" height="150px" alt="id-img" />}
            </div>
            <div className="ant-form-item-explain" style={{ textAlign: 'left' }}>
              <ul className={style['list-issued-id']}>
                <li>Government-issued ID card</li>
                <li>National Id card</li>
                <li>Passport</li>
                <li>Driving license</li>
              </ul>
            </div>
          </Form.Item>
        </Col>
        <Col xs={24} sm={24} md={12}>
          <Form.Item
            labelCol={{ span: 24 }}
            label="Your selfie with your ID and handwritten note"
            className={style['model-photo-verification']}
          >
            <div className={style['document-upload']}>
              <ImageUpload accept="image/*" headers={headers} uploadUrl={documentUploadUrl} onUploaded={() => onFileUploaded('documentFile', documentUploadUrl)} />
              {documentImage ? (
                <Image alt="id-img" src={documentImage} style={{ margin: 5, height: '150px' }} />
              ) : <img src="/holding-id.jpg" height="150px" alt="holding-id" />}
            </div>
            <div className="ant-form-item-explain" style={{ textAlign: 'left' }}>
              <ul className={style['list-issued-id']}>
                <li>
                  On a blank piece of white paper write your name, today&apos;s date and our website address
                  {' '}
                  {window.location.hash}
                </li>
                <li>Hold your paper and your ID so we can clearly see hoth</li>
                <li>Take a selfie of you, your ID and your handwritten note. All three elements (you, your ID and your writting) must be clearly visible without copying or editing</li>
              </ul>
            </div>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item className="text-center">
        <Button className="primary" type="primary" htmlType="submit" disabled={updating} loading={updating}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}
