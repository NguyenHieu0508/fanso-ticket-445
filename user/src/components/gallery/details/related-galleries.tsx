import { IGallery } from '@interfaces/gallery';
import { Col, Row, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { galleryService } from '@services/gallery.service';
import GalleryCard from '../gallery-card';

type Props = {
  galleryId: string;
  performerId?: string;
};

function RelatedGalleries({
  galleryId,
  performerId = null
}: Props) {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);

  const loadItems = async () => {
    try {
      setLoading(true);
      const query = {
        excludedId: galleryId,
        status: 'active',
        limit: 24
      } as any;
      if (performerId) query.performerId = performerId;
      const res = await galleryService.userSearch(query);
      setItems(res.data.data);

      setLoading(false);
    } catch {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [galleryId]);

  if (loading) return <div className="text-center"><Spin /></div>;
  if (!items.length) return <p>No gallery was found</p>;
  return (
    <Row>
      {items.map((item: IGallery) => (
        <Col xs={12} sm={12} md={6} lg={6} key={item._id}>
          <GalleryCard gallery={item} />
        </Col>
      ))}
    </Row>
  );
}

export default RelatedGalleries;
