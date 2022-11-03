/* eslint-disable no-await-in-loop */
import {
  useState, useEffect, useRef, useCallback
} from 'react';
import {
  Upload, message, Button, Tooltip, Select, Image,
  Input, Form, InputNumber, Radio, Progress, Modal
} from 'antd';
import {
  BarChartOutlined, PictureOutlined, VideoCameraAddOutlined,
  PlayCircleOutlined, DeleteOutlined
} from '@ant-design/icons';
import UploadList from '@components/file/list-media';
import { IFeed } from 'src/interfaces';
import { feedService } from '@services/index';
import { getGlobalConfig } from '@services/config';
import Router from 'next/router';
import moment from 'moment';
import { formatDate } from '@lib/date';
import { SelectPerformerDropdown } from '@components/performer/common/select-performer-dropdown';
import { FormInstance } from 'antd/lib/form';
import { VideoPlayer } from '@components/common';
import AddPollDurationForm from './add-poll-duration';
import style from './feed-form.module.less';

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

export default function FormFeed(props: IProps) {
  let formRef: any;

  let pollIds = [];

  let thumbnailId = null;

  let teaserId = null;

  const [type, setType] = useState('text');
  const [uploading, setUploading] = useState(false);
  const [thumbnail, setThumbnail] = useState(null);
  const [teaser, setTeaser] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [fileIds, setFileIds] = useState([]);
  const [pollList, setPollList] = useState([]);
  const [addPoll, setAddPoll] = useState(false);
  const [openPollDuration, setOpenPollDuration] = useState(false);
  const [expirePollTime, setExpirePollTime] = useState(7);
  const [expiredPollAt, setExpiredPollAt] = useState(moment().endOf('day').add(7, 'days'));
  const [intendedFor, setIntendedFor] = useState('subscriber');
  const [isShowPreviewTeaser, setIsShowPreviewTeaser] = useState(false);

  const [, updateState] = useState();
  const forceUpdate = useCallback(() => updateState({} as any), []);

  useEffect(() => {
    if (!formRef) formRef = useRef();
    const { feed } = props;
    if (feed) {
      setType(feed.type);
      setFileList(feed.files ? feed.files : []);
      setFileIds(feed.fileIds ? feed.fileIds : []);
      // eslint-disable-next-line no-nested-ternary
      setIntendedFor(!feed.isSale ? 'subscriber' : feed.isSale && feed.price ? 'sale' : 'follower');
      setAddPoll(!!feed.pollIds.length);
      setPollList(feed.polls);
      setThumbnail(feed.thumbnail);
      setTeaser(feed.teaser);

      teaserId = feed.teaserId;
      thumbnailId = feed.thumbnailId;
    }
  }, []);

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

  const onsubmit = async (feed, values) => {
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
    const instance = formRef.current as FormInstance;
    await instance.setFieldsValue({
      [field]: val
    });
  };

  const remove = async (file) => {
    setFileList(fileList.filter((f) => (f._id ? f._id !== file._id : f.uid !== file.uid)));
    setFileIds(fileIds.filter((id) => id !== file?._id));
  };

  const beforeUpload = async (file, listFile) => {
    const config = getGlobalConfig();
    if (file.type.includes('image')) {
      const valid = (file.size / 1024 / 1024) < (config.NEXT_PUBLIC_MAX_SIZE_IMAGE || 5);
      if (!valid) {
        message.error(`Image ${file.name} must be smaller than ${config.NEXT_PUBLIC_MAX_SIZE_IMAGE || 5}MB!`);
        return false;
      }
    }
    if (file.type.includes('video')) {
      const valid = (file.size / 1024 / 1024) < (config.NEXT_PUBLIC_MAX_SIZE_TEASER || 200);
      if (!valid) {
        message.error(`Video ${file.name} must be smaller than ${config.NEXT_PUBLIC_MAX_SIZE_TEASER || 200}MB!`);
        return false;
      }
    }
    if (listFile.indexOf(file) === (listFile.length - 1)) {
      const files = await Promise.all(listFile.map((f) => {
        const newFile = f;
        if (newFile.type.includes('video')) return f;
        const reader = new FileReader();
        reader.addEventListener('load', () => { newFile.thumbnail = reader.result; });
        reader.readAsDataURL(newFile);
        return newFile;
      }));
      await setFileList(file.type.includes('video') ? files : [...fileList, ...files]);
      await setUploading(true);
      const newFileIds = file.type.includes('video') ? [] : [...fileIds];
      // eslint-disable-next-line no-restricted-syntax
      for (const fileItem of listFile) {
        try {
          // eslint-disable-next-line no-continue
          if (['uploading', 'done'].includes(fileItem.status) || fileItem._id) continue;
          fileItem.status = 'uploading';
          const resp = (fileItem.type.indexOf('image') > -1 ? await feedService.uploadPhoto(
            fileItem,
            {},
            onUploading.bind(this, fileItem)
          ) : await feedService.uploadVideo(
            fileItem,
            {},
            onUploading.bind(this, fileItem)
          )) as any;
          newFileIds.push(resp.data._id);
          fileItem._id = resp.data._id;
        } catch (e) {
          message.error(`File ${fileItem.name} error!`);
        }
      }
      setUploading(false);
      setFileIds(newFileIds);
    }
    return true;
  };

  const beforeUploadThumbnail = async (file) => {
    if (!file) {
      return;
    }
    const config = getGlobalConfig();
    const valid = file.size / 1024 / 1024 < (config.NEXT_PUBLIC_MAX_SIZE_IMAGE || 5);
    if (!valid) {
      message.error(`Thumbnail must be smaller than ${config.NEXT_PUBLIC_MAX_SIZE_IMAGE || 5}MB`);
      return;
    }
    const reader = new FileReader();
    reader.addEventListener('load', () => { setThumbnail(reader.result); });
    reader.readAsDataURL(file);
    try {
      const resp = await feedService.uploadThumbnail(
        file,
        {},
        onUploading.bind(this, file)
      ) as any;
      thumbnailId = resp.data._id;
    } catch (e) {
      message.error(`Thumbnail file ${file.name} error!`);
    } finally {
      setUploading(false);
    }
  };

  const beforeUploadteaser = async (file) => {
    if (!file) {
      return;
    }
    const config = getGlobalConfig();
    const valid = file.size / 1024 / 1024 < (config.NEXT_PUBLIC_MAX_SIZE_TEASER || 200);
    if (!valid) {
      message.error(`Teaser must be smaller than ${config.NEXT_PUBLIC_MAX_SIZE_TEASER || 200}MB`);
      return;
    }
    setTeaser(file);
    try {
      const resp = await feedService.uploadTeaser(
        file,
        {},
        onUploading.bind(this, file)
      ) as any;
      teaserId = resp.data._id;
    } catch (e) {
      message.error(`teaser file ${file.name} error!`);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (payload: any) => {
    const { feed } = props;
    const formValues = payload;
    if (!formValues.text || !formValues.text.trim()) {
      return message.error('Please add a description');
    }
    if (formValues.price < 0) {
      return message.error('Price must be greater than 0');
    }
    formValues.teaserId = teaserId;
    formValues.thumbnailId = thumbnailId;
    formValues.isSale = intendedFor !== 'subscriber';
    formValues.fileIds = fileIds;
    if (['video', 'photo'].includes(feed?.type || type) && !fileIds.length) {
      return message.error(`Please add ${feed?.type || type} file`);
    }
    await setUploading(true);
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
      onsubmit(feed, formValues);
    } else {
      onsubmit(feed, formValues);
    }
    return false;
  };

  if (!formRef) formRef = useRef();
  const { feed, onDelete } = props;
  return (
    <div className={style['feed-form']}>
      <Form
        {...layout}
        ref={formRef}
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
          label="Select model"
          rules={[
            { required: true, message: 'Please select a model!' }]}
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
          </Select>
        </Form.Item>
        <Form.Item label="Add description" name="text" rules={[{ required: true, message: 'Please add a description' }]}>
          <TextArea className={style['feed-input']} rows={3} placeholder="Add a description" allowClear />
        </Form.Item>
        {['video', 'photo'].includes(type) && (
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
        {['photo', 'video'].includes(type) && (
          <Form.Item label={type === 'video' ? 'Video file' : 'Photo files'}>
            <UploadList
              type={feed?.type || type}
              files={fileList}
              remove={remove.bind(this)}
              onAddMore={beforeUpload.bind(this)}
              uploading={uploading}
            />
          </Form.Item>
        )}
        <div style={{ margin: '15px 0' }}>
          {['video', 'photo'].includes(feed?.type || type) && [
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
