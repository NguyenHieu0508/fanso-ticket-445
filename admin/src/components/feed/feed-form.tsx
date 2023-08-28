/* eslint-disable no-await-in-loop */
import {
  useState, useCallback
} from 'react';
import {
  Upload, message, Button, Tooltip, Select, Image,
  Input, Form, InputNumber, Radio, Progress, Modal
} from 'antd';
import {
  BarChartOutlined, PictureOutlined, VideoCameraAddOutlined,
  PlayCircleOutlined, DeleteOutlined, UploadOutlined
} from '@ant-design/icons';
import UploadList from '@components/file/list-media';
import { IFeed } from 'src/interfaces';
import { feedService } from '@services/index';
import Router from 'next/router';
import moment from 'moment';
import { formatDate } from '@lib/date';
import { SelectPerformerDropdown } from '@components/performer/common/select-performer-dropdown';
import getConfig from 'next/config';
import { VideoPlayer } from '@components/common';
import { convertBlobUrlToFile } from '@lib/file';
import dynamic from 'next/dynamic';
import AddPollDurationForm from './add-poll-duration';
import style from './feed-form.module.scss';

const PreviewAudioPlayer = dynamic(() => (import('@components/file/preview-audio-player')), { ssr: false });
const AudioRecorder = dynamic(() => (import('@components/file/audio-recorder')), { ssr: false });

const { TextArea } = Input;
const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};
interface IProps {
  discard?: Function;
  feed?: IFeed;
  onDelete?: Function;
}
const validateMessages = {
  required: 'This field is required!'
};

function getBase64(img, callback) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

function FormFeed({ feed = null, onDelete = null } : IProps) {
  const [formRef] = Form.useForm();

  let pollIds = [];

  let thumbnailId = feed?.teaserId || null;

  let teaserId = feed?.thumbnailId || null;

  const [type, setType] = useState(feed?.type || 'text');
  const [uploading, setUploading] = useState(false);
  const [thumbnail, setThumbnail] = useState(feed?.thumbnail || null);
  const [teaser, setTeaser] = useState(feed?.teaser || null);
  const [fileList, setFileList] = useState(feed?.files ? feed?.files : []);
  const [fileIds, setFileIds] = useState(feed?.fileIds ? feed?.fileIds : []);
  const [pollList, setPollList] = useState(feed?.polls || []);
  const [addPoll, setAddPoll] = useState(!!feed?.pollIds?.length || false);
  const [openPollDuration, setOpenPollDuration] = useState(false);
  const [expirePollTime, setExpirePollTime] = useState(7);
  const [expiredPollAt, setExpiredPollAt] = useState(moment().endOf('day').add(7, 'days'));
  // eslint-disable-next-line no-nested-ternary
  const [intendedFor, setIntendedFor] = useState(!feed?.isSale ? 'subscriber' : feed?.isSale && feed?.price ? 'sale' : 'follower');
  const [isShowPreviewTeaser, setIsShowPreviewTeaser] = useState(false);
  const [openAudioRecorder, setOpenAudioRecorder] = useState(false);
  const [audioUrl, setAudioUrl] = useState(feed?.files?.[0]?.url || '');
  const [, setTimeRecord] = useState(0);
  const [isRecord, setIsRecord] = useState(false);

  const [, updateState] = useState();
  const forceUpdate = useCallback(() => updateState({} as any), []);

  const handleDeleteFile = (field: string) => {
    if (field === 'thumbnail') {
      setThumbnail(null);
      thumbnailId = null;
    }
    if (field === 'teaser') {
      setTeaser(null);
      teaserId = null;
    }
  };

  const onUploading = (file, resp: any) => {
    // eslint-disable-next-line no-param-reassign
    file.percent = resp.percentage;
    // eslint-disable-next-line no-param-reassign
    if (file.percent === 100) file.status = 'done';
    forceUpdate();
  };

  const onAddPoll = async () => {
    setAddPoll(!addPoll);
    if (!addPoll) {
      pollIds = [];
      setPollList([]);
    }
  };

  const onChangePoll = async (index, e) => {
    const { value } = e.target;
    const newItems = [...pollList];
    newItems[index] = value;
    setPollList(newItems);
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

  const onsubmit = async (values) => {
    try {
      !feed ? await feedService.create({ ...values, type }) : await feedService.update(feed._id, { ...values, type: feed.type });
      message.success(`${!feed ? 'Posted' : 'Updated'} successfully!`);
      Router.replace('/feed');
    } catch {
      message.success('Something went wrong, please try again later');
      setUploading(false);
    }
  };

  const onChangePollDuration = async (numberDays) => {
    const date = !numberDays ? moment().endOf('day').add(99, 'years') : moment().endOf('day').add(numberDays, 'days');
    setOpenPollDuration(false);
    setExpiredPollAt(date);
    setExpirePollTime(numberDays);
  };

  const onClearPolls = async () => {
    setPollList([]);
    pollIds = [];
  };

  const setFormVal = async (field: string, val: any) => {
    formRef.setFieldsValue({
      [field]: val
    });
  };

  const remove = async (file) => {
    setFileList(fileList.filter((f) => (f._id ? f._id !== file._id : f.uid !== file.uid)));
    setFileIds(fileIds.filter((id) => id !== file?._id));
  };

  const beforeUploadFiles = async (file, listFile) => {
    const { publicRuntimeConfig: config } = getConfig();
    if (file.type.includes('image')) {
      const valid = (file.size / 1024 / 1024) < (config.MAX_SIZE_IMAGE || 5);
      if (!valid) {
        message.error(`Image ${file.name} must be smaller than ${config.MAX_SIZE_IMAGE || 5}MB!`);
        return false;
      }
    }
    if (file.type.includes('video')) {
      const valid = (file.size / 1024 / 1024) < (config.MAX_SIZE_TEASER || 200);
      if (!valid) {
        message.error(`Video ${file.name} must be smaller than ${config.MAX_SIZE_TEASER || 200}MB!`);
        return false;
      }
    }
    if (listFile.indexOf(file) === (listFile.length - 1)) {
      setFileList([...fileList, ...listFile]);
    }
    return true;
  };

  const beforeUploadThumbnail = async (file) => {
    if (!file) {
      return false;
    }
    const { publicRuntimeConfig: config } = getConfig();
    const isLt2M = file.size / 1024 / 1024 < (config.MAX_SIZE_IMAGE || 5);
    if (!isLt2M) {
      message.error(`File is too large please provide an image ${config.MAX_SIZE_IMAGE || 5}MB or below`);
      return false;
    }
    setThumbnail(file);
    return true;
  };

  const beforeUploadteaser = async (file) => {
    if (!file) {
      return false;
    }
    const { publicRuntimeConfig: config } = getConfig();
    const isLt2M = file.size / 1024 / 1024 < (config.MAX_SIZE_TEASER || 200);
    if (!isLt2M) {
      message.error(`File is too large please provide an video ${config.MAX_SIZE_TEASER || 200}MB or below`);
      return false;
    }
    setTeaser(file);
    return true;
  };

  const submit = async (payload: any) => {
    const formValues = payload;
    if (!formValues.text || !formValues.text.trim()) {
      return message.error('Please add a description');
    }
    if (formValues.price < 0) {
      return message.error('Price must be greater than 0');
    }
    formValues.isSale = intendedFor !== 'subscriber';
    if (['video', 'photo', 'audio'].includes(feed?.type || type) && !fileList.length) {
      return message.error(`Please add ${feed?.type || type} file`);
    }
    await setUploading(true);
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
      const resp = await feedService.uploadTeaser(teaser as any, {}, (r) => onUploading(teaser, r)) as any;
      _teaserId = resp.data._id;
    }
    // upload thumbnail
    let _thumbnailId = thumbnailId;
    if (thumbnail && !thumbnail._id) {
      const resp = await feedService.uploadThumbnail(thumbnail as any, {}, (r) => onUploading(thumbnail, r)) as any;
      _thumbnailId = resp.data._id;
    }
    formValues.fileIds = _fileIds;
    formValues.teaserId = _teaserId;
    formValues.thumbnailId = _thumbnailId;
    // upload polls
    if (addPoll && pollList.length < 2) {
      return message.error('Polls must have at least 2 options');
    } if (addPoll && pollList.length >= 2) {
      // eslint-disable-next-line no-restricted-syntax
      for (const poll of pollList) {
        try {
          // eslint-disable-next-line no-continue
          if (!poll.length || poll._id) continue;
          const resp = await feedService.addPoll({
            description: poll,
            expiredAt: expiredPollAt
          });
          if (resp && resp.data) {
            pollIds = [...pollIds, resp.data._id];
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.log('err_create_poll', await e);
        }
      }
      formValues.pollIds = pollIds;
      formValues.pollExpiredAt = expiredPollAt;
      onsubmit(formValues);
    } else {
      onsubmit(formValues);
    }
    return false;
  };

  return (
    <div className={style['feed-form']}>
      <Form
        {...layout}
        form={formRef}
        onFinish={(values) => {
          submit(values);
        }}
        validateMessages={validateMessages}
        initialValues={feed || ({
          type: 'text',
          text: '',
          price: 4.99
        } as IFeed)}
      >
        <Form.Item
          name="fromSourceId"
          label="Select creator"
          rules={[
            { required: true, message: 'Please select a creator!' }]}
        >
          <SelectPerformerDropdown
            showAll
            defaultValue={feed && (feed?.fromSourceId || '')}
            onSelect={(val) => setFormVal('fromSourceId', val)}
          />
        </Form.Item>
        <Form.Item name="type" label="Select post type" rules={[{ required: true }]}>
          <Select value={type} onChange={(val) => setType(val)}>
            <Select.Option value="text">Text</Select.Option>
            <Select.Option value="video">Video</Select.Option>
            <Select.Option value="photo">Photos</Select.Option>
            <Select.Option value="audio">Audio</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item label="Add description" name="text" rules={[{ required: true, message: 'Please add a description' }]}>
          <TextArea className={style['feed-input']} rows={3} placeholder="Add a description" allowClear />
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
          <Form.Item label="Price" name="price" rules={[{ required: true, message: 'Please add a price' }]}>
            <InputNumber min={1} />
          </Form.Item>
        )}
        {thumbnail && (
          <Form.Item label="Thumbnail">
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <Button type="primary" onClick={() => handleDeleteFile('thumbnail')} style={{ position: 'absolute', top: 2, right: 2 }}><DeleteOutlined /></Button>
              <Image alt="thumbnail" src={thumbnail?.url} width="200px" />
            </div>
          </Form.Item>
        )}
        {teaser && (
          <Form.Item label="Teaser">
            <div className={style['f-upload-list']}>
              <div className={style['f-upload-item']}>
                <div
                  aria-hidden
                  className={style['f-upload-thumb']}
                  onClick={() => setIsShowPreviewTeaser(!!teaser)}
                >
                  <a href={teaser?.url} target="_blank" rel="noreferrer">
                    <span className={style['f-thumb-vid']}>
                      <PlayCircleOutlined />
                    </span>
                  </a>
                </div>
                <div className={style['f-upload-name']}>
                  <Tooltip title={teaser?.name}>{teaser?.name}</Tooltip>
                </div>
                <div className={style['f-upload-size']}>
                  {(teaser.size / (1024 * 1024)).toFixed(2)}
                  {' '}
                  MB
                </div>
                <span className={style['f-remove']}>
                  <Button type="primary" onClick={() => handleDeleteFile('teaser')}>
                    <DeleteOutlined />
                  </Button>
                </span>
                {teaser.percent && <Progress percent={Math.round(teaser.percent)} />}
              </div>
            </div>
          </Form.Item>
        )}
        {addPoll
          && (
            <Form.Item label="Add Polls">
              <div className={style['poll-form']}>
                <div className={style['poll-top']}>
                  {!feed ? (
                    <>
                      <span aria-hidden="true" onClick={() => setOpenPollDuration(true)}>
                        Poll duration -
                        {' '}
                        {!expirePollTime ? 'No limit' : `${expirePollTime} days`}
                      </span>
                      <a aria-hidden="true" onClick={() => onAddPoll()}>x</a>
                    </>
                  )
                    : (
                      <span>
                        Poll expiration
                        {' '}
                        {formatDate(feed?.pollExpiredAt)}
                      </span>
                    )}
                </div>
                <Form.Item
                  name="pollDescription"
                  className={style['form-item-no-pad']}
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[
                    { required: true, message: 'Please add a question' }
                  ]}
                >
                  <Input placeholder="Question" />
                </Form.Item>
                {/* eslint-disable-next-line no-nested-ternary */}
                <Input disabled={!!feed?._id} className={style['poll-input']} placeholder="Poll 1" value={pollList && pollList.length > 0 && pollList[0]._id ? pollList[0].description : pollList[0] ? pollList[0] : ''} onChange={onChangePoll.bind(this, 0)} />
                {/* eslint-disable-next-line no-nested-ternary */}
                <Input disabled={!!feed?._id || !pollList.length} className={style['poll-input']} placeholder="Poll 2" value={pollList && pollList.length > 1 && pollList[1]._id ? pollList[1].description : pollList[1] ? pollList[1] : ''} onChange={onChangePoll.bind(this, 1)} />

                {pollList.map((poll, index) => {
                  if (index === 0 || index === 1) return null;
                  // eslint-disable-next-line react/no-array-index-key
                  return <Input disabled={!!feed?._id} key={`poll_${index}`} placeholder={`Poll ${index + 1}`} value={(poll._id ? poll.description : poll) || ''} className={style['poll-input']} onChange={onChangePoll.bind(this, index)} />;
                })}
                {!feed && pollList.length > 1 && (
                  <p style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <a aria-hidden onClick={() => setPollList(pollList.concat(['']))}>Add another option</a>
                    <a aria-hidden onClick={() => onClearPolls()}>
                      Clear polls
                    </a>
                  </p>
                )}
              </div>
            </Form.Item>
          )}
        {['audio'].includes(feed?.type || type) && (
          <Form.Item>
            {audioUrl && (
              <div className={style['audio-wrapper']}>
                <div className={style['audio-file']}>
                  <PreviewAudioPlayer source={audioUrl} />
                  <Button
                    className={style['audio-remove']}
                    type="primary"
                    onClick={() => { remove(fileList[0]); setAudioUrl(null); }}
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
        {['photo', 'video'].includes(type) && (
          <Form.Item label={type === 'video' ? 'Video file' : 'Photo files'}>
            <UploadList
              type={feed?.type || type}
              files={fileList}
              remove={remove.bind(this)}
              onAddMore={beforeUploadFiles.bind(this)}
              uploading={uploading}
            />
          </Form.Item>
        )}
        <div style={{ margin: '15px 0' }}>
          {['video', 'photo', 'audio'].includes(feed?.type || type) && [
            <Upload
              key="upload_thumb"
              customRequest={() => true}
              accept={'image/*'}
              beforeUpload={beforeUploadThumbnail.bind(this)}
              multiple={false}
              showUploadList={false}
              disabled={uploading}
              listType="picture"
            >
              <Button type="primary">
                <PictureOutlined />
                {' '}
                Add Thumbnail
              </Button>
            </Upload>
          ]}
          {['video'].includes(feed?.type || type) && [
            <Upload
              key="upload_teaser"
              customRequest={() => true}
              accept={'video/*'}
              beforeUpload={beforeUploadteaser.bind(this)}
              multiple={false}
              showUploadList={false}
              disabled={uploading}
              listType="picture"
            >
              <Button type="primary" style={{ marginLeft: 15 }}>
                <VideoCameraAddOutlined />
                {' '}
                Add Teaser
              </Button>
            </Upload>
          ]}
          <Button disabled={addPoll || (!!(feed && feed._id))} type="primary" style={{ marginLeft: '15px' }} onClick={() => onAddPoll()}>
            <BarChartOutlined style={{ transform: 'rotate(90deg)' }} />
            {' '}
            Add Polls
          </Button>
        </div>
        <AddPollDurationForm onAddPollDuration={onChangePollDuration.bind(this)} openDurationPollModal={openPollDuration} />
        <div className={style['submit-btns']}>
          <Button
            type="primary"
            htmlType="submit"
            style={{ marginRight: '20px' }}
            loading={uploading}
            disabled={uploading}
          >
            {!feed ? 'POST' : 'UPDATE'}
          </Button>
          {feed && (
            <Button
              style={{ marginRight: '20px' }}
              loading={uploading}
              disabled={uploading}
              onClick={() => onDelete(feed._id)}
            >
              Delete
            </Button>
          )}
          <Button
            onClick={() => Router.back()}
            loading={uploading}
            disabled={uploading}
          >
            Discard
          </Button>
        </div>
      </Form>

      <Modal
        width={767}
        footer={null}
        onOk={() => setIsShowPreviewTeaser(false)}
        onCancel={() => setIsShowPreviewTeaser(false)}
        visible={isShowPreviewTeaser}
        destroyOnClose
      >
        <VideoPlayer
          {...{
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
    </div>
  );
}

export default FormFeed;
