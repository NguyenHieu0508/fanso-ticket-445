import { Button, message } from 'antd';
import { useAudioRecorder } from '@sarafhbk/react-audio-recorder';
import {
  PauseOutlined, AudioOutlined, PlayCircleOutlined, PauseCircleOutlined
} from '@ant-design/icons';
import { useEffect } from 'react';
import './audio-recorder.module.scss';
import moment from 'moment';

interface IProps {
  onFinish: Function;
  isActive: boolean;
  onClose: Function;
  onStartStopRecord: Function;
  getTimeRecord: Function;
}

export const AudioRecorder = ({
  onFinish, isActive, onClose, onStartStopRecord, getTimeRecord
}: IProps) => {
  const {
    audioResult,
    timer,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    status
  } = useAudioRecorder();

  const handleStartStop = () => {
    if (['recording', 'paused'].includes(status)) {
      stopRecording();
      onClose();
      onStartStopRecord(false);
      getTimeRecord(timer);
    } else {
      startRecording();
      onStartStopRecord(true);
    }
  };

  useEffect(() => {
    onFinish(audioResult);
  }, [audioResult]);

  useEffect(() => {
    if (timer >= 900) {
      message.error('The maximum duration of the recording is 15 minutes');
      stopRecording();
      onClose();
      onStartStopRecord(false);
      getTimeRecord(timer);
    }
  }, [timer]);

  return (
    <div className={isActive ? 'audio-recorder active' : 'audio-recorder'}>
      <div className="recorder">
        {status !== 'idle' && (
        <div className="timer">
          {moment.utc(timer * 1000).format('m:ss')}
        </div>
        )}
        <div className="microphone">
          <div className={status === 'recording' ? 'waves active' : 'waves'} />
          <Button className="start-btn" onClick={() => handleStartStop()}>
            {['recording', 'paused'].includes(status) ? <PauseOutlined /> : <AudioOutlined />}
          </Button>
        </div>
        <p className="mic-txt">Tap to start recording</p>
        {status !== 'idle' && (
        <div className="btn-grps">
          {status === 'recording' && (
          <Button onClick={pauseRecording}>
            <PauseCircleOutlined />
            {' '}
            Pause
          </Button>
          )}
          {status === 'paused' && (
          <Button onClick={resumeRecording}>
            <PlayCircleOutlined />
            {' '}
            Resume
          </Button>
          )}
        </div>
        )}
      </div>
    </div>
  );
};
