import { Spin } from 'antd';
import {
  PlusCircleOutlined, MinusCircleOutlined, RotateLeftOutlined, RotateRightOutlined
} from '@ant-design/icons';
import { PhotoProvider } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';

type P = {
  children: any
}

export function PhotoLightBox({ children }: P) {
  return (
    <PhotoProvider
      maskClosable={false}
      pullClosable
      speed={() => 300}
      easing={() => 'ease-in-out'}
      onVisibleChange={(visible) => {
        const { innerWidth } = window;
        const isValid = innerWidth <= 1680 && innerWidth >= 1200;
        if (isValid) {
          visible && document.body.classList.remove('zoomed');
          !visible && document.body.classList.add('zoomed');
        }
      }}
      // eslint-disable-next-line react/no-unstable-nested-components
      toolbarRender={({
        onScale, scale, rotate, onRotate
      }) => (
        <>
          <PlusCircleOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onScale(scale + 1)} />
          <MinusCircleOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onScale(scale - 1)} />
          <RotateLeftOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onRotate(rotate - 90)} />
          <RotateRightOutlined className="PhotoView-Slider__toolbarIcon" onClick={() => onRotate(rotate + 90)} />
        </>
      )}
      loadingElement={<Spin />}
      brokenElement={<p style={{ color: '#fff' }}>Oops! Photo is broken</p>}
    >
      {children}
    </PhotoProvider>
  );
}

export default PhotoLightBox;
