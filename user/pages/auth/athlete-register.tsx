import dynamic from 'next/dynamic';
import SeoMetaHead from '@components/common/seo-meta-head';
import { performerCategoryService } from '@services/perfomer-category.service';
import { IPerformerCategory } from '@interfaces/performer-category';
import { performerService } from '@services/performer.service';

const ModelRegisterForm = dynamic(() => import('@components/auth/model-register-form'));

type P = {
  categories: IPerformerCategory[],
  schools: [],
  teams : [],
}

function ModelRegister({ categories, teams, schools }: P) {
  return (
    <>
      <SeoMetaHead pageTitle="Athlete sign up" />
      <ModelRegisterForm teams={teams} schools={schools} categories={categories} />
    </>
  );
}

ModelRegister.layout = 'public';
ModelRegister.authenticate = false;

export const getServerSideProps = async () => {
  const resp = await performerCategoryService.search({ limit: 200 });
  const teams = await performerService.getListTeams();
  const schools = await performerService.getListSchools();
  return {
    props: {
      categories: resp?.data?.data || [],
      teams: teams?.data || [],
      schools: schools?.data || []
    }
  };
};

export default ModelRegister;
