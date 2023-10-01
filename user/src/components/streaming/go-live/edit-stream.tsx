import {
  EditOutlined
} from '@ant-design/icons';
import { IStream } from '@interfaces/stream';
import { showError } from '@lib/utils';
import { streamService } from '@services/stream.service';
import {
  Button, Card, Col, Row
} from 'antd';
import { useEffect, useRef, useState } from 'react';

type Props = {
  stream: IStream;
};

function EditStream({
  stream
}: Props) {
  const [s, setStream] = useState(stream);
  const [edit, setEdit] = useState(false);
  const descriptionRef = useRef() as any;

  const editStream = async () => {
    const description = descriptionRef.current.value;
    try {
      if (!stream) return;
      await streamService.editLive(stream._id, { description });
      const newData = {
        ...stream, description
      };
      setStream(newData);
    } catch (e) {
      showError(e);
    } finally {
      setEdit(false);
    }
  };

  const getStream = () => {
    setStream(stream);
  };

  useEffect(() => {
    getStream();
  }, [stream]);

  return (
    <Card bordered={false} bodyStyle={{ padding: 0 }}>
      <Card.Meta
        title={s?.title}
        description={s?.description && (
          <div>
            {edit ? (
              <Row>
                <Col xs={24}>
                  <textarea className="ant-input" ref={descriptionRef} defaultValue={s.description} />
                </Col>
                <Col xs={24}>
                  <Button className="primary" icon={<EditOutlined />} onClick={editStream}>Update</Button>
                </Col>
              </Row>
            ) : (
              <>
                {s.description}
                {' '}
                <EditOutlined onClick={() => setEdit(true)} />
              </>
            )}
          </div>
        )}
      />

    </Card>
  );
}

export default EditStream;
