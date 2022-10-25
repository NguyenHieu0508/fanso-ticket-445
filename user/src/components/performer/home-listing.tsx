import { Carousel } from 'antd';
import { chunk } from 'lodash';
import { ICountry, IPerformer } from 'src/interfaces';

import PerformerCard from './card';

interface IProps {
  performers: IPerformer[];
  countries: ICountry[];
}

export function HomePerformers(props: IProps) {
  const { performers, countries } = props;
  const chunkPerformers = chunk(performers, 4);
  return (
    <div className="sug-content">
      <Carousel swipeToSlide arrows dots={false}>
        {chunkPerformers.length > 0 && chunkPerformers.map((arr: any, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <div key={`newaa_${index}`}>
            {arr.length > 0 && arr.map((p) => <PerformerCard countries={countries} performer={p} key={p._id} />)}
          </div>
        ))}
      </Carousel>
    </div>
  );
}
