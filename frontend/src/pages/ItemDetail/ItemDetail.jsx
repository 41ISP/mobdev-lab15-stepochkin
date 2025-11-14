import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useItemsStore } from '../../store/itemsStore';
import { useBidsStore } from '../../store/bidsStore';
import { useAuthStore } from '../../store/authStore';
import './ItemDetail.css';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentItem, fetchItem, deleteItem, isLoading } = useItemsStore();
  const { itemBids, fetchItemBids, createBid, isLoading: bidsLoading } = useBidsStore();
  const { user, isAuthenticated } = useAuthStore();
  const [bidAmount, setBidAmount] = useState('');
  const [bidError, setBidError] = useState('');

  useEffect(() => {
    fetchItem(id);
    fetchItemBids(id);
  }, [id, fetchItem, fetchItemBids]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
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

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    setBidError('');

    const amount = Number(bidAmount);
    const minBid = currentItem?.highestBid || currentItem?.price || 0;

    if (!amount || amount <= minBid) {
      setBidError(`Ставка должна быть выше ${formatPrice(minBid)}`);
      return;
    }

    try {
      await createBid(id, amount);
      setBidAmount('');
      fetchItem(id);
      fetchItemBids(id);
    } catch (error) {
      setBidError(error.message);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Вы уверены, что хотите удалить этот товар?')) {
      try {
        await deleteItem(id);
        navigate('/');
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const isOwner = currentItem && user && currentItem.userId === user.id;
  const canBid = isAuthenticated() && !isOwner && currentItem?.status === 'active';
  const minBid = currentItem ? (currentItem.highestBid || currentItem.price || 0) + 1 : 0;

  if (isLoading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!currentItem) {
    return <div className="error">Товар не найден</div>;
  }

  const highestBid = itemBids.length > 0 ? itemBids[0] : null;

  return (
    <div className="item-detail-page">
      <Link to="/" className="back-link">
        ← Вернуться к списку товаров
      </Link>

      <div className="item-detail">
        <div className="item-header">
          <div>
            <img
              src={currentItem.imageUrl || 'https://via.placeholder.com/600x400/ecf0f1/7f8c8d?text=No+Image'}
              alt={currentItem.title}
              className="item-image-large"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/600x400/ecf0f1/7f8c8d?text=No+Image';
              }}
            />
          </div>

          <div className="item-info">
            <span className={`item-status status-${currentItem.status}`}>
              {currentItem.status === 'active' ? 'Активно' : currentItem.status}
            </span>

            <h1 className="item-title-large">{currentItem.title}</h1>

            <div className="item-seller-info">
              <div className="seller-avatar">
                {currentItem.username?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="seller-details">
                <div className="seller-name">{currentItem.username}</div>
                <div className="seller-date">
                  Опубликовано: {formatDate(currentItem.createdAt)}
                </div>
              </div>
            </div>

            <div className="item-description-full">
              {currentItem.description}
            </div>

            <div className="price-section">
              <div className="starting-price">Начальная цена:</div>
              <div className="current-price">{formatPrice(currentItem.price)}</div>
              {currentItem.highestBid && (
                <div className="highest-bid">
                  Текущая ставка: {formatPrice(currentItem.highestBid)}
                </div>
              )}

              {canBid && (
                <form className="bid-form" onSubmit={handleBidSubmit}>
                  <input
                    type="number"
                    className="bid-input"
                    placeholder={`Введите вашу ставку (мин. ${formatPrice(minBid)})`}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    min={minBid}
                    step="100"
                    required
                  />
                  {bidError && <div className="bid-error">{bidError}</div>}
                  <button type="submit" className="btn-bid" disabled={bidsLoading}>
                    {bidsLoading ? 'Отправка...' : 'Сделать ставку'}
                  </button>
                </form>
              )}

              {isOwner && (
                <button className="btn-delete" onClick={handleDelete}>
                  Удалить товар
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bids-section">
          <div className="bids-header">
            <h2 className="bids-title">История ставок</h2>
            <span className="bids-count">{itemBids.length}</span>
          </div>

          {itemBids.length === 0 ? (
            <div className="no-bids">
              <p>Ставок пока нет. Станьте первым!</p>
            </div>
          ) : (
            <div className="bids-list">
              {itemBids.map((bid, index) => (
                <div
                  key={bid.id}
                  className={`bid-item ${index === 0 ? 'highest-bid-item' : ''}`}
                >
                  <div className="bid-user">
                    <div className="bid-avatar">
                      {bid.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="bid-details">
                      <span className="bid-username">{bid.username}</span>
                      <span className="bid-time">{formatRelativeTime(bid.createdAt)}</span>
                    </div>
                    {index === 0 && (
                      <span className="highest-badge">🏆 Лидирует</span>
                    )}
                  </div>
                  <div className="bid-amount">{formatPrice(bid.amount)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

