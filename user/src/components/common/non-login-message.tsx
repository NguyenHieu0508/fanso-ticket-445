import { Alert } from 'antd';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';

interface IProps {
  message: string;
}

const NonLoginMessage = ({ message: content }: IProps) => {
  const currentUser = useSelector((state: any) => state.user.current);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!currentUser?._id && content) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [currentUser, content]);

  const handleClose = () => {
    setVisible(false);
  };

  if (!visible || !content) {
    return null;
  }

  return (
    <div style={{ marginBottom: 20 }}>
      <Alert
        message={content}
        type="info"
        closable
        onClose={handleClose}
        style={{ fontSize: 16, border: '2px solid black', borderRadius: 0, background: '#fff' }}
      />
    </div>
  );
};

export default NonLoginMessage;
