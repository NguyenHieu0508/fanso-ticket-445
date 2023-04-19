import PhotoPreviewList from '@components/photo/photo-preview-list';
import { IGallery } from '@interfaces/gallery';
import { showError } from '@lib/utils';
import { photoService } from '@services/photo.service';
import { Button, Spin } from 'antd';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

type Props = {
  gallery: IGallery;
};

export const GalleryPhotos = forwardRef(({
  gallery
}: Props, ref) => {
  console.log('gallery')
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    total: 0,
    items: []
  });
  const itemsRef = useRef([]);
  const offset = useRef(0);
  const timeout = useRef(null);
  const limit = 40;
  const loggedIn = useSelector((state: any) => state.auth.loggedIn);
  const viewable = useMemo(() => {
    return loggedIn && (gallery.isSale && gallery.isBought) || (!gallery.isSale && gallery.isSubscribed);
  }, [gallery]);

  const preloadImages = (items) => {
    items.forEach((img) => {
      setTimeout(() => {
        if (img.photo?.url) {
          new Image().src = img?.photo?.url;
        }
      }, 1000);
    });
  };

  const getPhotos = async (query = {}) => {
    try {
      setLoading(true);
      const resp = await photoService.userSearch({
        galleryId: gallery._id,
        limit,
        offset: offset.current * limit,
        ...query
      });
      const newData = [
        ...itemsRef.current,
        ...resp.data.data
      ];
      itemsRef.current = newData;
      setData({
        items: newData,
        total: resp.data.total
      });
      preloadImages(resp.data.data);
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadTimeout = () => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => {
      getPhotos();
    }, 100);
  };

  const loadMore = () => {
    offset.current += limit;
    getPhotos();
  };

  const reload = () => {
    offset.current = 0;
    itemsRef.current = [];
    handleLoadTimeout();
  };

  useImperativeHandle(ref, () => ({
    reload
  }));

  useEffect(() => {
    offset.current = 0;
    itemsRef.current = [];
    handleLoadTimeout();

    return () => {
      if (timeout.current) clearTimeout(timeout.current);
      return null;
    };
  }, [gallery._id]);

  if (loading && !data.items.length) return <div className="text-center"><Spin /></div>;
  if (!data.items.length) return <p className="text-center">No photo was found.</p>;

  return (
    <>
      <PhotoPreviewList isBlur={!viewable} photos={data.items} />
      {loading && <div className="text-center"><Spin /></div>}
      {data.total > data.items.length && (
        <div className="text-center" style={{ margin: 10 }}>
          <Button type="link" disabled={loading} onClick={loadMore}>More photos ...</Button>
        </div>
      )}
    </>
  );
});

export default GalleryPhotos;
