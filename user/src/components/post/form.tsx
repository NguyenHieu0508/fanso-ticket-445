import {
  DeleteOutlined, PictureOutlined, PlayCircleOutlined, SmileOutlined, VideoCameraAddOutlined, UploadOutlined
} from '@ant-design/icons';
import UploadList from '@components/file/list-media';
import { feedService } from '@services/index';
import {
  Button, Col, DatePicker,
  Form, Image, Input, InputNumber, message, Modal, Popover, Progress, Radio,
  Row, Select, Tooltip, Upload
} from 'antd';
import moment from 'moment';
import getConfig from 'next/config';
import Router from 'next/router';
import { useReducer, useState } from 'react';
import { IFeed, IUIConfig } from 'src/interfaces';
import { debounce } from 'lodash';
import dynamic from 'next/dynamic';
import { PreviewAudioPlayer, AudioRecorder } from '@components/file';
import { convertBlobUrlToFile } from '@lib/file';
import { validateMessages } from '@lib/message';
import dayjs from 'dayjs';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { useSelector } from 'react-redux';
import AddPollDurationForm from './add-poll-duration';
import style from './form.module.scss';

const VideoPlayer = dynamic(() => (import('@components/video/player/video-player')), { ssr: false });
const Emotions = dynamic(() => (import('@components/common/emotions')), { ssr: false });

const { TextArea } = Input;

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

function getBase64(img, callback) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

interface IProps {
  type?: string;
  discard?: Function;
  feed?: IFeed
}

export function FeedForm({
  type, discard, feed
}: IProps) {
  const { theme } = useSelector((state: any) => state.ui) as IUIConfig;
  const [uploading, setUploading] = useState<boolean>(false);
  const [fileList, setFileList] = useState<any[]>(feed?.files || []);
  const [fileIds, setFileIds] = useState<any[]>(feed?.fileIds || []);
  const [pollList, setPollList] = useState<any[]>(feed?.polls || []);
  const [openPollDuration, setOpenPollDuration] = useState<boolean>(false);
  const [expirePollTime, setExpirePollTime] = useState<Number>(7);
  const [expiredPollAt, setExpiredPollAt] = useState<any>(moment().endOf('day').add(7, 'days').toDate());
  // eslint-disable-next-line no-nested-ternary
  const [intendedFor, setIntendedFor] = useState(!feed?.isSale ? 'subscriber' : feed?.isSale && feed?.price ? 'sale' : 'follower');
  const [text, setText] = useState(feed?.text);
  const [thumbnail, setThumbnail] = useState<any>(feed?.thumbnail);
  const [thumbnailId, setThumbnailId] = useState<string>(feed?.thumbnailId);
  const [thumbnailBlob, setThumbnailBlob] = useState<any>(null);
  const [streamingScheduled, setStreamingScheduled] = useState<any>(feed?.streamingScheduled ? dayjs(feed?.streamingScheduled) : dayjs().add(1, 'd').startOf('d'));

  const [teaser, setTeaser] = useState<any>(feed?.teaser);
  const [teaserId, setTeaserId] = useState<string>(feed?.teaserId);
  const [isShowPreviewTeaser, setIsShowPreviewTeaser] = useState<boolean>(false);
  const [openAudioRecorder, setOpenAudioRecorder] = useState(false);
  const [audioUrl, setAudioUrl] = useState((feed?.files && feed?.files[0] && feed?.files[0]?.url) || '');
  const [, setTimeRecord] = useState(0);
  const [isRecord, setIsRecord] = useState(false);

  const [_, forceUpdate] = useReducer((x) => x + 1, 0);
  const [formRef] = Form.useForm();

  const handleDeleteFile = (field: string) => {
    if (field === 'thumbnail') {
      setThumbnail(null);
      setThumbnailId(null);
    }
    if (field === 'teaser') {
      setTeaser(null);
      setTeaserId(null);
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

  const removeFile = async (file) => {
    setFileList(fileList.filter((f) => f?._id !== file?._id || f?.uid !== file?.uid));
    setFileIds(fileIds.filter((id) => id !== file?._id));
  };

  const onEmojiClick = (emoji) => {
    setText(`${text} ${emoji} `);
  };

  const beforeUploadFiles = (file, listFile) => {
    if (listFile.indexOf(file) === (listFile.length - 1)) {
      setFileList([...fileList, ...listFile]);
    }
  };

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
  const beforeUploadAudio = async (file) => {
    if (!(file.type).includes('audio') && !(file.type).includes('video')) {
      message.error('Only mp3 or mp4 files are uploaded');
      return false;
    }

    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    audio.src = URL.createObjectURL(file);

    // eslint-disable-next-line func-names
    audio.onloadedmetadata = function () {
      window.URL.revokeObjectURL(audio.src);
      if (audio.duration <= 900.99) {
        if (fileList[0]) {
          setAudioUrl('');
          setFileList([]);
        }
        getBase64(file, (url) => {
          setAudioUrl(url);
        });
        setFileList([file]);
        return true;
      }
      message.error('The maximum duration of an audio file is 15 minutes');
      return false;
    };
    // audio.src = URL.createObjectURL(file);
    return true;
  };

  const beforeUploadRecord = async (blob) => {
    // delete if there are files
    if (fileList[0]) {
      setAudioUrl('');
      setFileList([]);
    }
    const file = blob && await convertBlobUrlToFile(blob, `record_audio_${new Date().getTime()}`);
    setFileList([file]);
    setAudioUrl(blob);
    return true;
  };
  const onStartStopRecord = (value) => {
    setIsRecord(value);
  };

  const getTimeRecord = (timer) => {
    setTimeRecord(timer);
  };

  const beforeUploadteaser = async (file) => {
    const { publicRuntimeConfig: config } = getConfig();
    const isLt2M = file.size / 1024 / 1024 < (config.MAX_SIZE_TEASER || 200);
    if (!isLt2M) {
      message.error(`File is too large please provide an video ${config.MAX_SIZE_TEASER || 200}MB or below`);
      return false;
    }
    setTeaser(file);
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

    if ((fileIds.length + fileList.length) > 12) {
      message.error('You can upload maximum 12 files!');
      return;
    }
    const formValues = {
      ...payload
    };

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
    // upload media
    let _fileIds = fileIds;
    if (fileList.length > 0) {
      await fileList.reduce(async (lp, fileItem) => {
        await lp;
        if (!['uploading', 'done'].includes(fileItem.status) && !fileItem._id) {
          try {
            const result = fileItem;
            result.status = 'uploading';
            let resp: any = {};
            if (fileItem.type.indexOf('image') > -1) {
              resp = await feedService.uploadPhoto(result, {}, (r) => onUploading(result, r));
            } else if (fileItem.type.indexOf('video') > -1) {
              resp = await feedService.uploadVideo(result, {}, (r) => onUploading(result, r));
            } else if (fileItem.type.indexOf('audio') > -1) {
              resp = await feedService.uploadAudio(result, {}, (r) => onUploading(result, r));
            }
            result._id = resp.data._id;
            _fileIds = [..._fileIds, ...[resp.data._id]];
          } catch (e) {
            message.error(`File ${fileItem.name} error!`);
          }
        }
        return Promise.resolve();
      }, Promise.resolve());
    }

    // upload teaser
    let _teaserId = teaserId;
    if (teaser && !teaser._id) {
      const resp = await feedService.uploadTeaser(teaser, {}, (r) => onUploading(teaser, r)) as any;
      _teaserId = resp.data._id;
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
    formValues.fileIds = _fileIds;
    formValues.teaserId = _teaserId;
    formValues.thumbnailId = _thumbnailId;
    formValues.type = type;
    formValues.streamingScheduled = streamingScheduled.toDate();

    try {
      !feed ? await feedService.create(formValues) : await feedService.update(feed._id, formValues);
      message.success('Posted successfully!');
      Router.push('/creator/my-post');
    } catch {
      message.success('Something went wrong, please try again later');
      setUploading(false);
    }
  };

  return (
    <div className={classNames(style['feed-form'], {
      [style.darkmode]: checkDarkmode(theme)
    })}
    >
      <Form
        form={formRef}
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
            <TextArea showCount value={text} onChange={(e) => setText(e.target.value)} className={style['feed-input']} minLength={1} maxLength={300} rows={3} placeholder={!fileIds.length ? 'Compose new post...' : 'Add a description'} allowClear />
            <Popover className="emotion-popover" content={<Emotions onEmojiClick={onEmojiClick} />} title={null} trigger="click">
              <span className={style['grp-emotions']}>
                <SmileOutlined />
              </span>
            </Popover>
          </div>
        </Form.Item>
        {['video', 'photo', 'audio'].includes(type) && (
          <Form.Item>
            <Radio.Group value={intendedFor} onChange={(e) => setIntendedFor(e.target.value)}>
              <Radio key="subscriber" value="subscriber">Only for Subscribers</Radio>
              <Radio key="sale" value="sale">Pay per View</Radio>
              <Radio key="follower" value="follower">Free for Everyone</Radio>
            </Radio.Group>
          </Form.Item>
        )}
        {intendedFor === 'sale' && (
          <Form.Item label="Price" name="price" rules={[{ required: true, message: 'Please add the price' }]}>
            <InputNumber min={1} />
          </Form.Item>
        )}
        {['video', 'photo'].includes(type) && (
          <Form.Item>
            <UploadList
              type={type}
              files={fileList}
              remove={removeFile}
              onAddMore={beforeUploadFiles}
              uploading={uploading}
            />
          </Form.Item>
        )}
        {['audio'].includes(type) && (
          <Form.Item>
            {audioUrl && (
              <div className={style['audio-wrapper']}>
                <div className={style['audio-file']}>
                  <PreviewAudioPlayer source={audioUrl} />
                  <Button
                    className={style['audio-remove']}
                    type="primary"
                    onClick={() => { removeFile(fileList[0]); setAudioUrl(null); }}
                  >
                    <DeleteOutlined />
                  </Button>
                </div>
              </div>
            )}
            <div className={style['audio-actions']}>
              <AudioRecorder
                getTimeRecord={getTimeRecord}
                isActive={openAudioRecorder}
                onStartStopRecord={onStartStopRecord}
                onFinish={(file) => beforeUploadRecord(file)}
                onClose={() => setOpenAudioRecorder(false)}
              />

              <Upload
                className={style['audio-upload-btn']}
                key="upload_record"
                customRequest={() => false}
                accept="audio/*, video/*"
                beforeUpload={beforeUploadAudio}
                maxCount={1}
                disabled={uploading || isRecord || openAudioRecorder}
                showUploadList={false}
              >
                <Button>
                  <UploadOutlined />
                  {' '}
                  Upload record
                </Button>
              </Upload>
            </div>
          </Form.Item>
        )}
        {['scheduled-streaming'].includes(type) && (
          <Form.Item label="Scheduled for streaming">
            <DatePicker
              showTime={{ format: 'HH:mm' }}
              onChange={(v) => setStreamingScheduled(v)}
              disabledDate={(current) => current && current < dayjs().endOf('d')}
              defaultValue={streamingScheduled}
            />
          </Form.Item>
        )}
        <Row>
          <Col md={8} xs={24}>
            <Form.Item label="Add a poll here">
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
                  <Input disabled={!!feed} placeholder="Question" maxLength={100} />
                </Form.Item>
                <Input
                  disabled={!!feed?._id}
                  className={style['poll-input']}
                  placeholder="Poll 1"
                  defaultValue={pollList.length > 0 && pollList[0]?._id ? pollList[0]?.description : pollList[0] || ''}
                  onChange={(e) => onChangePoll(0, e.target.value)}
                  maxLength={100}
                />
                <Input
                  disabled={!!feed?._id || !pollList.length}
                  placeholder="Poll 2"
                  className={style['poll-input']}
                  defaultValue={pollList.length > 1 && pollList[1]?._id ? pollList[1]?.description : pollList[1] || ''}
                  onChange={(e) => onChangePoll(1, e.target.value)}
                  maxLength={100}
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
                      maxLength={100}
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
            </Form.Item>
          </Col>
          {openPollDuration && <AddPollDurationForm onAddPollDuration={onChangePollDuration} openDurationPollModal={openPollDuration} />}
          {thumbnail && (thumbnail?.url || thumbnailBlob) && (
            <Col md={8} xs={12}>
              <Form.Item label="Thumbnail" className="text-center">
                <div style={{ display: 'inline-block', position: 'relative' }}>
                  <Button
                    type="primary"
                    onClick={() => handleDeleteFile('thumbnail')}
                    style={{
                      position: 'absolute', top: 2, left: 2, zIndex: 1
                    }}
                  >
                    <DeleteOutlined />
                  </Button>
                  <Image alt="thumbnail" src={thumbnail?.url || thumbnailBlob} width="150px" />
                </div>
              </Form.Item>
            </Col>
          )}
          {teaser && (
            <Col md={8} xs={12}>
              <Form.Item label="Teaser">
                <div className={style['f-upload-list']}>
                  <div className={style['f-upload-item']}>
                    <div
                      className={style['f-upload-thumb']}
                      aria-hidden
                      onClick={() => setIsShowPreviewTeaser(!!teaser)}
                    >
                      <span className="f-thumb-vid">
                        <PlayCircleOutlined />
                      </span>
                    </div>
                    <div className={style['f-upload-name']}>
                      <Tooltip title={teaser?.name}>{teaser?.name}</Tooltip>
                    </div>
                    <div className={style['f-upload-size']}>
                      {(teaser.size / (1024 * 1024)).toFixed(2)}
                      {' '}
                      MB
                    </div>
                    <Button className={style['f-remove']} type="primary" onClick={() => handleDeleteFile('teaser')}>
                      <DeleteOutlined />
                    </Button>
                    {teaser.percent ? <Progress percent={Math.round(teaser.percent)} /> : null}
                  </div>
                </div>
              </Form.Item>
            </Col>
          )}
        </Row>
        <div className={style['submit-btns']}>
          {['video', 'photo', 'audio', 'scheduled-streaming'].includes(type) && [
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
              <Button type="primary">
                <PictureOutlined />
                {' '}
                Add thumbnail
              </Button>
            </Upload>
          ]}
          {['video'].includes(type) && [
            <Upload
              key="upload_teaser"
              customRequest={() => true}
              accept={'video/*'}
              beforeUpload={beforeUploadteaser}
              multiple={false}
              showUploadList={false}
              disabled={uploading}
              listType="picture"
            >
              <Button type="primary">
                <VideoCameraAddOutlined />
                {' '}
                Add teaser
              </Button>
            </Upload>
          ]}
        </div>
        <AddPollDurationForm onAddPollDuration={onChangePollDuration} openDurationPollModal={openPollDuration} />
        {feed && (
          <Form.Item
            name="status"
            label="Status"
          >
            <Select>
              <Select.Option key="active" value="active">
                Active
              </Select.Option>
              <Select.Option key="inactive" value="inactive">
                Inactive
              </Select.Option>
            </Select>
          </Form.Item>
        )}
        <div className={style['submit-btns']}>
          <Button
            className="primary"
            htmlType="submit"
            loading={uploading}
            disabled={uploading}
            style={{ marginTop: 5 }}
          >
            SUBMIT
          </Button>
          {(!feed || !feed._id) && (
            <Button
              onClick={() => discard()}
              className="secondary"
              disabled={uploading}
              style={{ marginTop: 5 }}
            >
              DISCARD
            </Button>
          )}
        </div>
      </Form>
      {isShowPreviewTeaser && (
        <Modal
          width={767}
          footer={null}
          onOk={() => setIsShowPreviewTeaser(false)}
          onCancel={() => setIsShowPreviewTeaser(false)}
          open={isShowPreviewTeaser}
          destroyOnClose
        >
          <VideoPlayer
            options={{
              autoplay: true,
              controls: true,
              playsinline: true,
              fluid: true,
              sources: [
                {
                  src: teaser?.url,
                  type: 'video/mp4'
                }
              ]
            }}
          />
        </Modal>
      )}
    </div>
  );
}

FeedForm.defaultProps = {
  type: 'text',
  feed: null,
  discard: () => { }
};

export default FeedForm;
