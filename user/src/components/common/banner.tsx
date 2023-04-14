import { IBanner } from '@interfaces/banner';
import { Carousel, Image } from 'antd';

interface IProps {
  banners: IBanner[];
}

export function Banner({ banners }: IProps) {
  return (
    <>
      {banners && banners.length > 0
        && (
          <Carousel effect="fade" adaptiveHeight autoplay swipeToSlide arrows dots={false}>
            {banners.map((item) => (
              // eslint-disable-next-line jsx-a11y/control-has-associated-label
              <a key={item._id} href={(item.link || null)} target="_.blank">
                <Image preview={false} src={item?.photo?.url} alt="banner" key={item._id} />
              </a>
            ))}
          </Carousel>
        )}
    </>
  );
}
