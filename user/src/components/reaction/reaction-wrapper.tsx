import { showError } from '@lib/utils';
import { commentReactionService } from '@services/comment-reaction.service';
import { Button } from 'antd';
import { useEffect, useState } from 'react';
import style from './reaction-wrapper.module.scss';
import { commentService } from '@services/comment.service';

type P = {
  objectType: string;
  objectId: string;
  onReaction?: Function;
};

export default function ReactionWrapper({ objectType, objectId, onReaction }: P) {
  const [reactions, setReactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const getReactions = async () => {
    try {
      setLoading(true);
      const resp = await commentReactionService.search();
      setReactions(resp.data);
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getReactions();
  }, []);

  const onReactionClick = async (reaction) => {
    try {
      const res = await commentService.create({ objectId, objectType, commentReactionId: reaction._id });
      onReaction(res);
    } catch (e) {
      showError(e);
    }
  };

  return (
    reactions.length ?
      <div className={style['reaction-wrapper']}>
        <strong>Reactions</strong>
        {' '}
        {reactions.map((r) => (<Button className={style['reaction-btn']} onClick={() => onReactionClick(r)}>{r.content}</Button>))}
      </div> : null
  );
}