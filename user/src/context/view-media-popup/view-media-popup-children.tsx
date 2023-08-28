/* eslint-disable no-nested-ternary */
import Video from 'yet-another-react-lightbox/plugins/video';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import Captions from 'yet-another-react-lightbox/plugins/captions';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Download from 'yet-another-react-lightbox/plugins/download';
import { useViewPopup } from './view-media-popup-container';

import 'yet-another-react-lightbox/plugins/thumbnails.css';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/counter.css';

function ViewMediaPopupChildren() {
  const {
    show, closePopup, content, index
  } = useViewPopup();
  const slides = (content && content?.length > 0)
    ? content.map((d) => (d.type.includes('photo') ? (
      // get file photo
      {
        src: d?.url || '/no-image.jpg',
        width: d?.width || 1024,
        height: d?.height || 1024
      }
    ) : d.type.includes('video') ? (
    // get file video
      {
        type: 'video' as const,
        width: d?.width || 1920,
        height: d?.height || 1080,
        poster: d?.thumbnails[0] || '/no-image.jpg',
        sources: [
          {
            src: d?.url || '/no-image.jpg',
            type: d?.mimeType || 'video/mp4'
          }
        ]
      }
    ) : null)) : [];

  return show && slides.length && slides.length > 0 && (
    <Lightbox
      open={show}
      index={index}
      close={closePopup.bind(this)}
      slides={slides}
      plugins={[Zoom, Video, Thumbnails,
        Captions, Counter, Download
      ]}
      animation={{ zoom: 3000 }}
      zoom={{
        maxZoomPixelRatio: 100,
        zoomInMultiplier: 2,
        doubleTapDelay: 300,
        doubleClickDelay: 300,
        doubleClickMaxStops: 2,
        keyboardMoveDistance: 50,
        wheelZoomDistanceFactor: 100,
        pinchZoomDistanceFactor: 100,
        scrollToZoom: true
      }}
      carousel={{ preload: slides.length > 3 ? 2 : 1 }}
      thumbnails={{
        position: 'bottom',
        width: 120,
        height: 80
      }}
    />
  );
}

export default ViewMediaPopupChildren;
