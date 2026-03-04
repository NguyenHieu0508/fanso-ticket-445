import {
  Table,
  Button,
  Card,
  Space
} from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import style from './index.module.scss'; // using the renamed module scss

interface ResultsViewProps {
  errorsList: any[];
  createdList: any[];
  onAddMore: () => void;
}

export function ResultsView({ errorsList, createdList, onAddMore }: ResultsViewProps) {
  const downloadCSV = () => {
    const headers = ['Display Name', 'Username', 'Email', 'Password'];
    const rows = createdList.map((c) => [c.name, c.username, c.email, c.password].join(','));
    const csv = [headers.join(','), ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', 'created_athletes.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      {/* Errors */}
      {errorsList.length > 0 && (
        <Card
          title="Errors"
          bordered={false}
          className={style.errorCard}
        >
          <Table
            dataSource={errorsList}
            pagination={false}
            rowKey="row"
            columns={[
              { title: 'Row #', dataIndex: 'row', width: 80 },
              { title: 'Email', dataIndex: 'email' },
              {
                title: 'Error Reason',
                dataIndex: 'reason',
                render: (t: string) => (
                  <span style={{ color: 'red' }}>{t}</span>
                )
              }
            ]}
          />
        </Card>
      )}

      {/* Created athletes */}
      <Card
        title="Created Athletes"
        extra={(
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={downloadCSV}
          >
            Download CSV
          </Button>
        )}
      >
        <Table
          dataSource={createdList}
          pagination={false}
          rowKey="key"
          columns={[
            { title: 'Display Name', dataIndex: 'name' },
            { title: 'Username', dataIndex: 'username' },
            { title: 'Email', dataIndex: 'email' },
            {
              title: 'Password',
              dataIndex: 'password'
            }
          ]}
        />
      </Card>

      <div className={style.addMoreWrap}>
        <Button onClick={onAddMore}>
          Add More Athletes
        </Button>
      </div>
    </Space>
  );
}
