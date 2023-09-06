import { DeleteOutlined, PictureOutlined, SmileOutlined } from '@ant-design/icons';
import { feedService } from '@services/index';
import {
  Button, Col, DatePicker, Row, Select, Upload,
  Form, Image, Input, InputNumber, message, Popover, Radio
} from 'antd';
import moment from 'moment';
import getConfig from 'next/config';
import Router from 'next/router';
import { useReducer, useState } from 'react';
import { IFeed } from 'src/interfaces';
import { debounce } from 'lodash';
import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import style from './form.module.scss';

const Emotions = dynamic(() => (import('@components/common/emotions')), { ssr: false });
const AddPollDurationForm = dynamic(() => (import('./add-poll-duration')), { ssr: false });

const { TextArea } = Input;

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

const validateMessages = {
  required: 'This field is required!'
};

interface IProps {
  feed?: IFeed;
}

function ScheduledStreamingForm({ feed }: IProps) {
  const [uploading, setUploading] = useState<boolean>(false);
  const [pollList, setPollList] = useState<any[]>(feed?.polls || []);
  const [openPollDuration, setOpenPollDuration] = useState<boolean>(false);
  const [expirePollTime, setExpirePollTime] = useState<Number>(7);
  const [expiredPollAt, setExpiredPollAt] = useState<any>(moment().endOf('day').add(7, 'days').toDate());
  const [streamingScheduled, setStreamingScheduled] = useState<any>(dayjs().add(1, 'd').startOf('d'));
  // eslint-disable-next-line no-nested-ternary
  const [intendedFor, setIntendedFor] = useState(!feed?.isSale ? 'subscriber' : feed?.isSale && feed?.price ? 'sale' : 'follower');
  const [text, setText] = useState(feed?.text);
  const [thumbnail, setThumbnail] = useState<any>(feed?.thumbnail);
  const [thumbnailId, setThumbnailId] = useState<string>(feed?.thumbnailId);
  const [thumbnailBlob, setThumbnailBlob] = useState<any>(null);

  const [_, forceUpdate] = useReducer((x) => x + 1, 0);
  const [form] = Form.useForm();

  const handleDeleteFile = (field: string) => {
    if (field === 'thumbnail') {
      setThumbnail(null);
      setThumbnailId('');
    }
  };

  const onUploading = (file, resp: any) => {
    // eslint-disable-next-line no-param-reassign
    file.percent = resp.percentage;
    // eslint-disable-next-line no-param-reassign
    if (file.percent === 100) file.status = 'done';
    forceUpdate();
  };

  const onChangePoll = debounce((index: number, value: string) => {
    const result = pollList;
    result[index] = value;
    setPollList([...result]);
  }, 300);

  const onChangePollDuration = (numberDays) => {
    const date = !numberDays ? moment().endOf('day').add(99, 'years').toDate() : moment().endOf('day').add(numberDays, 'days').toDate();
    setOpenPollDuration(false);
    setExpiredPollAt(date);
    setExpirePollTime(numberDays);
  };

  const onClearPolls = () => setPollList([]);

  const onEmojiClick = (emoji) => setText(`${text} ${emoji} `);

  const beforeUploadThumbnail = async (file) => {
    const { publicRuntimeConfig: config } = getConfig();
    const isLt2M = file.size / 1024 / 1024 < (config.MAX_SIZE_IMAGE || 5);
    if (!isLt2M) {
      message.error(`File is too large please provide an image ${config.MAX_SIZE_IMAGE || 5}MB or below`);
      return false;
    }

    setThumbnailBlob(URL.createObjectURL(file));
    setThumbnail(file);
    return true;
  };

  const onSubmit = async (payload: any) => {
    if (!text.trim()) {
      message.error('Please add a description!');
      return;
    }

    if (text.length > 500) {
      message.error('Description must be at lower 500 characters length');
      return;
    }
    const formValues = { ...payload };
    setUploading(true);
    // create polls
    let pollIds = feed?.pollIds || [];
    // update feed can't edit poll
    if (pollList.length >= 2 && !feed) {
      await pollList.reduce(async (lp, poll) => {
        await lp;
        const resp = await feedService.addPoll({ description: poll?.description || poll, expiredAt: expiredPollAt });
        pollIds = [...pollIds, resp.data._id];
        return Promise.resolve();
      }, Promise.resolve());
    }

    // upload thumbnail
    let _thumbnailId = thumbnailId;
    if (thumbnail && !thumbnail._id) {
      const resp = await feedService.uploadThumbnail(thumbnail, {}, (r) => onUploading(thumbnail, r)) as any;
      _thumbnailId = resp.data._id;
    }

    formValues.isSale = intendedFor === 'sale';
    formValues.pollIds = pollIds;
    formValues.pollExpiredAt = expiredPollAt;
    formValues.streamingScheduled = streamingScheduled.toDate();
    formValues.thumbnailId = _thumbnailId;
    formValues.type = 'scheduled-streaming';

    try {
      !feed ? await feedService.create(formValues) : await feedService.update(feed._id, formValues);
      message.success('Posted successfully!');
      Router.push('/creator/my-post');
    } catch {
      message.success('Something went wrong, please try again later');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="feed-form">
      <Form
        form={form}
        {...layout}
        onFinish={onSubmit}
        validateMessages={validateMessages}
        initialValues={feed || ({
          text: '',
          price: 4.99,
          isSale: false,
          status: 'active'
        })}
        scrollToFirstError
      >
        <Form.Item
          name="text"
          validateTrigger={['onChange', 'onBlur']}
          rules={[{ required: true, message: 'Please add a description' }]}
        >
          <div className={style['input-f-desc']}>
            <TextArea
              showCount
              value={text}
              onChange={(e) => setText(e.target.value)}
              className={style['feed-input']}
              minLength={1}
              maxLength={300}
              rows={3}
              placeholder="Compose new post..."
              allowClear
            />
            <Popover className="emotion-popover" content={<Emotions onEmojiClick={onEmojiClick} />} title={null} trigger="click">
              <span className={style['grp-emotions']}>
                <SmileOutlined />
              </span>
            </Popover>
          </div>
        </Form.Item>
        <Form.Item>
          <Radio.Group value={intendedFor} onChange={(e) => setIntendedFor(e.target.value)}>
            <Radio key="subscriber" value="subscriber">Only for Subscribers</Radio>
            <Radio key="sale" value="sale">Pay per View</Radio>
          </Radio.Group>
        </Form.Item>
        {intendedFor === 'sale' && (
          <Form.Item label="Price" name="price" rules={[{ required: true, message: 'Please add the price' }]}>
            <InputNumber min={1} />
          </Form.Item>
        )}
        <Form.Item label="Scheduled for streaming">
          <DatePicker
            showTime={{ format: 'HH:mm' }}
            onChange={(v) => setStreamingScheduled(v)}
            disabledDate={(current) => current && current < dayjs().endOf('d')}
            defaultValue={streamingScheduled}
          />
        </Form.Item>
        <Row>
          <Col md={8} xs={24}>
            <div className={style['poll-form']}>
              <div className={style['poll-top']}>
                {!feed ? (
                  <span aria-hidden onClick={() => setOpenPollDuration(true)}>
                    Poll duration -
                    {' '}
                    {!expirePollTime ? 'No limit' : `${expirePollTime} days`}
                  </span>
                ) : (<span>Poll</span>)}
              </div>
              <Form.Item
                name="pollDescription"
                className={style['form-item-no-pad']}
                validateTrigger={['onChange', 'onBlur']}
                rules={[{ required: pollList.length > 0, message: 'Please add a question' }]}
              >
                <Input disabled={!!feed} placeholder="Question" />
              </Form.Item>
              <Input
                disabled={!!feed?._id}
                className={style['poll-input']}
                placeholder="Poll 1"
                defaultValue={pollList.length > 0 && pollList[0]?._id ? pollList[0]?.description : pollList[0] || ''}
                onChange={(e) => onChangePoll(0, e.target.value)}
              />
              <Input
                disabled={!!feed?._id || !pollList.length}
                placeholder="Poll 2"
                className={style['poll-input']}
                defaultValue={pollList.length > 1 && pollList[1]?._id ? pollList[1]?.description : pollList[1] || ''}
                onChange={(e) => onChangePoll(1, e.target.value)}
              />
              {pollList.map((poll, index) => {
                if (index === 0 || index === 1) return null;
                return (
                  <Input
                    autoFocus
                    disabled={!!feed?._id}
                    placeholder={`Poll ${index + 1}`}
                    key={poll?.description || poll}
                    value={(poll._id ? poll.description : poll) || ''}
                    className={style['poll-input']}
                    onChange={(e) => onChangePoll(index, e.target.value)}
                  />
                );
              })}
              {!feed && pollList.length > 1 && (
                <p style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <a aria-hidden onClick={() => setPollList(pollList.concat(['']))}>Add another option</a>
                  <a aria-hidden onClick={onClearPolls}>Clear polls</a>
                </p>
              )}
            </div>
          </Col>
          {openPollDuration && <AddPollDurationForm onAddPollDuration={onChangePollDuration} openDurationPollModal={openPollDuration} />}
          {thumbnail && (thumbnail?.url || thumbnailBlob) && (
            <Col md={8} xs={12}>
              <Form.Item label="Thumbnail">
                <div style={{ position: 'relative' }}>
                  <Button type="primary" onClick={() => handleDeleteFile('thumbnail')} style={{ position: 'absolute', top: 2, left: 2 }}><DeleteOutlined /></Button>
                  <Image alt="thumbnail" src={thumbnail?.url || thumbnailBlob} width="150px" />
                </div>
              </Form.Item>
            </Col>
          )}
        </Row>
        <div className={style['submit-btns']}>
          <Upload
            key="upload_thumb"
            customRequest={() => true}
            accept={'image/*'}
            beforeUpload={beforeUploadThumbnail}
            multiple={false}
            showUploadList={false}
            disabled={uploading}
            listType="picture"
          >
            <Button type="primary" style={{ marginRight: 10 }}>
              <PictureOutlined />
              {' '}
              Add thumbnail
            </Button>
          </Upload>
        </div>
        <AddPollDurationForm onAddPollDuration={onChangePollDuration} openDurationPollModal={openPollDuration} />
        {feed && (
          <Form.Item name="status" label="Status">
            <Select>
              <Select.Option key="active" value="active">Active</Select.Option>
              <Select.Option key="inactive" value="inactive">Inactive</Select.Option>
            </Select>
          </Form.Item>
        )}
        <div className="submit-btns">
          <div className="submit-btn">
            <Button
              className="primary"
              htmlType="submit"
              loading={uploading}
              disabled={uploading}
              style={{ marginTop: 5 }}
            >
              SUBMIT
            </Button>
          </div>
          <Button
            onClick={() => Router.back()}
            className="secondary"
            disabled={uploading}
            style={{ marginTop: 5 }}
          >
            DISCARD
          </Button>
        </div>
      </Form>
    </div>
  );
}

ScheduledStreamingForm.defaultProps = {
  feed: null
};

export default ScheduledStreamingForm;
