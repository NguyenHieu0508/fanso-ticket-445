import {
  Col, Row, Select, Upload, Button, Form, message
} from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Option } = Select;

interface HeaderControlsProps {
  handleTeamChange: (teamId: string) => void;
  handleAssignTeamSearch: (value: string) => void;
  searchingTeam: boolean;
  assignTeamList: any[];
  onCsvUpload: (csvData: any[]) => void;
}

export function HeaderControls({
  handleTeamChange,
  handleAssignTeamSearch,
  searchingTeam,
  assignTeamList,
  onCsvUpload
}: HeaderControlsProps) {
  return (
    <Row gutter={24} justify="space-between" align="bottom" style={{ marginBottom: 24 }}>
      <Col md={8} xs={24}>
        <Form.Item
          name="teamId"
          label="Select Team"
          rules={[
            { required: true, message: 'Please select a team' }
          ]}
          style={{ marginBottom: 0 }}
        >
          <Select
            placeholder="Select a team"
            onChange={handleTeamChange}
            onSearch={handleAssignTeamSearch}
            loading={searchingTeam}
            showSearch
            filterOption={false}
          >
            {assignTeamList.map((team) => (
              <Option key={team._id} value={team._id}>
                {team.name}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
      <Col>
        <Upload
          accept=".csv, .xlsx"
          showUploadList={false}
          beforeUpload={(file) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              complete: (results) => {
                const csvData = results.data as any[];
                if (csvData.length === 0) {
                  message.error('CSV file is empty');
                  return;
                }
                onCsvUpload(csvData);
              }
            });
            return false;
          }}
        >
          <Button type="primary" size="large" icon={<UploadOutlined />}>
            Upload CSV
          </Button>
        </Upload>
      </Col>
    </Row>
  );
}
