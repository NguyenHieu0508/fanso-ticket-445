import { useEffect, useState } from 'react';
import {
  Input, Button, Select, Form
} from 'antd';
import { isNil, omitBy } from 'lodash';
import { ArrowUpOutlined, ArrowDownOutlined, FilterOutlined } from '@ant-design/icons';
import { ICountry, IBody } from '@interfaces/index';
import { utilsService } from '@services/utils.service';
import { IPerformerCategory } from '@interfaces/performer-category';
import { performerCategoryService } from '@services/perfomer-category.service';

interface IProps {
  onSubmit: Function;
}

function PerformerAdvancedFilter({
  onSubmit
}: IProps) {
  const [showMore, setShowMore] = useState(false);
  const [bodyInfo, setBodyInfo] = useState<IBody>({} as IBody);
  const [countries, setCountries] = useState<ICountry[]>([]);
  const [categories, setCategories] = useState<IPerformerCategory[]>([]);

  const {
    heights = [], weights = [], bodyTypes = [], genders = [], sexualOrientations = [], ethnicities = [],
    hairs = [], eyes = [], butts = [], ages = []
  } = bodyInfo;

  const handleSubmit = (changedVal, allVal) => {
    const submitData = { ...allVal };
    // eslint-disable-next-line no-nested-ternary
    submitData.isFreeSubscription = submitData.isFreeSubscription === 'false' ? false : submitData.isFreeSubscription === 'true' ? true : '';
    onSubmit(omitBy(submitData, isNil));
  };

  const getData = async () => {
    const [bodyInfoResp, countriesResp, categoriesResp] = await Promise.all([
      utilsService.bodyInfo(),
      utilsService.countriesList(),
      performerCategoryService.search()
    ]);
    setBodyInfo(bodyInfoResp);
    setCountries(countriesResp);
    setCategories(categoriesResp.data.data);
  };

  useEffect(() => {
    getData();
  }, []);

  return (
    <Form
      style={{ width: '100%' }}
      onValuesChange={handleSubmit.bind(this)}
    >
      <div className="filter-block custom">
        <Form.Item className="filter-item" name="q">
          <Input
            placeholder="Enter keyword"
          />
        </Form.Item>
        <Form.Item className="filter-item custom" name="sortBy">
          <Select style={{ width: '100%' }} defaultValue="live">
            <Select.Option value="" disabled>
              <FilterOutlined />
              {' '}
              Sort By
            </Select.Option>
            <Select.Option value="popular">
              Popular
            </Select.Option>
            <Select.Option label="" value="latest">
              Latest
            </Select.Option>
            <Select.Option value="oldest">
              Oldest
            </Select.Option>
            <Select.Option value="online">
              Online
            </Select.Option>
            <Select.Option value="live">
              Live
            </Select.Option>
          </Select>
        </Form.Item>
        <Form.Item className="filter-item custom" name="categoryIds">
          <Select style={{ width: '100%' }} defaultValue="">
            <Select.Option value="">
              All Categories
            </Select.Option>
            {categories.map((c) => (
              <Select.Option key={c._id} value={c._id}>
                {c.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <div className="filter-item custom">
          <Button
            className="primary"
            style={{ width: '100%' }}
            onClick={() => setShowMore(!showMore)}
          >
            Advanced search
            {' '}
            {showMore ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          </Button>
        </div>
      </div>
      <div className={!showMore ? 'filter-block hide' : 'filter-block custom'}>
        <Form.Item className="filter-item" name="isFreeSubscription">
          <Select
            style={{ width: '100%' }}
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All subscriptions
            </Select.Option>
            <Select.Option key="false" value="false">
              Non-free subscription
            </Select.Option>
            <Select.Option key="true" value="true">
              Free subscription
            </Select.Option>
          </Select>
        </Form.Item>
        {countries && countries.length > 0 && (
        <Form.Item className="filter-item" name="country">
          <Select
            style={{ width: '100%' }}
            placeholder="Countries"
            defaultValue=""
            showSearch
            optionFilterProp="label"
          >
            <Select.Option key="All" label="" value="">
              All countries
            </Select.Option>
            {countries.map((c) => (
              <Select.Option key={c.code} label={c.name} value={c.code}>
                <img alt="flag" src={c.flag} width="25px" />
                &nbsp;
                {c.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        )}
        <Form.Item className="filter-item" name="gender">
          <Select
            style={{ width: '100%' }}
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All genders
            </Select.Option>
            {genders.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="sexualOrientation">
          <Select
            style={{ width: '100%' }}
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All sexual orientations
            </Select.Option>
            {sexualOrientations.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="age">
          <Select
            style={{ width: '100%' }}
            placeholder="Age"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All ages
            </Select.Option>
            {ages.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="eyes">
          <Select
            style={{ width: '100%' }}
            placeholder="Eye color"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All eye colors
            </Select.Option>
            {eyes.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="hair">
          <Select
            style={{ width: '100%' }}
            placeholder="Hair color"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All hair colors
            </Select.Option>
            {hairs.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="butt">
          <Select
            style={{ width: '100%' }}
            placeholder="Butt size"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All butt size
            </Select.Option>
            {butts.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="height">
          <Select
            style={{ width: '100%' }}
            placeholder="Height"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All heights
            </Select.Option>
            {heights.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="weight">
          <Select
            style={{ width: '100%' }}
            placeholder="Weight"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All weights
            </Select.Option>
            {weights.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="ethnicity">
          <Select
            style={{ width: '100%' }}
            placeholder="Ethnicity"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All ethnicities
            </Select.Option>
            {ethnicities.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item className="filter-item" name="bodyType">
          <Select
            style={{ width: '100%' }}
            placeholder="Body type"
            defaultValue=""
          >
            <Select.Option key="all" value="">
              All body types
            </Select.Option>
            {bodyTypes.map((s) => (
              <Select.Option key={s.value} value={s.value}>
                {s.text}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </div>
    </Form>
  );
}

export default PerformerAdvancedFilter;
