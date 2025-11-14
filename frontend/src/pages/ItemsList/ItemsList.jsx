import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useItemsStore } from '../../store/itemsStore';
import './ItemsList.css';

export default function ItemsList() {
  const { items, stats, isLoading, fetchItems, fetchStats } = useItemsStore();

  useEffect(() => {
    fetchItems();
    fetchStats();
  }, [fetchItems, fetchStats]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
  };


  if (isLoading && items.length === 0) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="items-list-page">
      <div className="page-header">
        <h1>Все товары</h1>
      </div>

      {stats && (
        <div className="stats">
          <div className="stat-item">
            <span className="stat-value">{stats.totalItems}</span>
            <span className="stat-label">Товаров</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.totalBids}</span>
            <span className="stat-label">Ставок</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.activeItems}</span>
            <span className="stat-label">Активных</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{formatPrice(stats.averageItemPrice)}</span>
            <span className="stat-label">Средняя цена</span>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="no-items">
          <div className="no-items-icon">📦</div>
          <h2>Товаров пока нет</h2>
          <p>Станьте первым, кто разместит товар на продажу!</p>
        </div>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <Link key={item.id} to={`/items/${item.id}`} className="item-card">
              <img
                src={item.imageUrl || 'https://via.placeholder.com/300x200/ecf0f1/7f8c8d?text=No+Image'}
                alt={item.title}
                className="item-image"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x200/ecf0f1/7f8c8d?text=No+Image';
                }}
              />
              <div className="item-content">
                <span className={`status-badge status-${item.status}`}>
                  {item.status === 'active' ? 'Активно' : item.status}
                </span>
                <h3 className="item-title">{item.title}</h3>
                <p className="item-description">{item.description}</p>
                <div className="item-footer">
                  <div>
                    <div className="item-price">{formatPrice(item.highestBid || item.price)}</div>
                    {item.highestBid && (
                      <div className="bid-info">
                        Текущая ставка: {formatPrice(item.highestBid)}
                        {item.bidCount > 0 && (
                          <span className="bid-count">{item.bidCount}</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="item-meta">
                    <span className="item-seller">Продавец: {item.username}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

