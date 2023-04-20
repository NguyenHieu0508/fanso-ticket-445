import { VideoPlayer } from '@components/common';
import { Button, Modal } from 'antd';
import { useState } from 'react';

function ViewTeaserBtn({
  teaser
}) {
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
      <Button className="teaser-btn" type="link" onClick={() => setOpenModal(true)}>
        View teaser
      </Button>
      <Modal
        key="teaser_video"
        title="Teaser video"
        open={openModal}
        footer={null}
        onCancel={() => setOpenModal(false)}
        width={650}
        destroyOnClose
        className="modal-teaser-preview"
      >
        <VideoPlayer
          key={teaser?._id}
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
    </>
  );
}

export default ViewTeaserBtn;
