import React, { useEffect, useState } from 'react';
import { Card, Spin, message, Modal } from 'antd';
import { ITeam } from '@interfaces/team';
import { subscriptionService } from '@services/subscription.service';
import { showError } from '@lib/utils';
import Link from 'next/link';
import styles from './boosters-box.module.scss';

interface IProps {
  team: ITeam;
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

function BoostersBox({ team, className }: IProps) {
  const [supporters, setSupporters] = useState<ISupporter[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const loadSupporters = async () => {
    try {
      setLoading(true);
      const resp = await subscriptionService.getTeamSupporters(team._id, {
        limit: 100,
        offset: 0
      });

      // For now, show all supporters
      // TODO: Filter by isPublic field once it's added to user schema
      setSupporters(resp.data.data || []);
    } catch (e: any) {
      if (e?.status === 403 || e?.response?.status === 403) {
        // Permission denied (not a booster), silently fail
        return;
      }
      // showError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (team?.boosterVisibility === 'hidden') return;
    if (team?._id) {
      loadSupporters();
    }
  }, [team?._id, team?.boosterVisibility]);

  const getSupporterName = (supporter: ISupporter) => {
    const { userInfo } = supporter;
    if (!userInfo) return '';

    if (userInfo.firstName && userInfo.lastName) {
      return `${userInfo.firstName} ${userInfo.lastName}`;
    }

    return userInfo.name || '';
  };

  // Show max 4 supporters initially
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

  // Don't render if no public supporters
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
          {team.name} supporters who have allowed their names to be public include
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
            {team.name} supporters who have allowed their names to be public include
          </div>
          <div className={styles.supportersList}>
            <div className={styles.columns}>
              <div className={styles.column}>
                {supporters
                  .filter((_, index) => index % 2 === 0)
                  .map((supporter) => (
                    <div key={supporter._id} className={styles.supporterItem}>
                      • {getSupporterName(supporter)}
                    </div>
                  ))}
              </div>
              <div className={styles.column}>
                {supporters
                  .filter((_, index) => index % 2 !== 0)
                  .map((supporter) => (
                    <div key={supporter._id} className={styles.supporterItem}>
                      • {getSupporterName(supporter)}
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

export default BoostersBox;
