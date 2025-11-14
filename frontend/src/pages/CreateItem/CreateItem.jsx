import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useItemsStore } from '../../store/itemsStore';
import './CreateItem.css';

export default function CreateItem() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    imageUrl: '',
  });
  const [errors, setErrors] = useState({});
  const [imagePreview, setImagePreview] = useState('');
  const { createItem, isLoading } = useItemsStore();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'imageUrl' && value) {
      setImagePreview(value);
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Название товара обязательно';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Название не должно превышать 100 символов';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Описание обязательно';
    } else if (formData.description.length > 1000) {
      newErrors.description = 'Описание не должно превышать 1000 символов';
    }

    const price = Number(formData.price);
    if (!formData.price || price <= 0) {
      newErrors.price = 'Цена должна быть больше 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    try {
      await createItem(
        formData.title,
        formData.description,
        Number(formData.price),
        formData.imageUrl || undefined
      );
      navigate('/');
    } catch (error) {
      setErrors({ submit: error.message });
    }
  };

  return (
    <div className="create-item-page">
      <div className="page-header">
        <h1>Создать новый товар</h1>
      </div>

      <div className="form-container">
        {errors.submit && (
          <div className="alert alert-error">{errors.submit}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Название товара <span className="required">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.title ? 'error' : ''}`}
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Например: iPhone 14 Pro 256GB"
              maxLength="100"
              required
            />
            <div className="char-counter">
              <span className={formData.title.length > 90 ? 'warning' : ''}>
                {formData.title.length}
              </span> / 100
            </div>
            {errors.title && (
              <div className="form-error">{errors.title}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Описание <span className="required">*</span>
            </label>
            <textarea
              className={`form-textarea ${errors.description ? 'error' : ''}`}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Подробно опишите товар, его состояние, характеристики..."
              maxLength="1000"
              required
            />
            <div className="char-counter">
              <span className={formData.description.length > 900 ? 'warning' : ''}>
                {formData.description.length}
              </span> / 1000
            </div>
            <div className="form-hint">
              Чем подробнее описание, тем больше шансов продать товар
            </div>
            {errors.description && (
              <div className="form-error">{errors.description}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Начальная цена <span className="required">*</span>
            </label>
            <div className="input-group">
              <input
                type="number"
                className={`form-input with-prefix ${errors.price ? 'error' : ''}`}
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="5000"
                min="1"
                step="100"
                required
              />
              <span className="input-prefix">₽</span>
            </div>
            <div className="form-hint">
              Укажите минимальную цену, с которой начнутся торги
            </div>
            {errors.price && (
              <div className="form-error">{errors.price}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">URL изображения</label>
            <input
              type="url"
              className="form-input"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
            <div className="form-hint">
              Вставьте ссылку на изображение товара (опционально)
            </div>
            {imagePreview && (
              <div className="image-preview active">
                <img src={imagePreview} alt="Предпросмотр" onError={() => setImagePreview('')} />
              </div>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/')}
            >
              Отмена
            </button>
            <button type="submit" className="btn-submit" disabled={isLoading}>
              {isLoading ? 'Создание...' : 'Создать товар'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

