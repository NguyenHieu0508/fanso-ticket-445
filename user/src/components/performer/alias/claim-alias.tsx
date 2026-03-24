import { useEffect, useState } from 'react';
import {
  Input, Button, message, Typography, Spin
} from 'antd';
import { slugService } from '@services/slug.service';
import { showError } from '@lib/utils';
import { RESERVED_KEYWORDS } from './constants';
import styles from './alias.module.scss';

const { Title, Text } = Typography;

type IProps = {
  entityType: string;
  entityId: string;
};

export default function ClaimAlias({ entityType, entityId } :IProps) {
  const [alias, setAlias] = useState('');
  const [isClaimed, setIsClaimed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const getAlias = async () => {
    try {
      const resp = await slugService.getEntityAlias({ entityType, entityId });
      if (resp?.data) {
        setAlias(resp.data?.alias);
        setIsClaimed(true);
        setLoading(false);
      }
    } catch (e) {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAlias();
  }, []);

  const handleCheck = async () => {
    const cleanAlias = alias.trim().toLowerCase();
    if (!cleanAlias) return;

    if (!/^[a-z0-9-]+$/.test(cleanAlias)) {
      message.error('Alias can only contain lowercase letters, numbers, and hyphens.');
      return;
    }

    setChecking(true);
    try {
      if (RESERVED_KEYWORDS.includes(cleanAlias)) {
        message.error('The alias you selected contains a restricted word. Please choose another one.');
        return;
      }
      const resp = (await slugService.checkAliasBySlug(cleanAlias)).data;
      if (!resp) {
        setIsAvailable(true);
        message.success('Alias is available!');
      } else {
        setIsAvailable(false);
        message.error('Alias is already taken.');
      }
    } catch (e) {
      showError(e);
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async () => {
    const cleanAlias = alias.trim().toLowerCase();
    if (!cleanAlias) return;
    setSubmitting(true);
    try {
      await slugService.generateAliasService({
        alias: cleanAlias,
        entityType,
        entityId
      });
      message.success('Alias claimed successfully!');
      setIsClaimed(true);
      setAlias(cleanAlias);
    } catch {
      message.error('Error claiming alias');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center"><Spin /></div>;

  return (
    <div className={styles.container}>
      <Title level={3}>Claim Your Alias</Title>
      <Text type="secondary">
        Choose a unique alias others can use to access your public profile.
      </Text>

      <Input
        className={styles.input}
        placeholder="Enter your alias (e.g. tom)"
        value={alias}
        disabled={isClaimed}
        onChange={(e) => {
          setAlias(e.target.value.toLowerCase().replace(/\s+/g, '-'));
          setIsAvailable(null);
        }}
      />

      {!isClaimed && (
        <>
          <div className={styles.actions}>
            <Button
              className="secondary"
              onClick={handleCheck}
              loading={checking}
              disabled={!alias}
            >
              Check Availability
            </Button>
            {isAvailable !== null && (
              <Text type={isAvailable ? 'success' : 'danger'}>
                {isAvailable ? '✅ Available' : '❌ Taken'}
              </Text>
            )}
          </div>

          <Button
            className="primary"
            type="primary"
            onClick={handleSubmit}
            loading={submitting}
            disabled={!isAvailable}
            block
          >
            Claim Alias
          </Button>
        </>
      )}

      {isClaimed && (
        <Text type="success" className="mt-2">
          ✅ You have already claimed this alias:
          {' '}
          <strong>{alias}</strong>
        </Text>
      )}
    </div>
  );
}
