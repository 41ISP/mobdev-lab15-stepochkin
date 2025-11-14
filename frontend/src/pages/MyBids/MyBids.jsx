import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useBidsStore } from '../../store/bidsStore';
import { useItemsStore } from '../../store/itemsStore';
import './MyBids.css';

export default function MyBids() {
  const { myBids, fetchMyBids, isLoading } = useBidsStore();
  const { items, fetchItems } = useItemsStore();

  useEffect(() => {
    fetchMyBids();
    fetchItems();
  }, [fetchMyBids, fetchItems]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes} минут назад`;
    if (hours < 24) return `${hours} часов назад`;
    return `${days} дней назад`;
  };

  const getItemById = (itemId) => {
    return items.find(item => item.id === itemId);
  };

  const winningBids = myBids.filter(bid => bid.isWinning).length;
  const totalAmount = myBids.reduce((sum, bid) => sum + bid.amount, 0);

  if (isLoading && myBids.length === 0) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="my-bids-page">
      <div className="page-header">
        <h1>Мои ставки</h1>
        <p className="page-subtitle">История ваших ставок на товары</p>
      </div>

      <div className="bids-summary">
        <div className="summary-card">
          <span className="summary-value">{myBids.length}</span>
          <span className="summary-label">Всего ставок</span>
        </div>
        <div className="summary-card winning">
          <span className="summary-value">{winningBids}</span>
          <span className="summary-label">Лидирующих ставок</span>
        </div>
        <div className="summary-card">
          <span className="summary-value">{formatPrice(totalAmount)}</span>
          <span className="summary-label">Общая сумма</span>
        </div>
      </div>

      {myBids.length === 0 ? (
        <div className="no-bids">
          <div className="no-bids-icon">💸</div>
          <h2>Вы еще не делали ставок</h2>
          <p>Просмотрите доступные товары и сделайте первую ставку!</p>
          <Link to="/" className="btn-browse">
            Посмотреть товары
          </Link>
        </div>
      ) : (
        <div className="bids-list">
          {myBids.map((bid) => {
            const item = getItemById(bid.itemId);
            const currentHighest = item?.highestBid || item?.price || 0;

            return (
              <div
                key={bid.id}
                className={`bid-item ${bid.isWinning ? 'winning' : ''}`}
              >
                <img
                  src={item?.imageUrl || 'https://via.placeholder.com/80x80/ecf0f1/7f8c8d?text=No+Image'}
                  alt={bid.itemTitle}
                  className="bid-item-image"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/80x80/ecf0f1/7f8c8d?text=No+Image';
                  }}
                />
                <div className="bid-item-content">
                  <div className="bid-item-header">
                    <Link to={`/items/${bid.itemId}`} className="bid-item-title">
                      {bid.itemTitle}
                    </Link>
                    {bid.isWinning ? (
                      <span className="winning-badge">🏆 Лидирую</span>
                    ) : (
                      <span className="outbid-badge">Перебита</span>
                    )}
                  </div>
                  <div className="bid-item-meta">
                    <span>⏰ {formatRelativeTime(bid.createdAt)}</span>
                    {item && (
                      <span>💰 Начальная: {formatPrice(item.price)}</span>
                    )}
                  </div>
                </div>
                <div className="bid-item-amount">
                  <span className="bid-amount">{formatPrice(bid.amount)}</span>
                  <span className="bid-status">Моя ставка</span>
                  {!bid.isWinning && item && currentHighest > bid.amount && (
                    <div className="current-highest">
                      Текущая: {formatPrice(currentHighest)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

