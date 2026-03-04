import { useState, useEffect, useCallback } from 'react';
import {
  Button, Form, Card, message
} from 'antd';
import { debounce } from 'lodash';
import { performerService } from '@services/index';
import { teamService } from 'src/services/team.service';
import { showError } from '@lib/message';

import style from './index.module.scss';
import { generatePassword, buildTeamDefaults } from './helper';
import { HeaderControls } from './HeaderControls';
import { AthleteFormList } from './AthleteFormList';
import { ResultsView } from './ResultsView';

export function CreateMultipleAthletes() {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);

  // result states
  const [errorsList, setErrorsList] = useState<any[]>([]);
  const [createdList, setCreatedList] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);

  // team states
  const [assignTeamList, setAssignTeamList] = useState<any[]>([]);
  const [searchingTeam, setSearchingTeam] = useState(false);

  // schools list for resolving defaults for college teams
  const [schoolsList, setSchoolsList] = useState<any[]>([]);

  const loadSchoolsList = async () => {
    try {
      const { data: resp } = await performerService.getListSchools({
        limit: 9999,
        offset: 0,
        sort: 'asc',
        sortBy: 'displayName'
      });
      if (resp?.data) {
        setSchoolsList(resp.data);
      }
    } catch (e) {
      showError(e);
    }
  };

  const handleAssignTeamSearch = debounce(async (value: string) => {
    try {
      setSearchingTeam(true);
      const resp = await teamService.searchTeams({ q: value, limit: 100 });
      setAssignTeamList(resp.data.data || []);
    } catch (e) {
      showError(e);
    } finally {
      setSearchingTeam(false);
    }
  }, 500);

  useEffect(() => {
    handleAssignTeamSearch('');
    loadSchoolsList();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getDefaults = useCallback((teamOverride?: any) => buildTeamDefaults(teamOverride || selectedTeam, schoolsList), [selectedTeam, schoolsList]);

  const handleTeamChange = (teamId: string) => {
    const team = assignTeamList.find((t) => t._id === teamId) as any;
    setSelectedTeam(team);

    if (!team) return;

    const defaults = getDefaults(team);
    const currentAthletes = form.getFieldValue('athletes') || [];

    if (!currentAthletes.length) {
      form.setFieldsValue({ athletes: [defaults] });
      return;
    }

    const updatedAthletes = currentAthletes.map((athlete: any) => ({
      ...athlete,
      ...defaults,
      country: defaults.country,
      state: defaults.state,
      city: defaults.city
    }));

    form.setFieldsValue({ athletes: updatedAthletes });
  };

  const handleCsvUpload = (csvData: any[]) => {
    const currentAthletes = form.getFieldValue('athletes') || [];
    const defaults = getDefaults();

    const newAthletes = csvData.map((row: any) => {
      const fName = (row.firstName || row.firstname || row['First Name'] || '').trim();
      const lName = (row.lastName || row.lastname || row['Last Name'] || '').trim();
      const email = (row.email || row.Email || '').trim();
      const phone = (row.phone || row.Phone || '').trim();

      const displayFromCsv = (row.name || row.displayName || row.DisplayName || row['Display Name'] || '').trim();
      const usernameFromCsv = (row.username || row.Username || '').trim();

      const display = displayFromCsv || (fName && lName ? `${fName} ${lName}` : '');
      const baseUsername = usernameFromCsv || `${fName}${lName}`.toLowerCase().replace(/[^a-z0-9]/g, '');
      const pwd = generatePassword(fName, lName);

      return {
        ...defaults,
        firstName: fName,
        lastName: lName,
        email,
        phone,
        name: display,
        username: baseUsername,
        password: pwd
      };
    });

    const isInitialEmptyRow = currentAthletes.length === 1
      && !currentAthletes[0].firstName
      && !currentAthletes[0].lastName
      && !currentAthletes[0].email;

    const updatedAthletes = isInitialEmptyRow ? newAthletes : [...currentAthletes, ...newAthletes];
    form.setFieldsValue({ athletes: updatedAthletes });
    message.success(`${newAthletes.length} athletes added from file`);
  };

  const onFinish = async (values: any) => {
    if (!values.teamId) {
      message.error('Please select a team first');
      return;
    }
    if (!values.athletes || values.athletes.length === 0) {
      message.error('Please add at least one athlete');
      return;
    }

    setSubmitting(true);

    try {
      const processedAthletes = (values.athletes as any[]).map((athlete) => ({
        ...athlete,
        teamId: values.teamId,
        verifiedDocument: true,
        verifiedEmail: true,
        password: athlete.password || generatePassword(athlete.firstName, athlete.lastName)
      }));

      const originalPasswords: Record<string, string> = {};
      processedAthletes.forEach((a) => {
        if (a.email && a.password) {
          originalPasswords[a.email.toLowerCase()] = a.password;
        }
      });

      const res = await performerService.createBulk({ performers: processedAthletes });
      const { created = [], errors = [] } = res.data;

      const createdWithOriginalPw = created.map((c: any) => ({
        ...c,
        password: originalPasswords[c.email?.toLowerCase()] || c.password
      }));

      setCreatedList(createdWithOriginalPw);
      setErrorsList(errors);
      setShowResults(true);
      message.success('Batch creation completed');
    } catch (e) {
      showError(e);
    } finally {
      setSubmitting(false);
    }
  };

  const onAddMore = () => {
    setShowResults(false);
    setCreatedList([]);
    setErrorsList([]);
    form.resetFields();
    const resetDefaults = getDefaults();
    form.setFieldsValue({
      athletes: [resetDefaults]
    });
  };

  return !showResults ? (
    <Form
      form={form}
      onFinish={onFinish}
      layout="vertical"
      initialValues={{ athletes: [{ verifiedDocument: true, verifiedEmail: true }] }}
    >
      <Card title="Batch Create Athletes" className={style.mainCard}>
        <HeaderControls
          handleTeamChange={handleTeamChange}
          handleAssignTeamSearch={handleAssignTeamSearch}
          searchingTeam={searchingTeam}
          assignTeamList={assignTeamList}
          onCsvUpload={handleCsvUpload}
        />
        <AthleteFormList
          form={form}
          buildTeamDefaults={getDefaults}
        />
        <Form.Item className={style.submitBtnWrap}>
          <Button type="primary" htmlType="submit" loading={submitting} size="large">
            Create Athletes
          </Button>
        </Form.Item>
      </Card>
    </Form>
  ) : (
    <ResultsView
      errorsList={errorsList}
      createdList={createdList}
      onAddMore={onAddMore}
    />
  );
}
