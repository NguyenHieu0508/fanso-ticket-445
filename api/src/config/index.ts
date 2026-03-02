import app from './app';
import file from './file';
import email from './email';
import image from './image';
import s3 from './s3';
import agora from './agora';
import queue from './queue';

export default () => ({
  app,
  file,
  email,
  image,
  s3,
  agora,
  queue
});
