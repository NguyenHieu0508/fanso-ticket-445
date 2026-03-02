import React from 'react';
import { Menu } from 'antd';
import Link from 'next/link';
import { ITeam } from '@interfaces/team';
import classNames from 'classnames';
import { getTeamLinkProps } from '@lib/common';
import { useRouter } from 'next/router';
import styles from './team-sidebar.module.scss';

interface IProps {
  team: ITeam;
  onSelect: (key: string) => void;
}

function TeamSidebar({ team, onSelect }: IProps) {
  const { pathname: teamPathname, query: teamQuery, as: teamAs } = getTeamLinkProps(team);
  const router = useRouter();

  const menuItems = [
    {
      key: '1',
      label: 'Feed',
      pathname: `${teamPathname}/[id]?tab=feed`,
      as: `${teamAs}/${team.slug}?tab=feed`,
      query: { ...teamQuery, tab: 'feed' }
    },
    {
      key: '2',
      label: team.totalFeedPendingModerate ? (
        <span style={{ fontWeight: 800 }}>
          Moderate (
          {team.totalFeedPendingModerate}
          )
        </span>
      ) : 'Moderate',
      pathname: `${teamPathname}/moderation/[teamId]`,
      as: `${teamAs}/moderation/${team.slug}`,
      query: { ...teamQuery }
    },
    {
      key: '3',
      label: 'Roster',
      pathname: `${teamPathname}/[id]?tab=roster`,
      as: `${teamAs}/${team.slug}?tab=roster`,
      query: { ...teamQuery, tab: 'roster' }
    },
    {
      key: '4',
      label: 'Invitations',
      pathname: `${teamPathname}/manager/[teamId]?tab=roster`,
      as: `${teamAs}/manager/${team.slug}?tab=roster`,
      query: { ...teamQuery, tab: 'roster' }
    },
    {
      key: '5',
      label: 'Schedule',
      pathname: `${teamPathname}/manager/[teamId]?tab=schedule`,
      as: `${teamAs}/manager/${team.slug}?tab=schedule`,
      query: { ...teamQuery, tab: 'schedule' }
    },
    {
      key: '6',
      label: 'Privacy',
      pathname: `${teamPathname}/manager/[id]?tab=privacy`,
      as: `${teamAs}/manager/${team.slug}?tab=privacy`,
      query: { ...teamQuery, tab: 'privacy' }
    },
    {
      key: '10',
      label: 'Lead Form',
      pathname: `${teamPathname}/lead/[teamId]`,
      as: `${teamAs}/lead/${team.slug}`,
      query: { ...teamQuery }
    },
    {
      key: '7',
      label: 'Banking',
      pathname: `${teamPathname}/manager/[teamId]?tab=stripe`,
      as: `${teamAs}/manager/${team.slug}?tab=stripe`,
      query: { ...teamQuery, tab: 'stripe' }
    },
    {
      key: '8',
      label: 'Customize',
      pathname: `${teamPathname}/manager/[teamId]?tab=update`,
      as: `${teamAs}/manager/${team.slug}?tab=update`,
      query: { ...teamQuery, tab: 'update' }
    },
    {
      key: '9',
      label: 'About',
      pathname: `${teamPathname}/[id]?tab=about`,
      as: `${teamAs}/${team.slug}?tab=about`,
      query: { ...teamQuery, tab: 'about' }
    }
  ];
  const selectedKey = menuItems.find((item) => router.asPath === item.as)?.key || '';

  return (
    <div className={styles.sidebar}>
      <Menu
        mode="inline"
        className={styles.menu}
        selectedKeys={[selectedKey]}
        onSelect={(e) => onSelect(e.key)}
      >
        {menuItems.map((item) => {
          const isActive = router.asPath === item.as;
          return (
            <Menu.Item key={item.key}>
              <Link
                href={{ pathname: item.pathname, query: item.query }}
                as={item.as}
              >
                <div
                  className={classNames({
                    [styles.active]: isActive
                  })}
                >
                  {item.label}
                </div>
              </Link>
            </Menu.Item>
          );
        })}
      </Menu>
    </div>
  );
}

export default TeamSidebar;
