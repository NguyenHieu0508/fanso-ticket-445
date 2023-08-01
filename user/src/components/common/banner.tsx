import { IBanner } from '@interfaces/banner';
import { Carousel } from 'antd';
import Image from 'next/image';

interface IProps {
  banners: IBanner[];
}

export function Banners({ banners }: IProps) {
  if (!banners || !banners.length) return null;
  return (
    <Carousel effect="fade" adaptiveHeight autoplay swipeToSlide arrows dots={false}>
      {banners.map((item) => (
        // eslint-disable-next-line jsx-a11y/control-has-associated-label
        <a key={item._id} href={(item.link || null)} target="_.blank">
          <Image fill src={item?.photo?.url} alt="banner" key={item._id} />
        </a>
      ))}
    </Carousel>
  );
}

export default Banners;
