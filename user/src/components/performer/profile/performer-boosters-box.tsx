import React, { useEffect, useState } from 'react';
import { Card, Spin, Modal } from 'antd';
import { IPerformer } from '@interfaces/performer';
import { subscriptionService } from '@services/subscription.service';
import Link from 'next/link';
import styles from '../../team-page/boosters-box.module.scss';

interface IProps {
  performer: IPerformer;
  className?: string;
}

interface ISupporter {
  _id: string;
  userInfo: {
    _id: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    isPublic?: boolean;
  };
}

function PerformerBoostersBox({ performer, className }: IProps) {
  const [supporters, setSupporters] = useState<ISupporter[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const loadSupporters = async () => {
    try {
      setLoading(true);
      const resp = await subscriptionService.getPerformerSupporters(performer.username, {
        limit: 100,
        offset: 0
      });

      setSupporters(resp.data.data || []);
    } catch (e: any) {
      if (e?.status === 403 || e?.response?.status === 403) {
        // Permission denied (not a booster), silently fail
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (performer?.boosterVisibility === 'hidden') return;
    if (performer?._id) {
      loadSupporters();
    }
  }, [performer?._id, performer?.boosterVisibility]);

  const getSupporterName = (supporter: ISupporter) => {
    const { userInfo } = supporter;
    if (!userInfo) return '';

    if (userInfo.firstName && userInfo.lastName) {
      return `${userInfo.firstName} ${userInfo.lastName}`;
    }

    return userInfo.name || '';
  };

  const displayedSupporters = supporters.slice(0, 4);
  const hasMore = supporters.length > 4;

  if (loading) {
    return (
      <div className={`${styles.boostersContainer} ${className || ''}`}>
        <Card className={styles.boostersBox}>
          <div className="text-center">
            <Spin />
          </div>
        </Card>
      </div>
    );
  }

  if (!supporters.length || supporters.length === 0) {
    return null;
  }

  return (
    <div className={`${styles.boostersContainer} ${className || ''}`}>
      <Card className={styles.boostersBox}>
        <div className={styles.header}>
          <h2>Boosters</h2>
        </div>
        <div className={styles.description}>
          {performer.name || performer.username} supporters who have allowed their names to be public include
        </div>
        <div className={styles.supportersList}>
          <div className={styles.columns}>
            <div className={styles.column}>
              {displayedSupporters
                .filter((_, index) => index % 2 === 0)
                .map((supporter) => (
                  <div key={supporter._id} className={styles.supporterItem}>
                    • {getSupporterName(supporter)}
                  </div>
                ))}
            </div>
            <div className={styles.column}>
              {displayedSupporters
                .filter((_, index) => index % 2 !== 0)
                .map((supporter) => (
                  <div key={supporter._id} className={styles.supporterItem}>
                    • {getSupporterName(supporter)}
                  </div>
                ))}
            </div>
          </div>
        </div>
        {hasMore && (
          <div className={styles.footer}>
            <Link href="#" onClick={(e) => { e.preventDefault(); setShowModal(true); }}>
              See all
            </Link>
          </div>
        )}
      </Card>
      <Modal
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
        width={600}
        centered
        bodyStyle={{ padding: 0 }}
      >
        <Card className={styles.boostersBox} style={{ height: 'auto', margin: 0 }}>
          <div className={styles.header}>
            <h2>Boosters</h2>
          </div>
          <div className={styles.description}>
            {performer.name || performer.username}
            {' '}
            supporters who have allowed their names to be public include
          </div>
          <div className={styles.supportersList}>
            <div className={styles.columns}>
              <div className={styles.column}>
                {supporters
                  .filter((_, index) => index % 2 === 0)
                  .map((supporter) => (
                    <div key={supporter._id} className={styles.supporterItem}>
                      •
                      {' '}
                      {getSupporterName(supporter)}
                    </div>
                  ))}
              </div>
              <div className={styles.column}>
                {supporters
                  .filter((_, index) => index % 2 !== 0)
                  .map((supporter) => (
                    <div key={supporter._id} className={styles.supporterItem}>
                      •
                      {' '}
                      {getSupporterName(supporter)}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </Card>
      </Modal>
    </div>
  );
}

export default PerformerBoostersBox;
